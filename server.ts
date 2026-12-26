import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { and, asc, desc, eq, sql } from 'drizzle-orm';
import express, { type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';
import { db } from './src/db/index.ts';
import {
  contactMessages,
  jobApplications,
  jobs,
  mediaAssets,
  newsArticles,
  projects,
  quoteRequests,
  services,
  users,
} from './src/db/schema.ts';
import { ensureSeeded } from './src/db/seedData.ts';
import {
  ALLOWED_APPLICATION_STATUSES,
  ALLOWED_CONTACT_STATUSES,
  ALLOWED_QUOTE_STATUSES,
  contactSchema,
  jobApplicationSchema,
  jobInputSchema,
  newsInputSchema,
  projectInputSchema,
  quoteSchema,
  serviceInputSchema,
  slugify,
} from './src/lib/validation.ts';
import { requireAdmin, requireAuth, type AuthRequest } from './src/middleware/auth.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

// Security headers (preserve iframe embedding in AI Studio)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '1mb' }));

// Simple per-IP sliding window rate limiter for public form submissions
const rateLimitBuckets = new Map<string, number[]>();
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_SUBMISSIONS = 10;

function checkFormRateLimit(req: Request, res: Response, next: NextFunction): void {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const timestamps = (rateLimitBuckets.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX_SUBMISSIONS) {
    res.status(429).json({
      error: 'Too many submissions. Please wait a few minutes and try again.',
    });
    return;
  }
  timestamps.push(now);
  rateLimitBuckets.set(ip, timestamps);
  next();
}

function parseJsonArray(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function parseNumericId(value: string): number | null {
  if (!/^\d+$/.test(value)) return null;
  const num = Number.parseInt(value, 10);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

function detectImageMime(buffer: Buffer): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

function formatService(row: typeof services.$inferSelect) {
  return { ...row, capabilities: parseJsonArray(row.capabilities) };
}

function formatProject(row: typeof projects.$inferSelect) {
  return { ...row, highlights: parseJsonArray(row.highlights) };
}

function formatJob(row: typeof jobs.$inferSelect) {
  return { ...row, requirements: parseJsonArray(row.requirements) };
}

function isUniqueViolation(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const maybeErr = error as { code?: string; cause?: { code?: string } };
  return maybeErr.code === '23505' || maybeErr.cause?.code === '23505';
}

function isSpamTiming(formStartedAt: number | undefined): boolean {
  if (typeof formStartedAt !== 'number' || !Number.isFinite(formStartedAt)) return false;
  const elapsed = Date.now() - formStartedAt;
  return elapsed >= 0 && elapsed < 1800;
}

// ---------- Media storage (PostgreSQL-backed for Cloud Run persistence) ----------
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2.5 * 1024 * 1024 },
});

app.get('/api/media/:id', async (req, res) => {
  const id = parseNumericId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid media ID.' });
    return;
  }
  try {
    const [asset] = await db
      .select({
        mimeType: mediaAssets.mimeType,
        dataBase64: mediaAssets.dataBase64,
        filename: mediaAssets.filename,
      })
      .from(mediaAssets)
      .where(eq(mediaAssets.id, id))
      .limit(1);

    if (!asset) {
      res.status(404).json({ error: 'Media asset not found.' });
      return;
    }

    const buffer = Buffer.from(asset.dataBase64, 'base64');
    res.setHeader('Content-Type', asset.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(buffer);
  } catch (error) {
    console.error('Failed to serve media:', error);
    res.status(500).json({ error: 'Failed to retrieve media.' });
  }
});

// ---------- Public Content Routes ----------
app.get('/api/public/bootstrap', async (_req, res) => {
  try {
    await ensureSeeded();
    const [serviceRows, projectRows, newsRows, jobRows] = await Promise.all([
      db.select().from(services).orderBy(asc(services.orderIndex), asc(services.id)),
      db.select().from(projects).orderBy(desc(projects.featured), desc(projects.id)).limit(6),
      db
        .select()
        .from(newsArticles)
        .where(eq(newsArticles.published, true))
        .orderBy(desc(newsArticles.publishedAt), desc(newsArticles.id))
        .limit(3),
      db
        .select({ id: jobs.id })
        .from(jobs)
        .where(eq(jobs.active, true)),
    ]);

    res.json({
      services: serviceRows.map(formatService),
      featuredProjects: projectRows.map(formatProject),
      latestNews: newsRows,
      openRolesCount: jobRows.length,
    });
  } catch (error) {
    console.error('Bootstrap query failed:', error);
    res.status(500).json({ error: 'Unable to load site data right now.' });
  }
});

