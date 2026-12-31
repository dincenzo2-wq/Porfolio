/**
 * Cloudflare Pages Function: /api/content
 * Connects directly to Cloudflare D1 to read and update portfolio content.
 */

import { jsonResponse, requireAdmin, type AuthEnv } from '../_shared/auth';

interface Env extends AuthEnv {
  DB?: {
    prepare: (query: string) => {
      bind: (...args: any[]) => {
        first: <T = any>() => Promise<T | null>;
        run: () => Promise<{ success: boolean }>;
        all: <T = any>() => Promise<{ results: T[] }>;
      };
    };
  };
}

// Same-origin only: the public site and the admin UI are served from this
// origin, so no CORS allowance is needed. (Previously `Access-Control-Allow-Origin: *`
// let any website call the write endpoint.)
const JSON_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: JSON_HEADERS });
}

/** Upper bound for the CMS document; generous for base64 logos, far below abuse. */
const MAX_CONTENT_BYTES = 5 * 1024 * 1024;

/**
 * Basic structural validation so a malformed or hostile payload can never
 * replace the whole site document. Mirrors PortfolioContentPayload loosely:
 * known fields must have the right type when present, and at least the
 * profile/projects core must exist.
 */
function validateContentPayload(body: unknown): string | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Payload phải là một object JSON.';
  }
  const data = body as Record<string, unknown>;
  const objectFields = ['profile', 'branding', 'gear', 'categorySubtitles'];
  for (const field of objectFields) {
    const value = data[field];
    if (value !== undefined && (typeof value !== 'object' || value === null || Array.isArray(value))) {
      return `Trường "${field}" phải là object.`;
    }
  }
  const arrayFields: Array<[string, number]> = [
    ['projects', 500],
    ['stills', 1000],
    ['services', 100],
    ['experience', 200],
    ['education', 200],
    ['categories', 200],
    ['roles', 100],
    ['tools', 200],
  ];
  for (const [field, maxItems] of arrayFields) {
    const value = data[field];
    if (value !== undefined && !Array.isArray(value)) {
      return `Trường "${field}" phải là mảng.`;
    }
    if (Array.isArray(value) && value.length > maxItems) {
      return `Trường "${field}" vượt quá giới hạn ${maxItems} mục.`;
    }
  }
  if (data.profile === undefined && data.projects === undefined) {
    return 'Payload thiếu dữ liệu cốt lõi (profile/projects).';
  }
  return null;
}

export async function onRequestGet(context: { env: Env }) {
  try {
    const { env } = context;

    if (!env.DB) {
      // If D1 is not bound yet, return signal so client uses default / localStorage
      return new Response(
        JSON.stringify({
          success: false,
          fallback: true,
          message: 'Cloudflare D1 is not bound to DB. Using local cache / default fallback.',
        }),
        { status: 200, headers: JSON_HEADERS }
      );
    }

    // Ensure table exists
    try {
      await env.DB.prepare(
        `CREATE TABLE IF NOT EXISTS portfolio_content (
          id TEXT PRIMARY KEY DEFAULT 'main',
          data_json TEXT,
          payload TEXT,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`
      ).bind().run();
    } catch {}

    // Try reading from portfolio_content table using SELECT * to support both data_json and payload
    const record = await env.DB.prepare(
      'SELECT * FROM portfolio_content WHERE id = ?'
    )
      .bind('main')
      .first<any>();

    const raw = record?.data_json || record?.payload;
    if (raw) {
      try {
        const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
        return new Response(
          JSON.stringify({
            success: true,
            data,
            updated_at: record.updated_at,
            source: 'Cloudflare D1',
          }),
          { status: 200, headers: JSON_HEADERS }
        );
      } catch {}
    }

    return new Response(
      JSON.stringify({
        success: false,
        fallback: true,
        message: 'No record found in D1. Ready for initial save.',
      }),
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Không đọc được dữ liệu từ D1.',
      }),
      { status: 500, headers: JSON_HEADERS }
    );
  }
}

export async function onRequestPost(context: { request: Request; env: Env }) {
  try {
    const { request, env } = context;

    // Writing the whole site document requires an admin session.
    const auth = await requireAdmin(request, env);
    if (!auth.ok) return auth.response;

    const declaredLength = Number(request.headers.get('content-length') || 0);
    if (declaredLength > MAX_CONTENT_BYTES) {
      return jsonResponse(
        { success: false, error: 'Payload vượt quá giới hạn 5MB.' },
        413
      );
    }
    const rawText = await request.text();
    if (rawText.length > MAX_CONTENT_BYTES) {
      return jsonResponse(
        { success: false, error: 'Payload vượt quá giới hạn 5MB.' },
        413
      );
    }
    let body: unknown;
    try {
      body = JSON.parse(rawText);
    } catch {
      return jsonResponse({ success: false, error: 'JSON không hợp lệ.' }, 400);
    }
    const validationError = validateContentPayload(body);
    if (validationError) {
      return jsonResponse({ success: false, error: validationError }, 400);
    }

    if (!env.DB) {
      return new Response(
        JSON.stringify({
          success: true,
          fallback: true,
          message: 'D1 binding DB is not attached. Data stored locally.',
        }),
        { status: 200, headers: JSON_HEADERS }
      );
    }

    const jsonString = JSON.stringify(body);
    const now = new Date().toISOString();

    // Ensure table exists
    try {
      await env.DB.prepare(
        `CREATE TABLE IF NOT EXISTS portfolio_content (
          id TEXT PRIMARY KEY DEFAULT 'main',
          data_json TEXT,
          payload TEXT,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`
      ).bind().run();
    } catch {}

    try {
      await env.DB.prepare('ALTER TABLE portfolio_content ADD COLUMN data_json TEXT').bind().run();
    } catch {}
    try {
      await env.DB.prepare('ALTER TABLE portfolio_content ADD COLUMN payload TEXT').bind().run();
    } catch {}

    // Upsert payload into D1 supporting both column conventions
    await env.DB.prepare(
      `INSERT INTO portfolio_content (id, data_json, payload, updated_at)
       VALUES ('main', ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         data_json = excluded.data_json,
         payload = excluded.payload,
         updated_at = excluded.updated_at`
    )
      .bind(jsonString, jsonString, now)
      .run();

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Đã lưu thành công vào Cloudflare D1!',
        updated_at: now,
      }),
      { status: 200, headers: JSON_HEADERS }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Không lưu được dữ liệu vào D1.',
      }),
      { status: 500, headers: JSON_HEADERS }
    );
  }
}
