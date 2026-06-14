import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { backendFetch, backendFetchAs } from '@/lib/backend';
import { verifySession } from '@/lib/auth/session';
import { requireSession, RFQ_ROLES } from '../../lib/session';

export async function PUT(request, { params }) {
  try {
    const session = await requireSession(RFQ_ROLES);
    const body = await request.json();
    const json = session.role === 'agent'
      ? await backendFetchAs(`/bids/${params.id}`, session.backendToken, { method: 'PUT', body: JSON.stringify(body) })
      : await backendFetch(`/bids/${params.id}`, { method: 'PUT', body: JSON.stringify(body) });
    return NextResponse.json({ bid: json.data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function DELETE(_req, { params }) {
  try {
    await requireSession(['org_admin']);
    await backendFetch(`/bids/${params.id}`, { method: 'DELETE' });
    return new Response(null, { status: 204 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
