/**
 * Cloudflare Pages Function: /api/admin/video-proxy (alias: /api/video-proxy)
 * Streaming proxy supporting HTTP Range (206 Partial Content).
 * Enables admin video scrubbing and canvas frame extraction without CORS tainting.
 *
 * Security: this was an open proxy. It is only used by the admin UI
 * (ProjectsTab preview / frame capture), so it now requires an admin
 * session, only fetches https URLs, refuses private/metadata hosts,
 * validates every redirect hop, and only streams video content types.
 * Same-origin only: no CORS allowance.
 */

import { requireAdmin, type AuthEnv } from '../../_shared/auth';

type Env = AuthEnv;

const RESPONSE_HEADERS: Record<string, string> = {
  'Access-Control-Expose-Headers': 'Content-Range, Content-Length, Accept-Ranges',
  'X-Content-Type-Options': 'nosniff',
  'Cache-Control': 'private, no-store',
};

const MAX_REDIRECTS = 3;

function isPrivateOrReservedHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === 'metadata.google.internal'
  ) {
    return true;
  }
  // IPv6 loopback / link-local / unique-local
  if (host === '::1' || host.startsWith('fe80:') || host.startsWith('fc') || host.startsWith('fd')) {
    if (host.includes(':')) return true;
  }
  // IPv4 literal ranges: loopback, private, link-local (incl. cloud metadata
  // 169.254.169.254), CGNAT, multicast/reserved.
  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 169 && b === 254) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
  }
  return false;
}

function validateTargetUrl(raw: string, base: string): URL | null {
  let parsed: URL;
  try {
    parsed = new URL(raw, base);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:') return null;
  if (parsed.username || parsed.password) return null;
  if (isPrivateOrReservedHost(parsed.hostname)) return null;
  return parsed;
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: RESPONSE_HEADERS });
}

export async function onRequestGet(context: { request: Request; env: Env }) {
  const { request, env } = context;

  const auth = await requireAdmin(request, env);
  if (!auth.ok) return auth.response;

  try {
    const requestUrl = new URL(request.url);
    const targetUrl = requestUrl.searchParams.get('url');
    if (!targetUrl) {
      return new Response('Missing "url" query parameter', {
        status: 400,
        headers: { ...RESPONSE_HEADERS, 'Content-Type': 'text/plain' },
      });
    }

    let current = validateTargetUrl(targetUrl, request.url);
    if (!current) {
      return new Response('Invalid or disallowed target URL', {
        status: 400,
        headers: { ...RESPONSE_HEADERS, 'Content-Type': 'text/plain' },
      });
    }

    const forwardHeaders: Record<string, string> = {
      'User-Agent':
        request.headers.get('User-Agent') ||
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    };
    const rangeHeader = request.headers.get('range');
    if (rangeHeader) forwardHeaders['Range'] = rangeHeader;

    // Follow redirects manually so every hop is re-validated (no bouncing
    // from a public https URL into a private/metadata address).
    let targetResponse: Response | null = null;
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      const response = await fetch(current.toString(), {
        method: request.method,
        headers: forwardHeaders,
        redirect: 'manual',
      });
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get('location');
        if (!location || hop === MAX_REDIRECTS) {
          return new Response('Too many redirects', {
            status: 502,
            headers: { ...RESPONSE_HEADERS, 'Content-Type': 'text/plain' },
          });
        }
        const next = validateTargetUrl(location, current.toString());
        if (!next) {
          return new Response('Redirect to disallowed URL', {
            status: 400,
            headers: { ...RESPONSE_HEADERS, 'Content-Type': 'text/plain' },
          });
        }
        current = next;
        continue;
      }
      targetResponse = response;
      break;
    }
    if (!targetResponse) {
      return new Response('Proxy error', {
        status: 502,
        headers: { ...RESPONSE_HEADERS, 'Content-Type': 'text/plain' },
      });
    }

    // Only stream actual video (some CDNs label MP4 as octet-stream).
    const upstreamType = (targetResponse.headers.get('content-type') || '').toLowerCase();
    const isVideo =
      upstreamType.startsWith('video/') ||
      upstreamType.startsWith('application/octet-stream') ||
      upstreamType.startsWith('binary/octet-stream');
    if (targetResponse.ok && !isVideo) {
      return new Response('Upstream content is not a video', {
        status: 415,
        headers: { ...RESPONSE_HEADERS, 'Content-Type': 'text/plain' },
      });
    }

    const responseHeaders = new Headers(RESPONSE_HEADERS);
    for (const header of [
      'content-type',
      'content-length',
      'content-range',
      'accept-ranges',
      'last-modified',
      'etag',
    ]) {
      const value = targetResponse.headers.get(header);
      if (value) responseHeaders.set(header, value);
    }
    if (!responseHeaders.has('accept-ranges')) {
      responseHeaders.set('accept-ranges', 'bytes');
    }

    return new Response(targetResponse.body, {
      status: targetResponse.status,
      statusText: targetResponse.statusText,
      headers: responseHeaders,
    });
  } catch {
    return new Response('Proxy error', {
      status: 502,
      headers: { ...RESPONSE_HEADERS, 'Content-Type': 'text/plain' },
    });
  }
}