app.get('/api/public/services', async (_req, res) => {
  try {
    await ensureSeeded();
    const rows = await db.select().from(services).orderBy(asc(services.orderIndex), asc(services.id));
    res.json({ services: rows.map(formatService) });
  } catch (error) {
    console.error('Failed to fetch services:', error);
    res.status(500).json({ error: 'Unable to load services.' });
  }
});

app.get('/api/public/services/:slug', async (req, res) => {
  try {
    await ensureSeeded();
    const [service] = await db
      .select()
      .from(services)
      .where(eq(services.slug, req.params.slug))
      .limit(1);

    if (!service) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }

    const relatedProjects = await db
      .select()
      .from(projects)
      .where(eq(projects.serviceId, service.id))
      .orderBy(desc(projects.featured), desc(projects.id));

    res.json({
      service: formatService(service),
      relatedProjects: relatedProjects.map(formatProject),
    });
  } catch (error) {
    console.error('Failed to fetch service detail:', error);
    res.status(500).json({ error: 'Unable to load service details.' });
  }
});

app.get('/api/public/projects', async (req, res) => {
  try {
    await ensureSeeded();
    const sector = typeof req.query['sector'] === 'string' ? req.query['sector'].trim() : '';
    const status = typeof req.query['status'] === 'string' ? req.query['status'].trim() : '';

    const conditions = [];
    if (sector && sector !== 'All') conditions.push(eq(projects.sector, sector));
    if (status && status !== 'All') conditions.push(eq(projects.status, status));

    const rows = conditions.length
      ? await db
          .select()
          .from(projects)
          .where(and(...conditions))
          .orderBy(desc(projects.featured), desc(projects.id))
      : await db.select().from(projects).orderBy(desc(projects.featured), desc(projects.id));

    res.json({ projects: rows.map(formatProject) });
  } catch (error) {
    console.error('Failed to fetch projects:', error);
    res.status(500).json({ error: 'Unable to load projects.' });
  }
});

app.get('/api/public/projects/:slug', async (req, res) => {
  try {
    await ensureSeeded();
    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.slug, req.params.slug))
      .limit(1);

    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }

    let linkedService = null;
    if (project.serviceId) {
      const [svc] = await db
        .select({ id: services.id, slug: services.slug, title: services.title })
        .from(services)
        .where(eq(services.id, project.serviceId))
        .limit(1);
      linkedService = svc ?? null;
    }

    const otherProjects = await db
      .select()
      .from(projects)
      .where(eq(projects.sector, project.sector))
      .orderBy(desc(projects.id))
      .limit(4);

    res.json({
      project: formatProject(project),
      service: linkedService,
      relatedProjects: otherProjects
        .filter((p) => p.id !== project.id)
        .slice(0, 3)
        .map(formatProject),
    });
  } catch (error) {
    console.error('Failed to fetch project detail:', error);
    res.status(500).json({ error: 'Unable to load project details.' });
  }
});

app.get('/api/public/news', async (req, res) => {
  try {
    await ensureSeeded();
    const category = typeof req.query['category'] === 'string' ? req.query['category'].trim() : '';
    const conditions = [eq(newsArticles.published, true)];
    if (category && category !== 'All') {
      conditions.push(eq(newsArticles.category, category));
    }

    const rows = await db
      .select()
      .from(newsArticles)
      .where(and(...conditions))
      .orderBy(desc(newsArticles.publishedAt), desc(newsArticles.id));

    res.json({ articles: rows });
  } catch (error) {
    console.error('Failed to fetch news:', error);
    res.status(500).json({ error: 'Unable to load news.' });
  }
});

