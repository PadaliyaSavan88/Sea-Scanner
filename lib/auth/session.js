/**
 * JWT session helpers.
 * Uses `jose` for HS256 signing/verification with the JWT_SECRET env var.
 * Cookie name: susea-session · httpOnly · sameSite: lax · maxAge: 8h
 */

import { SignJWT, jwtVerify } from 'jose';

function getSecret() {
  const s = process.env.JWT_SECRET;
  if (!s) throw new Error('JWT_SECRET env var is not set.');
  return new TextEncoder().encode(s);
}

/**
 * Sign a new session JWT.
 * @param {{ sub: string, role: 'admin'|'agent', agentId?: string }} payload
 * @returns {Promise<string>} Signed JWT string
 */
export async function signSession(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('8h')
    .sign(getSecret());
}

/**
 * Verify + decode a session JWT.
 * Throws JWTExpired / JWSInvalid on failure.
 * @param {string} token
 * @returns {Promise<object>} Decoded payload
 */
export async function verifySession(token) {
  const { payload } = await jwtVerify(token, getSecret());
  return payload;
}

/** Cookie options — used by login + logout routes. */
export const SESSION_COOKIE = {
  name:     'susea-session',
  httpOnly: true,
  sameSite: 'lax',
  path:     '/',
  maxAge:   8 * 60 * 60, // 8 hours in seconds
};
