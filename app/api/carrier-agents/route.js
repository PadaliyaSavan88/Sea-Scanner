import { NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';
import { requireSession, ORG_ROLES } from '../lib/session';

export async function GET(request) {
  try {
    await requireSession(ORG_ROLES);
    const { searchParams } = new URL(request.url);
    const carrierId = searchParams.get('carrierId');
    const qs = carrierId ? `?carrierId=${carrierId}` : '';
    const json = await backendFetch(`/carrier-agents${qs}`);
    return NextResponse.json({ agents: json.data.items });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function POST(request) {
  try {
    await requireSession(['org_admin']);
    const body = await request.json();
    const json = await backendFetch('/carrier-agents', { method: 'POST', body: JSON.stringify(body) });
    return NextResponse.json({ agent: json.data }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
