import { NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';
import { requireSession, ORG_ROLES } from '../lib/session';

export async function GET(request) {
  try {
    await requireSession(ORG_ROLES);
    const { searchParams } = new URL(request.url);
    const clientId = searchParams.get('clientId');
    const status   = searchParams.get('status');
    const parts = [];
    if (clientId) parts.push(`clientId=${clientId}`);
    if (status)   parts.push(`status=${status}`);
    const qs = parts.length ? `?${parts.join('&')}` : '';
    const json = await backendFetch(`/leads${qs}`);
    return NextResponse.json({ leads: json.data.items });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function POST(request) {
  try {
    await requireSession(ORG_ROLES);
    const body = await request.json();
    const json = await backendFetch('/leads', { method: 'POST', body: JSON.stringify(body) });
    return NextResponse.json({ lead: json.data }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
