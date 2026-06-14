import { NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';
import { requireSession, ORG_ROLES } from '../../lib/session';

export async function GET(_request, { params }) {
  try {
    await requireSession(ORG_ROLES);
    const json = await backendFetch(`/carriers/${params.id}`);
    return NextResponse.json({ carrier: json.data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    await requireSession(['org_admin']);
    const body = await request.json();
    const json = await backendFetch(`/carriers/${params.id}`, { method: 'PUT', body: JSON.stringify(body) });
    return NextResponse.json({ carrier: json.data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function DELETE(_request, { params }) {
  try {
    await requireSession(['org_admin']);
    await backendFetch(`/carriers/${params.id}`, { method: 'DELETE' });
    return new Response(null, { status: 204 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
