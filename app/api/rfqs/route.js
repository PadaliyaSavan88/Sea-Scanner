import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { backendFetch, backendFetchAs } from '@/lib/backend';
import { verifySession } from '@/lib/auth/session';
import { requireSession, RFQ_ROLES } from '../lib/session';

async function resolvedFetch(path, options = {}) {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get('susea-session')?.value;
    if (raw) {
      const session = await verifySession(raw);
      if (session?.role === 'agent' && session?.backendToken) {
        return backendFetchAs(path, session.backendToken, options);
      }
    }
  } catch { /* fall through to service token */ }
  return backendFetch(path, options);
}

export async function GET(request) {
  try {
    await requireSession(RFQ_ROLES);
    const json = await resolvedFetch('/rfqs');
    return NextResponse.json({ rfqs: json.data.items });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function POST(request) {
  try {
    await requireSession(['org_admin', 'org_member']);
    const body = await request.json();
    const json = await backendFetch('/rfqs', { method: 'POST', body: JSON.stringify(body) });
    return NextResponse.json({ rfq: json.data }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
