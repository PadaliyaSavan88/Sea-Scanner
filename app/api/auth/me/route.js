import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySession, SESSION_COOKIE } from '@/lib/auth/session';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE.name)?.value;
    if (!token) return NextResponse.json({ error: 'Not authenticated.' }, { status: 401 });

    const session = await verifySession(token);
    return NextResponse.json({ sub: session.sub, role: session.role, email: session.email });
  } catch {
    return NextResponse.json({ error: 'Invalid session.' }, { status: 401 });
  }
}
