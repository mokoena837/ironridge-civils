import { eq, sql } from 'drizzle-orm';
import type { NextFunction, Request, Response } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';
import { adminAuth } from '../lib/firebase-admin.ts';

export interface DbUser {
  id: number;
  uid: string;
  email: string;
  displayName: string | null;
  role: string;
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: DbUser;
}

const DEFAULT_ADMIN_EMAIL = 'mokoenasolomon432@gmail.com';

function getAdminEmailAllowlist(): Set<string> {
  const raw = process.env['ADMIN_EMAILS'] ?? '';
  const list = raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  list.push(DEFAULT_ADMIN_EMAIL);
  return new Set(list);
}

async function syncUserFromToken(decoded: DecodedIdToken): Promise<DbUser> {
  const uid = decoded.uid;
  const email = (decoded.email ?? '').toLowerCase().trim();
  const displayName = typeof decoded.name === 'string' ? decoded.name.slice(0, 120) : null;
  const isGoogleUser = decoded.firebase?.sign_in_provider === 'google.com';
  const emailVerified = decoded.email_verified === true || isGoogleUser;
  const allowlist = getAdminEmailAllowlist();

  if (!email) {
    throw new Error('Verified account email is required.');
  }

  return db.transaction(async (tx) => {
    const existing = await tx
      .select({
        id: users.id,
        uid: users.uid,
        email: users.email,
        displayName: users.displayName,
        role: users.role,
      })
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    const isAllowlistedAdmin = emailVerified && allowlist.has(email);
    const [{ count: adminCount }] = await tx
      .select({ count: sql<number>`count(*)::int` })
      .from(users)
      .where(eq(users.role, 'admin'));
    const noAdminExists = Number(adminCount) === 0;

    if (existing[0]) {
      const nextRole =
        isAllowlistedAdmin || (noAdminExists && emailVerified)
          ? 'admin'
          : existing[0].role;
      const [updated] = await tx
        .update(users)
        .set({
          email,
          displayName: displayName ?? existing[0].displayName,
          role: nextRole,
        })
        .where(eq(users.uid, uid))
        .returning({
          id: users.id,
          uid: users.uid,
          email: users.email,
          displayName: users.displayName,
          role: users.role,
        });
      return updated;
    }

    const role =
      isAllowlistedAdmin || (noAdminExists && emailVerified) ? 'admin' : 'viewer';

    const [inserted] = await tx
      .insert(users)
      .values({ uid, email, displayName, role })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, displayName, ...(role === 'admin' ? { role: 'admin' } : {}) },
      })
      .returning({
        id: users.id,
        uid: users.uid,
        email: users.email,
        displayName: users.displayName,
        role: users.role,
      });

    return inserted;
  });
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const dbUser = await syncUserFromToken(decoded);
    req.user = decoded;
    req.dbUser = dbUser;
    next();
  } catch (error) {
    console.error('Auth verification error:', error);
    res.status(401).json({ error: 'Invalid or expired session token.' });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  await requireAuth(req, res, () => {
    if (!req.dbUser || req.dbUser.role !== 'admin') {
      res.status(403).json({ error: 'Admin privileges required.' });
      return;
    }
    next();
  });
};
