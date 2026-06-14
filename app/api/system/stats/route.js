import { NextResponse } from 'next/server';
import { backendFetch } from '@/lib/backend';
import { requireSession, ORG_ROLES } from '../../lib/session';

export async function GET() {
  try {
    await requireSession(ORG_ROLES);
    const json = await backendFetch('/system/stats');
    return NextResponse.json(json.data);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