app.get('/api/public/news/:slug', async (req, res) => {
  try {
    await ensureSeeded();
    const [article] = await db
      .select()
      .from(newsArticles)
      .where(and(eq(newsArticles.slug, req.params.slug), eq(newsArticles.published, true)))
      .limit(1);

    if (!article) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    res.json({ article });
  } catch (error) {
    console.error('Failed to fetch article:', error);
    res.status(500).json({ error: 'Unable to load article.' });
  }
});

app.get('/api/public/jobs', async (_req, res) => {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(jobs)
      .where(eq(jobs.active, true))
      .orderBy(desc(jobs.id));
    res.json({ jobs: rows.map(formatJob) });
  } catch (error) {
    console.error('Failed to fetch jobs:', error);
    res.status(500).json({ error: 'Unable to load open positions.' });
  }
});

// ---------- Public Form Submissions (Validated + Spam Protected) ----------
app.post('/api/public/quotes', checkFormRateLimit, async (req, res) => {
  const parsed = quoteSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Please check the form fields and try again.',
      issues: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  // Honeypot trap
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    res.status(201).json({
      ok: true,
      referenceCode: `IRC-${new Date().getFullYear()}-0000`,
    });
    return;
  }

  if (isSpamTiming(parsed.data.formStartedAt)) {
    res.status(400).json({ error: 'Please take a moment to review your request before submitting.' });
    return;
  }

  try {
    const suffix = crypto.randomInt(1000, 9999);
    const referenceCode = `IRC-${new Date().getFullYear()}-${suffix}${crypto.randomBytes(1).toString('hex').toUpperCase()}`;

    const [created] = await db
      .insert(quoteRequests)
      .values({
        referenceCode,
        fullName: parsed.data.fullName,
        company: parsed.data.company || null,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone,
        serviceType: parsed.data.serviceType,
        projectLocation: parsed.data.projectLocation,
        estimatedBudget: parsed.data.estimatedBudget,
        timeline: parsed.data.timeline,
        details: parsed.data.details,
        status: 'New',
      })
      .returning({
        id: quoteRequests.id,
        referenceCode: quoteRequests.referenceCode,
      });

    res.status(201).json({ ok: true, referenceCode: created.referenceCode });
  } catch (error) {
    console.error('Failed to save quote request:', error);
    res.status(500).json({ error: 'Unable to save your quote request right now.' });
  }
});

app.post('/api/public/contact', checkFormRateLimit, async (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Please check the form fields and try again.',
      issues: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    res.status(201).json({ ok: true });
    return;
  }

  if (isSpamTiming(parsed.data.formStartedAt)) {
    res.status(400).json({ error: 'Please take a moment to complete your message.' });
    return;
  }

  try {
    await db.insert(contactMessages).values({
      fullName: parsed.data.fullName,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone || null,
      subject: parsed.data.subject,
      message: parsed.data.message,
      status: 'New',
    });

    res.status(201).json({ ok: true });
  } catch (error) {
    console.error('Failed to save contact message:', error);
    res.status(500).json({ error: 'Unable to send your message right now.' });
  }
});

app.post('/api/public/applications', checkFormRateLimit, async (req, res) => {
  const parsed = jobApplicationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Please review the highlighted fields and try again.',
      issues: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    res.status(201).json({ ok: true });
    return;
  }

  if (isSpamTiming(parsed.data.formStartedAt)) {
    res.status(400).json({ error: 'Please take a moment to review your application.' });
    return;
  }

  try {
    let validJobId: number | null = null;
    if (parsed.data.jobId) {
      const [job] = await db
        .select({ id: jobs.id })
        .from(jobs)
        .where(eq(jobs.id, parsed.data.jobId))
        .limit(1);
      validJobId = job?.id ?? null;
    }

    await db.insert(jobApplications).values({
      jobId: validJobId,
      jobTitle: parsed.data.jobTitle,
      fullName: parsed.data.fullName,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone,
      yearsExperience: parsed.data.yearsExperience,
      portfolioUrl: parsed.data.portfolioUrl || null,
      coverNote: parsed.data.coverNote,
      status: 'New',
    });

    res.status(201).json({ ok: true });
  } catch (error) {
    console.error('Failed to save job application:', error);
    res.status(500).json({ error: 'Unable to submit your application right now.' });
  }
});

