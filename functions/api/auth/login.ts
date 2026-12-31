/**
 * Cloudflare Pages Function: POST /api/auth/login
 * Body: { "password": "..." }
 * On success sets the HttpOnly admin session cookie (7 days).
 */
import {
  AUTH_NOT_CONFIGURED_MESSAGE,
  createSessionToken,
  isAuthConfigured,
  jsonResponse,
  sessionCookieHeader,
  verifyPassword,
  type AuthEnv,
} from '../../_shared/auth';

export async function onRequestPost(context: { request: Request; env: AuthEnv }) {
  const { request, env } = context;

  if (!isAuthConfigured(env)) {
    return jsonResponse({ success: false, error: AUTH_NOT_CONFIGURED_MESSAGE }, 503);
  }

  // Same-origin only: reject cross-site login attempts outright.
  const origin = request.headers.get('Origin');
  if (origin) {
    try {
      if (new URL(origin).host !== new URL(request.url).host) {
        return jsonResponse({ success: false, error: 'Origin không hợp lệ.' }, 403);
      }
    } catch {
      return jsonResponse({ success: false, error: 'Origin không hợp lệ.' }, 403);
    }
  }

  let password: unknown;
  try {
    const text = await request.text();
    if (text.length > 4096) {
      return jsonResponse({ success: false, error: 'Yêu cầu không hợp lệ.' }, 400);
    }
    password = (JSON.parse(text) as { password?: unknown })?.password;
  } catch {
    return jsonResponse({ success: false, error: 'Yêu cầu không hợp lệ.' }, 400);
  }

  const ok = await verifyPassword(password, env.ADMIN_PASSWORD as string);
  if (!ok) {
    // Small fixed delay to slow down password guessing.
    await new Promise((resolve) => setTimeout(resolve, 350));
    return jsonResponse({ success: false, error: 'Mật khẩu không đúng.' }, 401);
  }

  const token = await createSessionToken(env.ADMIN_SESSION_SECRET as string);
  return jsonResponse({ success: true }, 200, { 'Set-Cookie': sessionCookieHeader(token) });
}
