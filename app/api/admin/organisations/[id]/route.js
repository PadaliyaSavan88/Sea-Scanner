import { NextResponse } from 'next/server';
import { adminFetch } from '../../lib';

export async function GET(_req, { params }) {
  try {
    return NextResponse.json(await adminFetch(`/organisations/${params.id}`));
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const body = await request.json();
    return NextResponse.json(await adminFetch(`/organisations/${params.id}`, { method: 'PATCH', body: JSON.stringify(body) }));
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
