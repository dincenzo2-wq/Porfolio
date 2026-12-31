/**
 * Cloudflare Pages Function: /api/upload
 * Receives images/videos from the admin UI and saves them to Cloudflare R2.
 *
 * Security:
 * - POST and DELETE require an admin session (see functions/_shared/auth.ts).
 * - File type is decided by magic bytes, never by the client-supplied name.
 * - SVG is accepted only for partner logos and only when it contains no
 *   script/event-handler/foreignObject payload; /media serves it sandboxed.
 * - DELETE only removes keys under the `uploads/` prefix.
 * - Same-origin only (no CORS allowance).
 */

import { jsonResponse, requireAdmin, type AuthEnv } from '../_shared/auth';

interface R2BucketLike {
  put: (
    key: string,
    value: ArrayBuffer | ReadableStream,
    options?: { httpMetadata?: { contentType?: string; cacheControl?: string } }
  ) => Promise<unknown>;
  get?: (key: string) => Promise<unknown>;
  delete?: (key: string) => Promise<unknown>;
}

interface Env extends AuthEnv {
  R2_BUCKET?: R2BucketLike;
  BUCKET?: R2BucketLike;
  R2_PUBLIC_URL?: string;
}

const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15MB, as before

interface DetectedType {
  mimeType: string;
  extension: string;
}

function startsWithBytes(bytes: Uint8Array, signature: number[], offset = 0): boolean {
  if (bytes.length < offset + signature.length) return false;
  return signature.every((byte, i) => bytes[offset + i] === byte);
}

function asciiAt(bytes: Uint8Array, offset: number, text: string): boolean {
  if (bytes.length < offset + text.length) return false;
  for (let i = 0; i < text.length; i++) {
    if (bytes[offset + i] !== text.charCodeAt(i)) return false;
  }
  return true;
}

/**
 * Detects the real file type from magic bytes. Returns null for anything
 * outside the allowlist (executables, HTML, archives, ...).
 */
function detectFileType(buffer: ArrayBuffer): DetectedType | null {
  const bytes = new Uint8Array(buffer.slice(0, 512));

  if (asciiAt(bytes, 0, 'RIFF') && asciiAt(bytes, 8, 'WEBP')) {
    return { mimeType: 'image/webp', extension: 'webp' };
  }
  if (startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { mimeType: 'image/png', extension: 'png' };
  }
  if (startsWithBytes(bytes, [0xff, 0xd8, 0xff])) {
    return { mimeType: 'image/jpeg', extension: 'jpg' };
  }
  if (asciiAt(bytes, 0, 'GIF87a') || asciiAt(bytes, 0, 'GIF89a')) {
    return { mimeType: 'image/gif', extension: 'gif' };
  }
  // ISO-BMFF family: bytes 4-7 are "ftyp", brand follows.
  if (asciiAt(bytes, 4, 'ftyp')) {
    const brand = String.fromCharCode(...bytes.slice(8, 12));
    if (brand.startsWith('avif') || brand.startsWith('avis')) {
      return { mimeType: 'image/avif', extension: 'avif' };
    }
    if (brand.startsWith('qt')) {
      return { mimeType: 'video/quicktime', extension: 'mov' };
    }
    if (/^(isom|iso2|mp41|mp42|avc1|dash|M4V|mp4)/.test(brand)) {
      return { mimeType: 'video/mp4', extension: 'mp4' };
    }
    return null;
  }
  if (startsWithBytes(bytes, [0x1a, 0x45, 0xdf, 0xa3])) {
    return { mimeType: 'video/webm', extension: 'webm' };
  }
  return null;
}

/**
 * SVG partner logos are part of the admin workflow, but an SVG is XML that
 * can carry script. Accept it only when it is plainly an SVG document with
 * no active content; /media additionally serves SVG with a sandbox CSP.
 */
function detectSafeSvg(buffer: ArrayBuffer): DetectedType | null {
  if (buffer.byteLength > 1024 * 1024) return null; // logos are small
  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    return null;
  }
  const head = text.replace(/^\uFEFF/, '').trimStart().slice(0, 2048).toLowerCase();
  if (!head.startsWith('<svg') && !(head.startsWith('<?xml') && head.includes('<svg'))) {
    return null;
  }
  const lower = text.toLowerCase();
  const dangerous = [
    '<script',
    '<foreignobject',
    '<iframe',
    '<object',
    '<embed',
    '<animate',
    '<set',
    'javascript:',
    'data:text/html',
  ];
  if (dangerous.some((pattern) => lower.includes(pattern))) return null;
  // Inline event handlers: onload=, onclick=, ...
  if (/\son[a-z]+\s*=/i.test(text)) return null;
  // External references can turn a logo into a tracking/SSRF vector.
  if (/(?:href|xlink:href|src)\s*=\s*["']\s*(?:https?:)?\/\//i.test(text)) return null;
  return { mimeType: 'image/svg+xml', extension: 'svg' };
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: { 'X-Content-Type-Options': 'nosniff' },
  });
}