// ---------- Authenticated Profile Route ----------
app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res) => {
  res.json({ user: req.dbUser });
});

// ---------- Admin-Only Routes (Every Route Enforces requireAdmin) ----------
app.get('/api/admin/summary', requireAdmin, async (_req: AuthRequest, res) => {
  try {
    await ensureSeeded();
    const [
      [{ servicesCount }],
      [{ projectsCount }],
      [{ newsCount }],
      [{ jobsCount }],
      [{ quotesCount }],
      [{ newQuotesCount }],
      [{ appsCount }],
      [{ newAppsCount }],
      [{ contactsCount }],
      [{ newContactsCount }],
    ] = await Promise.all([
      db.select({ servicesCount: sql<number>`count(*)::int` }).from(services),
      db.select({ projectsCount: sql<number>`count(*)::int` }).from(projects),
      db.select({ newsCount: sql<number>`count(*)::int` }).from(newsArticles),
      db.select({ jobsCount: sql<number>`count(*)::int` }).from(jobs),
      db.select({ quotesCount: sql<number>`count(*)::int` }).from(quoteRequests),
      db
        .select({ newQuotesCount: sql<number>`count(*)::int` })
        .from(quoteRequests)
        .where(eq(quoteRequests.status, 'New')),
      db.select({ appsCount: sql<number>`count(*)::int` }).from(jobApplications),
      db
        .select({ newAppsCount: sql<number>`count(*)::int` })
        .from(jobApplications)
        .where(eq(jobApplications.status, 'New')),
      db.select({ contactsCount: sql<number>`count(*)::int` }).from(contactMessages),
      db
        .select({ newContactsCount: sql<number>`count(*)::int` })
        .from(contactMessages)
        .where(eq(contactMessages.status, 'New')),
    ]);

    res.json({
      counts: {
        services: Number(servicesCount),
        projects: Number(projectsCount),
        news: Number(newsCount),
        jobs: Number(jobsCount),
        quotes: Number(quotesCount),
        newQuotes: Number(newQuotesCount),
        applications: Number(appsCount),
        newApplications: Number(newAppsCount),
        contacts: Number(contactsCount),
        newContacts: Number(newContactsCount),
      },
    });
  } catch (error) {
    console.error('Admin summary failed:', error);
    res.status(500).json({ error: 'Failed to load dashboard metrics.' });
  }
});

// Admin Media Upload
app.post('/api/admin/media', requireAdmin, (req: AuthRequest, res: Response) => {
  upload.single('image')(req, res, async (err: unknown) => {
    if (err) {
      res.status(400).json({ error: 'Image must be JPG, PNG, or WebP and under 2.5MB.' });
      return;
    }
    const file = req.file;
    if (!file || !file.buffer) {
      res.status(400).json({ error: 'No image file provided.' });
      return;
    }

    const detectedMime = detectImageMime(file.buffer);
    if (!detectedMime) {
      res.status(400).json({ error: 'Unsupported or invalid image file. Use JPG, PNG, or WebP.' });
      return;
    }

    const safeName = path
      .basename(file.originalname || 'upload.jpg')
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .slice(0, 100);

    try {
      const [created] = await db
        .insert(mediaAssets)
        .values({
          filename: safeName,
          mimeType: detectedMime,
          dataBase64: file.buffer.toString('base64'),
          sizeBytes: file.buffer.length,
          uploadedByUid: req.dbUser?.uid ?? null,
        })
        .returning({ id: mediaAssets.id, filename: mediaAssets.filename, sizeBytes: mediaAssets.sizeBytes });

      res.status(201).json({
        id: created.id,
        url: `/api/media/${created.id}`,
        filename: created.filename,
        sizeBytes: created.sizeBytes,
      });
    } catch (dbError) {
      console.error('Media upload DB error:', dbError);
      res.status(500).json({ error: 'Failed to store uploaded image.' });
    }
  });
});

// Admin Services CRUD
app.get('/api/admin/services', requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(services).orderBy(asc(services.orderIndex), asc(services.id));
    res.json({ services: rows.map(formatService) });
  } catch (error) {
    console.error('Admin fetch services error:', error);
    res.status(500).json({ error: 'Failed to fetch services.' });
  }
});

