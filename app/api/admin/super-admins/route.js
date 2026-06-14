import { NextResponse } from 'next/server';
import { adminFetch } from '../lib';

export async function GET() {
  try {
    return NextResponse.json(await adminFetch('/super-admins'));
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    return NextResponse.json(await adminFetch('/super-admins', { method: 'POST', body: JSON.stringify(body) }), { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
