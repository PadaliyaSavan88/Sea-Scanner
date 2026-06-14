import { cookies } from 'next/headers';
import { verifySession } from '@/lib/auth/session';

export async function adminToken() {
  const cookieStore = await cookies();
  const raw = cookieStore.get('susea-session')?.value;
  if (!raw) throw Object.assign(new Error('Not authenticated'), { status: 401 });
  const session = await verifySession(raw);
  if (session.role !== 'super_admin') {
    throw Object.assign(new Error('Forbidden — super_admin only'), { status: 403 });
  }
  return session.backendToken;
}

export async function adminFetch(path, options = {}) {
  const token = await adminToken();
  const res = await fetch(`${process.env.BACKEND_URL}/api/v1/admin${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
  const json = await res.json();
  if (!res.ok) throw Object.assign(new Error(json.message || 'Backend error'), { status: res.status });
  return json.data;
}
