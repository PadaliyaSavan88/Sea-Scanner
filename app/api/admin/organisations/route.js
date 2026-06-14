import { NextResponse } from 'next/server';
import { adminFetch } from '../lib';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const qs = searchParams.toString();
    return NextResponse.json(await adminFetch(`/organisations${qs ? `?${qs}` : ''}`));
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    return NextResponse.json(await adminFetch('/organisations', { method: 'POST', body: JSON.stringify(body) }), { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
