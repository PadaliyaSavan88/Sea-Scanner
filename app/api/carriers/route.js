import { NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';
import { requireSession, ORG_ROLES } from '../lib/session';

export async function GET() {
  try {
    await requireSession(ORG_ROLES);
    const json = await backendFetch('/carriers');
    return NextResponse.json({ carriers: json.data.items, count: json.data.total });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function POST(request) {
  try {
    await requireSession(['org_admin']);
    const body = await request.json();
    const json = await backendFetch('/carriers', { method: 'POST', body: JSON.stringify(body) });
    return NextResponse.json({ carrier: json.data }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
