import { NextResponse } from 'next/server';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');
    if (!token) return NextResponse.json({ error: 'Token required' }, { status: 400 });

    const res = await fetch(`${process.env.BACKEND_URL}/api/v1/auth/verify-email?token=${token}`);
    const json = await res.json();
    if (!res.ok) return NextResponse.json({ error: json.message || 'Verification failed' }, { status: res.status });
    return NextResponse.json({ ok: true, message: json.message });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
