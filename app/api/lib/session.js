import { cookies } from 'next/headers';
import { verifySession } from '@/lib/auth/session';

/**
 * Verifies the session cookie and checks the caller's role.
 * Returns the session payload on success.
 * Throws an error with { status } set for HTTP responses on failure.
 *
 * @param {string[]} allowedRoles  e.g. ['org_admin','org_member'] or ['org_admin','agent']
 */
export async function requireSession(allowedRoles) {
  const cookieStore = await cookies();
  const raw = cookieStore.get('susea-session')?.value;
  if (!raw) throw Object.assign(new Error('Not authenticated'), { status: 401 });
  let session;
  try {
    session = await verifySession(raw);
  } catch {
    throw Object.assign(new Error('Invalid or expired session'), { status: 401 });
  }
  if (!allowedRoles.includes(session.role)) {
    throw Object.assign(new Error('Forbidden'), { status: 403 });
  }
  return session;
}

/** Roles that can access org-admin data (CRM, carriers, quotations, RFQs as admin) */
export const ORG_ROLES = ['org_admin', 'org_member'];

/** Roles that can access RFQ + bid data (org side or agent side) */
export const RFQ_ROLES = ['org_admin', 'org_member', 'agent'];
