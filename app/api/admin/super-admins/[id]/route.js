import { NextResponse } from 'next/server';
import { adminFetch } from '../../lib';

export async function DELETE(_req, { params }) {
  try {
    await adminFetch(`/super-admins/${params.id}`, { method: 'DELETE' });
    return new NextResponse(null, { status: 204 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
