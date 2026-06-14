import { NextResponse } from 'next/server';
import { jwtVerify }    from 'jose';

const secret = () => new TextEncoder().encode(process.env.JWT_SECRET || 'dev-secret-change-me');

async function getPayload(token) {
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload;
  } catch {
    return null;
  }
}

const ROLE_HOME = {
  super_admin: '/admin',
  org_admin:   '/',
  org_member:  '/',
  agent:       '/agent',
};

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  // Public — always pass through
  if (
    pathname.startsWith('/login') ||
    pathname.startsWith('/signup') ||
    pathname.startsWith('/set-password') ||
    pathname.startsWith('/api/')
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get('susea-session')?.value;

  if (!token) return NextResponse.redirect(new URL('/login', request.url));
  const payload = await getPayload(token);
  if (!payload) return NextResponse.redirect(new URL('/login', request.url));

  const role = payload.role;
  const home = ROLE_HOME[role] || '/login';

  // /admin/* — super_admin only
  if (pathname.startsWith('/admin')) {
    if (role !== 'super_admin') return NextResponse.redirect(new URL(home, request.url));
    return NextResponse.next();
  }

  // /agent/* — agent only
  if (pathname.startsWith('/agent')) {
    if (role !== 'agent') return NextResponse.redirect(new URL(home, request.url));
    return NextResponse.next();
  }

  // / — org_admin or org_member only
  if (role !== 'org_admin' && role !== 'org_member') {
    return NextResponse.redirect(new URL(home, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next|favicon\\.ico|.*\\..*).*)'],
};