app.post('/api/admin/services', requireAdmin, async (req, res) => {
  const parsed = serviceInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid service details.', issues: parsed.error.flatten().fieldErrors });
    return;
  }
  const slug = parsed.data.slug || slugify(parsed.data.title);
  try {
    const [created] = await db
      .insert(services)
      .values({
        slug,
        title: parsed.data.title,
        summary: parsed.data.summary,
        description: parsed.data.description,
        capabilities: JSON.stringify(parsed.data.capabilities),
        iconName: parsed.data.iconName,
        imageUrl: parsed.data.imageUrl || null,
        orderIndex: parsed.data.orderIndex,
        featured: parsed.data.featured,
      })
      .returning();
    res.status(201).json({ service: formatService(created) });
  } catch (error) {
    if (isUniqueViolation(error)) {
      res.status(409).json({ error: 'A service with that slug already exists.' });
      return;
    }
    console.error('Create service failed:', error);
    res.status(500).json({ error: 'Failed to create service.' });
  }
});

app.put('/api/admin/services/:id', requireAdmin, async (req, res) => {
  const id = parseNumericId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid service ID.' });
    return;
  }
  const parsed = serviceInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid service details.', issues: parsed.error.flatten().fieldErrors });
    return;
  }
  try {
    const [updated] = await db
      .update(services)
      .set({
        slug: parsed.data.slug || slugify(parsed.data.title),
        title: parsed.data.title,
        summary: parsed.data.summary,
        description: parsed.data.description,
        capabilities: JSON.stringify(parsed.data.capabilities),
        iconName: parsed.data.iconName,
        imageUrl: parsed.data.imageUrl || null,
        orderIndex: parsed.data.orderIndex,
        featured: parsed.data.featured,
        updatedAt: new Date(),
      })
      .where(eq(services.id, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    res.json({ service: formatService(updated) });
  } catch (error) {
    if (isUniqueViolation(error)) {
      res.status(409).json({ error: 'A service with that slug already exists.' });
      return;
    }
    console.error('Update service failed:', error);
    res.status(500).json({ error: 'Failed to update service.' });
  }
});

app.delete('/api/admin/services/:id', requireAdmin, async (req, res) => {
  const id = parseNumericId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid service ID.' });
    return;
  }
  try {
    const [deleted] = await db.delete(services).where(eq(services.id, id)).returning({ id: services.id });
    if (!deleted) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    res.json({ ok: true, id: deleted.id });
  } catch (error) {
    console.error('Delete service failed:', error);
    res.status(500).json({ error: 'Failed to delete service.' });
  }
});

// Admin Projects CRUD
app.get('/api/admin/projects', requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(projects).orderBy(desc(projects.id));
    res.json({ projects: rows.map(formatProject) });
  } catch (error) {
    console.error('Admin fetch projects error:', error);
    res.status(500).json({ error: 'Failed to fetch projects.' });
  }
});

app.post('/api/admin/projects', requireAdmin, async (req, res) => {
  const parsed = projectInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid project details.', issues: parsed.error.flatten().fieldErrors });
    return;
  }
  try {
    const [created] = await db
      .insert(projects)
      .values({
        slug: parsed.data.slug || slugify(parsed.data.title),
        title: parsed.data.title,
        client: parsed.data.client,
        location: parsed.data.location,
        sector: parsed.data.sector,
        status: parsed.data.status,
        contractValue: parsed.data.contractValue,
        completionDate: parsed.data.completionDate,
        summary: parsed.data.summary,
        scope: parsed.data.scope,
        outcome: parsed.data.outcome,
        highlights: JSON.stringify(parsed.data.highlights),
        imageUrl: parsed.data.imageUrl || null,
        featured: parsed.data.featured,
        serviceId: parsed.data.serviceId ?? null,
      })
      .returning();
    res.status(201).json({ project: formatProject(created) });
  } catch (error) {
    if (isUniqueViolation(error)) {
      res.status(409).json({ error: 'A project with that slug already exists.' });
      return;
    }
    console.error('Create project failed:', error);
    res.status(500).json({ error: 'Failed to create project.' });
  }
});

