import { NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';
import { requireSession, ORG_ROLES } from '../../lib/session';

export async function PUT(request, { params }) {
  try {
    await requireSession(ORG_ROLES);
    const body = await request.json();
    const json = await backendFetch(`/client-contacts/${params.id}`, { method: 'PUT', body: JSON.stringify(body) });
    return NextResponse.json({ contact: json.data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function DELETE(_request, { params }) {
  try {
    await requireSession(['org_admin']);
    await backendFetch(`/client-contacts/${params.id}`, { method: 'DELETE' });
    return new Response(null, { status: 204 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
