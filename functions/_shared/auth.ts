/**
 * Admin authentication for Cloudflare Pages Functions.
 *
 * - Password lives only in the `ADMIN_PASSWORD` secret (Cloudflare Pages env).
 * - Sessions are stateless tokens signed with HMAC-SHA256 using the
 *   `ADMIN_SESSION_SECRET` secret, delivered as an HttpOnly cookie.
 * - Fail-closed: if either secret is missing, every protected endpoint
 *   returns 503 instead of opening up. Public read endpoints are unaffected.
 *
 * Uses WebCrypto only, so the same code runs on Workers and Node >= 19
 * (unit tests import this file directly).
 */

export interface AuthEnv {
  ADMIN_PASSWORD?: string;
  ADMIN_SESSION_SECRET?: string;
}

export const SESSION_COOKIE_NAME = 'vt_admin_session';
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

const encoder = new TextEncoder();

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlDecode(value: string): Uint8Array | null {
  try {
    const padded = value.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

/** Constant-time byte comparison (lengths are compared via the loop bound). */
export function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  const length = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < length; i++) {
    diff |= (a[i % Math.max(a.length, 1)] ?? 0) ^ (b[i % Math.max(b.length, 1)] ?? 0);
  }
  return diff === 0;
}

async function sha256(value: string): Promise<Uint8Array> {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(value));
  return new Uint8Array(digest);
}

/**
 * Compares a candidate password with the configured one without leaking
 * length or prefix information through timing: both sides are hashed first,
 * then compared in constant time.
 */
export async function verifyPassword(candidate: unknown, expected: string): Promise<boolean> {
  if (typeof candidate !== 'string' || candidate.length === 0 || candidate.length > 1024) {
    // Still burn a hash so empty/oversized input is not obviously faster.
    await sha256('invalid-candidate');
    return false;
  }
  const [candidateHash, expectedHash] = await Promise.all([sha256(candidate), sha256(expected)]);
  return timingSafeEqualBytes(candidateHash, expectedHash);
}

async function hmacSha256(secret: string, data: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(data));
  return new Uint8Array(signature);
}

interface SessionPayload {
  sub: 'admin';
  iat: number;
  exp: number;
}

export async function createSessionToken(
  secret: string,
  nowSeconds: number = Math.floor(Date.now() / 1000)
): Promise<string> {
  const payload: SessionPayload = {
    sub: 'admin',
    iat: nowSeconds,
    exp: nowSeconds + SESSION_TTL_SECONDS,
  };
  const payloadPart = base64UrlEncode(encoder.encode(JSON.stringify(payload)));
  const signature = await hmacSha256(secret, payloadPart);
  return `${payloadPart}.${base64UrlEncode(signature)}`;
}

export async function verifySessionToken(
  token: string | null | undefined,
  secret: string,
  nowSeconds: number = Math.floor(Date.now() / 1000)
): Promise<boolean> {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadPart, signaturePart] = parts;

  const providedSignature = base64UrlDecode(signaturePart);
  if (!providedSignature) return false;
  const expectedSignature = await hmacSha256(secret, payloadPart);
  if (!timingSafeEqualBytes(providedSignature, expectedSignature)) return false;

  const payloadBytes = base64UrlDecode(payloadPart);
  if (!payloadBytes) return false;
  let payload: SessionPayload;
  try {
    payload = JSON.parse(new TextDecoder().decode(payloadBytes)) as SessionPayload;
  } catch {
    return false;
  }
  if (payload.sub !== 'admin') return false;
  if (typeof payload.exp !== 'number' || payload.exp <= nowSeconds) return false;
  // Reject tokens "issued" implausibly far in the future (clock-skew guard).
  if (typeof payload.iat !== 'number' || payload.iat > nowSeconds + 300) return false;
  return true;
}

export function parseCookies(cookieHeader: string | null): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const name = part.slice(0, eq).trim();
    const value = part.slice(eq + 1).trim();
    if (name) cookies[name] = value;
  }
  return cookies;
}

export function sessionCookieHeader(token: string): string {
  return [
    `${SESSION_COOKIE_NAME}=${token}`,
    'Path=/',
    `Max-Age=${SESSION_TTL_SECONDS}`,
    'HttpOnly',
    'Secure',
    'SameSite=Strict',
  ].join('; ');
}

export function clearSessionCookieHeader(): string {
  return [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'Max-Age=0',
    'HttpOnly',
    'Secure',
    'SameSite=Strict',
  ].join('; ');
}

export function isAuthConfigured(env: AuthEnv): boolean {
  return Boolean(env.ADMIN_PASSWORD?.trim() && env.ADMIN_SESSION_SECRET?.trim());
}

export function jsonResponse(body: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders,
    },
  });
}

export const AUTH_NOT_CONFIGURED_MESSAGE =
  'Admin chưa được cấu hình bảo mật: thiếu secret ADMIN_PASSWORD / ADMIN_SESSION_SECRET trên Cloudflare Pages. ' +
  'Hãy đặt hai secret này (xem mục Bảo mật trong README) rồi deploy lại. Trang public không bị ảnh hưởng.';

export type RequireAdminResult = { ok: true } | { ok: false; response: Response };

/**
 * Gate for every write/admin endpoint.
 * - 503 when secrets are missing (fail-closed, never opens up).
 * - 403 when an Origin header is present but does not match the host
 *   (defense in depth on top of SameSite=Strict).
 * - 401 when the session cookie is missing, forged, or expired.
 */
export async function requireAdmin(request: Request, env: AuthEnv): Promise<RequireAdminResult> {
  if (!isAuthConfigured(env)) {
    return {
      ok: false,
      response: jsonResponse({ success: false, error: AUTH_NOT_CONFIGURED_MESSAGE }, 503),
    };
  }

  const origin = request.headers.get('Origin');
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      const requestHost = new URL(request.url).host;
      if (originHost !== requestHost) {
        return {
          ok: false,
          response: jsonResponse({ success: false, error: 'Origin không hợp lệ.' }, 403),
        };
      }
    } catch {
      return {
        ok: false,
        response: jsonResponse({ success: false, error: 'Origin không hợp lệ.' }, 403),
      };
    }
  }

  const cookies = parseCookies(request.headers.get('Cookie'));
  const valid = await verifySessionToken(
    cookies[SESSION_COOKIE_NAME],
    env.ADMIN_SESSION_SECRET as string
  );
  if (!valid) {
    return {
      ok: false,
      response: jsonResponse(
        { success: false, error: 'Chưa đăng nhập hoặc phiên đăng nhập đã hết hạn.' },
        401
      ),
    };
  }
  return { ok: true };
}
