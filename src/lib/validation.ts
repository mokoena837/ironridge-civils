import { z } from 'zod';

export const ALLOWED_SECTORS = [
  'Roads & Bridges',
  'Bulk Earthworks',
  'Water & Utilities',
  'Commercial Builds',
  'Civil Infrastructure',
] as const;

export const ALLOWED_PROJECT_STATUSES = [
  'Completed',
  'In Progress',
  'Tendered',
] as const;

export const ALLOWED_NEWS_CATEGORIES = [
  'Project Milestone',
  'Safety',
  'Company',
  'Community',
] as const;

export const ALLOWED_EMPLOYMENT_TYPES = [
  'Full-Time',
  'Contract',
  'Apprenticeship',
] as const;

export const ALLOWED_QUOTE_STATUSES = [
  'New',
  'Reviewing',
  'Quoted',
  'Won',
  'Archived',
] as const;

export const ALLOWED_APPLICATION_STATUSES = [
  'New',
  'Shortlisted',
  'Interview',
  'Offered',
  'Rejected',
] as const;

export const ALLOWED_CONTACT_STATUSES = [
  'New',
  'Replied',
  'Archived',
] as const;

export const BUDGET_OPTIONS = [
  'Under R5M',
  'R5M – R20M',
  'R20M – R80M',
  'R80M – R250M',
  'Over R250M',
] as const;

export const TIMELINE_OPTIONS = [
  'Immediate (within 30 days)',
  'Short-term (1–3 months)',
  'Medium-term (3–6 months)',
  'Planned (6+ months)',
] as const;

export const SA_PHONE_REGEX = /^(?:\+27|0)[1-9]\d{8}$/;

export function isValidSaPhone(raw: string): boolean {
  const cleaned = raw.replace(/[\s()-]/g, '');
  return SA_PHONE_REGEX.test(cleaned);
}

export function isSafeUrl(val: string | null | undefined): boolean {
  if (!val || val.trim() === '') return true;
  const trimmed = val.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return !trimmed.includes('\\');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

const safeOptionalUrl = z
  .string()
  .trim()
  .max(500)
  .optional()
  .nullable()
  .refine((v) => isSafeUrl(v), {
    message: 'URL must start with https://, http://, or /',
  });

const saPhoneRequired = z
  .string()
  .trim()
  .min(10, 'Enter a valid South African phone number (e.g. +27 82 419 7731)')
  .max(25)
  .refine((v) => isValidSaPhone(v), {
    message: 'Use a valid South African number (e.g. +27 82 419 7731 or 082 419 7731)',
  });

export const quoteSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  company: z.string().trim().max(120).optional().nullable(),
  email: z.string().trim().email('Enter a valid email address').max(160),
  phone: saPhoneRequired,
  serviceType: z.string().trim().min(2, 'Select a service').max(120),
  projectLocation: z.string().trim().min(2, 'Project location is required').max(160),
  estimatedBudget: z.enum(BUDGET_OPTIONS),
  timeline: z.enum(TIMELINE_OPTIONS),
  details: z.string().trim().min(20, 'Please include at least 20 characters about your scope').max(4000),
  website: z.string().max(200).optional().default(''),
  formStartedAt: z.number().optional(),
});

export const contactSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().trim().email('Enter a valid email address').max(160),
  phone: z
    .string()
    .trim()
    .max(25)
    .optional()
    .nullable()
    .refine((v) => !v || isValidSaPhone(v), 'Use a valid South African number (e.g. +27 82 419 7731 or 011 462 8140)'),
  subject: z.string().trim().min(3, 'Subject is required').max(160),
  message: z.string().trim().min(15, 'Message must be at least 15 characters').max(4000),
  website: z.string().max(200).optional().default(''),
  formStartedAt: z.number().optional(),
});

export const jobApplicationSchema = z.object({
  jobId: z.number().int().positive().nullable().optional(),
  jobTitle: z.string().trim().min(2).max(160),
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  email: z.string().trim().email('Enter a valid email address').max(160),
  phone: saPhoneRequired,
  yearsExperience: z.string().trim().min(1, 'Select experience level').max(60),
  portfolioUrl: safeOptionalUrl,
  coverNote: z.string().trim().min(20, 'Please share a brief note (min 20 characters)').max(3500),
  website: z.string().max(200).optional().default(''),
  formStartedAt: z.number().optional(),
});

export const serviceInputSchema = z.object({
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/).optional(),
  title: z.string().trim().min(3).max(120),
  summary: z.string().trim().min(10).max(320),
  description: z.string().trim().min(20).max(6000),
  capabilities: z.array(z.string().trim().min(2).max(160)).min(1).max(20),
  iconName: z.string().trim().min(2).max(40).default('Building2'),
  imageUrl: safeOptionalUrl,
  orderIndex: z.number().int().min(0).max(999).default(0),
  featured: z.boolean().default(false),
});

export const projectInputSchema = z.object({
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/).optional(),
  title: z.string().trim().min(3).max(140),
  client: z.string().trim().min(2).max(140),
  location: z.string().trim().min(2).max(140),
  sector: z.enum(ALLOWED_SECTORS),
  status: z.enum(ALLOWED_PROJECT_STATUSES),
  contractValue: z.string().trim().min(2).max(40),
  completionDate: z.string().trim().min(2).max(40),
  summary: z.string().trim().min(10).max(360),
  scope: z.string().trim().min(20).max(4000),
  outcome: z.string().trim().min(10).max(2000),
  highlights: z.array(z.string().trim().min(2).max(200)).min(1).max(12),
  imageUrl: safeOptionalUrl,
  featured: z.boolean().default(false),
  serviceId: z.number().int().positive().nullable().optional(),
});

export const newsInputSchema = z.object({
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/).optional(),
  title: z.string().trim().min(4).max(160),
  category: z.enum(ALLOWED_NEWS_CATEGORIES),
  excerpt: z.string().trim().min(15).max(400),
  content: z.string().trim().min(30).max(10000),
  author: z.string().trim().min(2).max(100),
  publishedAt: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  readTime: z.string().trim().min(3).max(30).default('4 min read'),
  imageUrl: safeOptionalUrl,
  published: z.boolean().default(true),
});

export const jobInputSchema = z.object({
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/).optional(),
  title: z.string().trim().min(3).max(140),
  department: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(120),
  employmentType: z.enum(ALLOWED_EMPLOYMENT_TYPES),
  experience: z.string().trim().min(2).max(80),
  salaryRange: z.string().trim().max(80).optional().nullable(),
  summary: z.string().trim().min(15).max(600),
  requirements: z.array(z.string().trim().min(2).max(220)).min(1).max(20),
  active: z.boolean().default(true),
  closingDate: z.string().trim().max(40).optional().nullable(),
});
