import { NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';

export async function POST(_request, { params }) {
  try {
    const json = await backendFetch(`/rfqs/${params.id}/close`, { method: 'POST' });
    return NextResponse.json({ rfq: json.data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
