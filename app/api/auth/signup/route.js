import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const res = await fetch(`${process.env.BACKEND_URL}/api/v1/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (!res.ok) return NextResponse.json({ error: json.message || 'Signup failed' }, { status: res.status });
    return NextResponse.json({ ok: true, message: json.message }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
