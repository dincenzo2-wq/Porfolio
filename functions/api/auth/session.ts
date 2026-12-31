/**
 * Cloudflare Pages Function: GET /api/auth/session
 * Lets the admin UI decide between the login screen and the dashboard
 * without ever exposing the password or the session secret.
 */
import {
  SESSION_COOKIE_NAME,
  isAuthConfigured,
  jsonResponse,
  parseCookies,
  verifySessionToken,
  type AuthEnv,
} from '../../_shared/auth';

export async function onRequestGet(context: { request: Request; env: AuthEnv }) {
  const { request, env } = context;
  const configured = isAuthConfigured(env);
  if (!configured) {
    return jsonResponse({ success: true, configured: false, authenticated: false });
  }
  const cookies = parseCookies(request.headers.get('Cookie'));
  const authenticated = await verifySessionToken(
    cookies[SESSION_COOKIE_NAME],
    env.ADMIN_SESSION_SECRET as string
  );
  return jsonResponse({ success: true, configured: true, authenticated });
}
