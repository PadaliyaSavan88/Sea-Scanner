import { NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';
import { requireSession } from '../../lib/session';

export async function DELETE(_request, { params }) {
  try {
    await requireSession(['org_admin']);
    await backendFetch(`/agents/${params.id}`, { method: 'DELETE' });
    return new Response(null, { status: 204 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
