import { NextResponse } from 'next/server';
import { adminFetch } from '../lib';

export async function GET() {
  try {
    return NextResponse.json(await adminFetch('/plans'));
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
