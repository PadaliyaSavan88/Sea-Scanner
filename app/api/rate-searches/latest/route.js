import { NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';
import { requireSession, ORG_ROLES } from '../../lib/session';

export async function GET(request) {
  try {
    await requireSession(ORG_ROLES);
    const { searchParams } = new URL(request.url);
    const from      = searchParams.get('from');
    const to        = searchParams.get('to');
    const container = searchParams.get('container');
    if (!from || !to || !container) {
      return NextResponse.json({ error: 'from, to, container required' }, { status: 400 });
    }
    const json = await backendFetch(`/rate-searches/latest?from=${from}&to=${to}&container=${container}`);
    return NextResponse.json({ search: json.data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
