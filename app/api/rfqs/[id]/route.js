import { NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';
import { requireSession, RFQ_ROLES, ORG_ROLES } from '../../lib/session';

export async function GET(_req, { params }) {
  try {
    await requireSession(RFQ_ROLES);
    const json = await backendFetch(`/rfqs/${params.id}`);
    return NextResponse.json({ rfq: json.data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    await requireSession(ORG_ROLES);
    const body = await request.json();
    const json = await backendFetch(`/rfqs/${params.id}`, { method: 'PUT', body: JSON.stringify(body) });
    return NextResponse.json({ rfq: json.data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function DELETE(_req, { params }) {
  try {
    await requireSession(['org_admin']);
    await backendFetch(`/rfqs/${params.id}`, { method: 'DELETE' });
    return new Response(null, { status: 204 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
