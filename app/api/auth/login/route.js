import { NextResponse } from 'next/server';
import { signSession, SESSION_COOKIE } from '@/lib/auth/session';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000';

export async function POST(request) {
  try {
    const { email, password } = await request.json();
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    // Delegate auth to backend — service token not needed here (no auth middleware on login route)
    const backendRes = await fetch(`${BACKEND_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    });

    const json = await backendRes.json();
    if (!backendRes.ok) {
      return NextResponse.json({ error: json.message || 'Invalid email or password.' }, { status: backendRes.status });
    }

    const { user, token: backendToken } = json.data;
    // Sign a frontend session cookie — includes backendToken for agent-scoped proxy calls
    const token = await signSession({ sub: user.id, role: user.role, email: user.email, backendToken });
    const res   = NextResponse.json({ role: user.role });
    res.cookies.set(SESSION_COOKIE.name, token, {
      httpOnly: SESSION_COOKIE.httpOnly,
      sameSite: SESSION_COOKIE.sameSite,
      path:     SESSION_COOKIE.path,
      maxAge:   SESSION_COOKIE.maxAge,
    });
    return res;
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