app.put('/api/admin/projects/:id', requireAdmin, async (req, res) => {
  const id = parseNumericId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid project ID.' });
    return;
  }
  const parsed = projectInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid project details.', issues: parsed.error.flatten().fieldErrors });
    return;
  }
  try {
    const [updated] = await db
      .update(projects)
      .set({
        slug: parsed.data.slug || slugify(parsed.data.title),
        title: parsed.data.title,
        client: parsed.data.client,
        location: parsed.data.location,
        sector: parsed.data.sector,
        status: parsed.data.status,
        contractValue: parsed.data.contractValue,
        completionDate: parsed.data.completionDate,
        summary: parsed.data.summary,
        scope: parsed.data.scope,
        outcome: parsed.data.outcome,
        highlights: JSON.stringify(parsed.data.highlights),
        imageUrl: parsed.data.imageUrl || null,
        featured: parsed.data.featured,
        serviceId: parsed.data.serviceId ?? null,
        updatedAt: new Date(),
      })
      .where(eq(projects.id, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    res.json({ project: formatProject(updated) });
  } catch (error) {
    if (isUniqueViolation(error)) {
      res.status(409).json({ error: 'A project with that slug already exists.' });
      return;
    }
    console.error('Update project failed:', error);
    res.status(500).json({ error: 'Failed to update project.' });
  }
});

app.delete('/api/admin/projects/:id', requireAdmin, async (req, res) => {
  const id = parseNumericId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid project ID.' });
    return;
  }
  try {
    const [deleted] = await db.delete(projects).where(eq(projects.id, id)).returning({ id: projects.id });
    if (!deleted) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    res.json({ ok: true, id: deleted.id });
  } catch (error) {
    console.error('Delete project failed:', error);
    res.status(500).json({ error: 'Failed to delete project.' });
  }
});

// Admin News CRUD
app.get('/api/admin/news', requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(newsArticles)
      .orderBy(desc(newsArticles.publishedAt), desc(newsArticles.id));
    res.json({ articles: rows });
  } catch (error) {
    console.error('Admin fetch news error:', error);
    res.status(500).json({ error: 'Failed to fetch news.' });
  }
});

app.post('/api/admin/news', requireAdmin, async (req, res) => {
  const parsed = newsInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid article details.', issues: parsed.error.flatten().fieldErrors });
    return;
  }
  try {
    const [created] = await db
      .insert(newsArticles)
      .values({
        slug: parsed.data.slug || slugify(parsed.data.title),
        title: parsed.data.title,
        category: parsed.data.category,
        excerpt: parsed.data.excerpt,
        content: parsed.data.content,
        author: parsed.data.author,
        publishedAt: parsed.data.publishedAt,
        readTime: parsed.data.readTime,
        imageUrl: parsed.data.imageUrl || null,
        published: parsed.data.published,
      })
      .returning();
    res.status(201).json({ article: created });
  } catch (error) {
    if (isUniqueViolation(error)) {
      res.status(409).json({ error: 'An article with that slug already exists.' });
      return;
    }
    console.error('Create article failed:', error);
    res.status(500).json({ error: 'Failed to create article.' });
  }
});

app.put('/api/admin/news/:id', requireAdmin, async (req, res) => {
  const id = parseNumericId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid article ID.' });
    return;
  }
  const parsed = newsInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid article details.', issues: parsed.error.flatten().fieldErrors });
    return;
  }
  try {
    const [updated] = await db
      .update(newsArticles)
      .set({
        slug: parsed.data.slug || slugify(parsed.data.title),
        title: parsed.data.title,
        category: parsed.data.category,
        excerpt: parsed.data.excerpt,
        content: parsed.data.content,
        author: parsed.data.author,
        publishedAt: parsed.data.publishedAt,
        readTime: parsed.data.readTime,
        imageUrl: parsed.data.imageUrl || null,
        published: parsed.data.published,
        updatedAt: new Date(),
      })
      .where(eq(newsArticles.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    res.json({ article: updated });
  } catch (error) {
    if (isUniqueViolation(error)) {
      res.status(409).json({ error: 'An article with that slug already exists.' });
      return;
    }
    console.error('Update article failed:', error);
    res.status(500).json({ error: 'Failed to update article.' });
  }
});

