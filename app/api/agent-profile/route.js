import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifySession } from '@/lib/auth/session';

async function agentToken() {
  const cookieStore = await cookies();
  const raw = cookieStore.get('susea-session')?.value;
  if (!raw) throw Object.assign(new Error('Not authenticated'), { status: 401 });
  const session = await verifySession(raw);
  if (session.role !== 'agent' || !session.backendToken) {
    throw Object.assign(new Error('Forbidden'), { status: 403 });
  }
  return session.backendToken;
}

export async function GET() {
  try {
    const token = await agentToken();
    const res = await fetch(`${process.env.BACKEND_URL}/api/v1/agents/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = await res.json();
    if (!res.ok) throw Object.assign(new Error(json.message || 'Backend error'), { status: res.status });
    return NextResponse.json(json.data);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function PATCH(request) {
  try {
    const token = await agentToken();
    const body = await request.json();
    const res = await fetch(`${process.env.BACKEND_URL}/api/v1/agents/me`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (!res.ok) throw Object.assign(new Error(json.message || 'Backend error'), { status: res.status });
    return NextResponse.json(json.data);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
