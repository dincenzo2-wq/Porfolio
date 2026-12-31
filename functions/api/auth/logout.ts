/**
 * Cloudflare Pages Function: POST /api/auth/logout
 * Clears the admin session cookie. Safe to call when already logged out.
 */
import { clearSessionCookieHeader, jsonResponse } from '../../_shared/auth';

export async function onRequestPost() {
  return jsonResponse({ success: true }, 200, { 'Set-Cookie': clearSessionCookieHeader() });
}