app.delete('/api/admin/news/:id', requireAdmin, async (req, res) => {
  const id = parseNumericId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid article ID.' });
    return;
  }
  try {
    const [deleted] = await db.delete(newsArticles).where(eq(newsArticles.id, id)).returning({ id: newsArticles.id });
    if (!deleted) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    res.json({ ok: true, id: deleted.id });
  } catch (error) {
    console.error('Delete article failed:', error);
    res.status(500).json({ error: 'Failed to delete article.' });
  }
});

// Admin Jobs CRUD
app.get('/api/admin/jobs', requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(jobs).orderBy(desc(jobs.id));
    res.json({ jobs: rows.map(formatJob) });
  } catch (error) {
    console.error('Admin fetch jobs error:', error);
    res.status(500).json({ error: 'Failed to fetch jobs.' });
  }
});

app.post('/api/admin/jobs', requireAdmin, async (req, res) => {
  const parsed = jobInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid job details.', issues: parsed.error.flatten().fieldErrors });
    return;
  }
  try {
    const [created] = await db
      .insert(jobs)
      .values({
        slug: parsed.data.slug || slugify(parsed.data.title),
        title: parsed.data.title,
        department: parsed.data.department,
        location: parsed.data.location,
        employmentType: parsed.data.employmentType,
        experience: parsed.data.experience,
        salaryRange: parsed.data.salaryRange || null,
        summary: parsed.data.summary,
        requirements: JSON.stringify(parsed.data.requirements),
        active: parsed.data.active,
        closingDate: parsed.data.closingDate || null,
      })
      .returning();
    res.status(201).json({ job: formatJob(created) });
  } catch (error) {
    if (isUniqueViolation(error)) {
      res.status(409).json({ error: 'A job posting with that slug already exists.' });
      return;
    }
    console.error('Create job failed:', error);
    res.status(500).json({ error: 'Failed to create job posting.' });
  }
});

app.put('/api/admin/jobs/:id', requireAdmin, async (req, res) => {
  const id = parseNumericId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid job ID.' });
    return;
  }
  const parsed = jobInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid job details.', issues: parsed.error.flatten().fieldErrors });
    return;
  }
  try {
    const [updated] = await db
      .update(jobs)
      .set({
        slug: parsed.data.slug || slugify(parsed.data.title),
        title: parsed.data.title,
        department: parsed.data.department,
        location: parsed.data.location,
        employmentType: parsed.data.employmentType,
        experience: parsed.data.experience,
        salaryRange: parsed.data.salaryRange || null,
        summary: parsed.data.summary,
        requirements: JSON.stringify(parsed.data.requirements),
        active: parsed.data.active,
        closingDate: parsed.data.closingDate || null,
        updatedAt: new Date(),
      })
      .where(eq(jobs.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Job posting not found.' });
      return;
    }
    res.json({ job: formatJob(updated) });
  } catch (error) {
    if (isUniqueViolation(error)) {
      res.status(409).json({ error: 'A job posting with that slug already exists.' });
      return;
    }
    console.error('Update job failed:', error);
    res.status(500).json({ error: 'Failed to update job posting.' });
  }
});

app.delete('/api/admin/jobs/:id', requireAdmin, async (req, res) => {
  const id = parseNumericId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid job ID.' });
    return;
  }
  try {
    const [deleted] = await db.delete(jobs).where(eq(jobs.id, id)).returning({ id: jobs.id });
    if (!deleted) {
      res.status(404).json({ error: 'Job posting not found.' });
      return;
    }
    res.json({ ok: true, id: deleted.id });
  } catch (error) {
    console.error('Delete job failed:', error);
    res.status(500).json({ error: 'Failed to delete job posting.' });
  }
});

// Admin Submissions (Quotes, Applications, Contact Messages)
app.get('/api/admin/quotes', requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(quoteRequests).orderBy(desc(quoteRequests.createdAt));
    res.json({ quotes: rows });
  } catch (error) {
    console.error('Admin fetch quotes error:', error);
    res.status(500).json({ error: 'Failed to load quote requests.' });
  }
});

const updateQuoteSchema = z.object({
  status: z.enum(ALLOWED_QUOTE_STATUSES),
  internalNotes: z.string().max(2000).optional().nullable(),
});

