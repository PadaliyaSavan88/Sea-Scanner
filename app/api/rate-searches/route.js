import { NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';
import { requireSession, ORG_ROLES } from '../lib/session';

export async function GET() {
  try {
    await requireSession(ORG_ROLES);
    const json = await backendFetch('/rate-searches');
    return NextResponse.json({ searches: json.data.items });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function POST(request) {
  try {
    await requireSession(ORG_ROLES);
    const body = await request.json();
    const json = await backendFetch('/rate-searches', { method: 'POST', body: JSON.stringify(body) });
    return NextResponse.json({ search: json.data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