export async function onRequestPost(context: { request: Request; env: Env }) {
  try {
    const { request, env } = context;

    const auth = await requireAdmin(request, env);
    if (!auth.ok) return auth.response;

    const declaredLength = Number(request.headers.get('content-length') || 0);
    if (declaredLength > MAX_UPLOAD_BYTES + 1024 * 1024) {
      return jsonResponse(
        { success: false, error: 'Dung lượng file vượt quá giới hạn 15MB.' },
        413
      );
    }

    const contentType = request.headers.get('content-type') || '';
    let fileBuffer: ArrayBuffer;
    let fileName = `image_${Date.now()}`;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file') as File | null;
      if (!file) {
        return jsonResponse({ success: false, error: 'Không tìm thấy file trong dữ liệu gửi lên.' }, 400);
      }
      fileBuffer = await file.arrayBuffer();
      fileName = file.name || fileName;
    } else {
      fileBuffer = await request.arrayBuffer();
    }

    if (!fileBuffer || fileBuffer.byteLength === 0) {
      return jsonResponse({ success: false, error: 'File trống.' }, 400);
    }
    if (fileBuffer.byteLength > MAX_UPLOAD_BYTES) {
      const sizeMB = (fileBuffer.byteLength / (1024 * 1024)).toFixed(2);
      return jsonResponse(
        {
          success: false,
          error: `Dung lượng file vượt quá giới hạn 15MB (${sizeMB}MB). Vui lòng nén video dưới 15MB.`,
        },
        413
      );
    }

    const detected = detectFileType(fileBuffer) ?? detectSafeSvg(fileBuffer);
    if (!detected) {
      return jsonResponse(
        {
          success: false,
          error:
            'Định dạng file không được hỗ trợ. Chỉ nhận ảnh WebP/PNG/JPEG/GIF/AVIF, logo SVG sạch, video MP4/WebM/MOV.',
        },
        415
      );
    }

    // Key format: uploads/YYYY-MM/<epoch>_<random>_<sanitized-name>.<real-ext>
    // The extension always comes from the detected type, not the client name.
    const dateStr = new Date().toISOString().slice(0, 7);
    const randomSuffix = Math.random().toString(36).substring(2, 10);
    const baseName =
      fileName
        .replace(/\.[a-z0-9]+$/i, '')
        .replace(/[^a-zA-Z0-9._-]/g, '_')
        .replace(/^\.+/, '')
        .slice(0, 80) || 'file';
    const r2Key = `uploads/${dateStr}/${Date.now()}_${randomSuffix}_${baseName}.${detected.extension}`;

    const r2Bucket = env.R2_BUCKET || env.BUCKET;
    if (r2Bucket) {
      await r2Bucket.put(r2Key, fileBuffer, {
        httpMetadata: {
          contentType: detected.mimeType,
          cacheControl: 'public, max-age=31536000, immutable',
        },
      });

      const publicDomain = env.R2_PUBLIC_URL || '';
      const finalUrl = publicDomain
        ? `${publicDomain.replace(/\/$/, '')}/${r2Key}`
        : `/media/${r2Key}`;

      return jsonResponse({
        success: true,
        url: finalUrl,
        key: r2Key,
        sizeBytes: fileBuffer.byteLength,
        source: 'Cloudflare R2',
        cacheControl: 'public, max-age=31536000, immutable',
      });
    }

    // Fallback if R2 is not configured: return a data URL preview.
    const bytes = new Uint8Array(fileBuffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    const dataUrl = `data:${detected.mimeType};base64,${btoa(binary)}`;

    return jsonResponse({
      success: true,
      url: dataUrl,
      key: r2Key,
      sizeBytes: fileBuffer.byteLength,
      source: 'Client/Local Fallback',
      warning: 'Cloudflare R2_BUCKET is not bound yet. Returned base64 preview.',
    });
  } catch {
    return jsonResponse({ success: false, error: 'Không tải được file lên R2.' }, 500);
  }
}

export async function onRequestDelete(context: { request: Request; env: Env }) {
  try {
    const { request, env } = context;

    const auth = await requireAdmin(request, env);
    if (!auth.ok) return auth.response;

    const url = new URL(request.url);
    const key = url.searchParams.get('key');
    const fileUrl = url.searchParams.get('url');

    let targetKey = key;
    if (!targetKey && fileUrl) {
      const match = fileUrl.match(/(uploads\/[^?#]+)/);
      if (match) targetKey = match[1];
    }

    if (targetKey) {
      try {
        targetKey = decodeURIComponent(targetKey);
      } catch {
        return jsonResponse({ success: false, error: 'Key file không hợp lệ.' }, 400);
      }
      // Only ever delete inside the uploads/ prefix, no traversal.
      if (!targetKey.startsWith('uploads/') || targetKey.includes('..')) {
        return jsonResponse(
          { success: false, error: 'Chỉ được xoá file trong thư mục uploads/.' },
          400
        );
      }
    }

    const r2Bucket = env.R2_BUCKET || env.BUCKET;
    if (targetKey && r2Bucket?.delete) {
      await r2Bucket.delete(targetKey);
    }

    return jsonResponse({ success: true, deletedKey: targetKey || null });
  } catch {
    return jsonResponse({ success: false, error: 'Không xoá được file khỏi R2.' }, 500);
  }
}
