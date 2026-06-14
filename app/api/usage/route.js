import { NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';
import { requireSession, ORG_ROLES } from '../lib/session';

export async function POST(request) {
  try {
    await requireSession(ORG_ROLES);
    const body = await request.json();
    await backendFetch('/usage/track', { method: 'POST', body: JSON.stringify(body) });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
