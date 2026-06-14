import { NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';
import { requireSession } from '../lib/session';

export async function GET(request) {
  try {
    await requireSession(['org_admin']);
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const qs = status ? `?status=${status}` : '';
    const json = await backendFetch(`/agents${qs}`);
    return NextResponse.json({ accounts: json.data.items, total: json.data.total });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
