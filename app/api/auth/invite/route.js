import { NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';

export async function POST(request) {
  try {
    const body = await request.json();
    const json = await backendFetch('/auth/invite-agent', { method: 'POST', body: JSON.stringify(body) });
    return NextResponse.json({ account: json.data }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
