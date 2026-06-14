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
  } catch { /* fall through */ }
  return backendFetch(path, options);
}

export async function GET(request) {
  try {
    await requireSession(RFQ_ROLES);
    const { searchParams } = new URL(request.url);
    const rfqId = searchParams.get('rfqId');
    const qs = rfqId ? `?rfqId=${rfqId}` : '';
    const json = await resolvedFetch(`/bids${qs}`);
    const payload = json.data;
    if (Array.isArray(payload)) return NextResponse.json({ bids: payload });
    return NextResponse.json({ bids: payload.bids ?? [], meta: payload.meta });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}

export async function POST(request) {
  try {
    const session = await requireSession(RFQ_ROLES);
    const body = await request.json();
    const json = session.role === 'agent'
      ? await backendFetchAs('/bids', session.backendToken, { method: 'POST', body: JSON.stringify(body) })
      : await backendFetch('/bids', { method: 'POST', body: JSON.stringify(body) });
    return NextResponse.json({ bid: json.data }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: err.status || 500 });
  }
}
