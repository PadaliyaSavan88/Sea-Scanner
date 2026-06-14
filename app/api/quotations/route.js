import { NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';
import { requireSession, ORG_ROLES } from '../lib/session';

export async function GET(request) {
  try {
    await requireSession(ORG_ROLES);
    const { searchParams } = new URL(request.url);
    const qs   = searchParams.toString();
    const json = await backendFetch(`/quotations${qs ? `?${qs}` : ''}`);
    return NextResponse.json({ quotations: json.data.items, total: json.data.total });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function POST(request) {
  try {
    await requireSession(ORG_ROLES);
    const body = await request.json();
    const json = await backendFetch('/quotations', { method: 'POST', body: JSON.stringify(body) });
    return NextResponse.json({ quotation: json.data }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
