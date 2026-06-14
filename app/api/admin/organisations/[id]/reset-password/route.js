import { NextResponse } from 'next/server';
import { adminFetch } from '../../../lib';

export async function POST(_req, { params }) {
  try {
    return NextResponse.json(await adminFetch(`/organisations/${params.id}/reset-password`, { method: 'POST' }));
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