app.patch('/api/admin/quotes/:id', requireAdmin, async (req, res) => {
  const id = parseNumericId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid quote ID.' });
    return;
  }
  const parsed = updateQuoteSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid status update.' });
    return;
  }
  try {
    const [updated] = await db
      .update(quoteRequests)
      .set({
        status: parsed.data.status,
        internalNotes: parsed.data.internalNotes ?? null,
        updatedAt: new Date(),
      })
      .where(eq(quoteRequests.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Quote request not found.' });
      return;
    }
    res.json({ quote: updated });
  } catch (error) {
    console.error('Update quote failed:', error);
    res.status(500).json({ error: 'Failed to update quote request.' });
  }
});

app.get('/api/admin/applications', requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(jobApplications).orderBy(desc(jobApplications.createdAt));
    res.json({ applications: rows });
  } catch (error) {
    console.error('Admin fetch applications error:', error);
    res.status(500).json({ error: 'Failed to load job applications.' });
  }
});

const updateApplicationSchema = z.object({
  status: z.enum(ALLOWED_APPLICATION_STATUSES),
});

app.patch('/api/admin/applications/:id', requireAdmin, async (req, res) => {
  const id = parseNumericId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid application ID.' });
    return;
  }
  const parsed = updateApplicationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid status update.' });
    return;
  }
  try {
    const [updated] = await db
      .update(jobApplications)
      .set({ status: parsed.data.status, updatedAt: new Date() })
      .where(eq(jobApplications.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    res.json({ application: updated });
  } catch (error) {
    console.error('Update application failed:', error);
    res.status(500).json({ error: 'Failed to update application.' });
  }
});

app.get('/api/admin/contacts', requireAdmin, async (_req, res) => {
  try {
    const rows = await db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt));
    res.json({ messages: rows });
  } catch (error) {
    console.error('Admin fetch contacts error:', error);
    res.status(500).json({ error: 'Failed to load contact messages.' });
  }
});

const updateContactSchema = z.object({
  status: z.enum(ALLOWED_CONTACT_STATUSES),
});

app.patch('/api/admin/contacts/:id', requireAdmin, async (req, res) => {
  const id = parseNumericId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid message ID.' });
    return;
  }
  const parsed = updateContactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid status update.' });
    return;
  }
  try {
    const [updated] = await db
      .update(contactMessages)
      .set({ status: parsed.data.status })
      .where(eq(contactMessages.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    res.json({ message: updated });
  } catch (error) {
    console.error('Update contact message failed:', error);
    res.status(500).json({ error: 'Failed to update message.' });
  }
});

// Admin Team Access Management
app.get('/api/admin/users', requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select({
        id: users.id,
        email: users.email,
        displayName: users.displayName,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(asc(users.createdAt));
    res.json({ users: rows });
  } catch (error) {
    console.error('Admin fetch users error:', error);
    res.status(500).json({ error: 'Failed to load users.' });
  }
});

const updateUserRoleSchema = z.object({
  role: z.enum(['admin', 'viewer']),
});

app.patch('/api/admin/users/:id', requireAdmin, async (req: AuthRequest, res) => {
  const id = parseNumericId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid user ID.' });
    return;
  }
  const parsed = updateUserRoleSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid role.' });
    return;
  }
  if (req.dbUser?.id === id && parsed.data.role !== 'admin') {
    res.status(400).json({ error: 'You cannot remove your own admin access.' });
    return;
  }
  try {
    const [updated] = await db
      .update(users)
      .set({ role: parsed.data.role })
      .where(eq(users.id, id))
      .returning({
        id: users.id,
        email: users.email,
        displayName: users.displayName,
        role: users.role,
      });
    if (!updated) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({ user: updated });
  } catch (error) {
    console.error('Update user role failed:', error);
    res.status(500).json({ error: 'Failed to update user role.' });
  }
});

// JSON error fallback for API routes
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

// ---------- Vite / Static SPA Serving ----------
const port = Number.parseInt(process.env['PORT'] || '3000', 10);
const isProd = process.env['NODE_ENV'] === 'production';

async function startServer() {
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Ironridge Civils server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
