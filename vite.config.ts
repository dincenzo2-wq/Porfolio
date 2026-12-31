import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import os from 'os';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';

// Live Cloudflare Pages & D1/R2 Remote Proxy Middleware for local development.
//
// SAFETY: by default the dev server only READS production content/media.
// Writes (save content, upload, delete) stay local (in-memory / data URL)
// so running `npm run dev` can never modify the live site by accident.
// To deliberately write to production from dev you must opt in explicitly:
//
//   ALLOW_PROD_WRITES=true npm run dev
//
// ...and you must be logged in: the admin session cookie from your browser
// is forwarded, and production still enforces admin auth. Expect a loud
// warning in the terminal whenever this is on.
function cloudflareDevApiPlugin(): Plugin {
  let inMemoryContent: any = null;
  const CF_REMOTE_ORIGIN = (process.env.VITE_CF_REMOTE_ORIGIN || 'https://vtproduction.pages.dev').replace(/\/$/, '');
  const ALLOW_PROD_WRITES = process.env.ALLOW_PROD_WRITES === 'true';
  if (ALLOW_PROD_WRITES) {
    console.warn(
      '\n\x1b[41m\x1b[37m CẢNH BÁO: ALLOW_PROD_WRITES=true — dev server sẽ GHI THẲNG LÊN PRODUCTION ' +
        `(${CF_REMOTE_ORIGIN}). Lưu/xoá trong admin local sẽ sửa dữ liệu thật. \x1b[0m\n`
    );
  }
  const cookieHeader = (req: any): Record<string, string> =>
    req.headers.cookie ? { Cookie: req.headers.cookie as string } : {};

  return {
    name: 'cloudflare-dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url || '';

        // 0. Stream media from Cloudflare R2 via remote proxy: /media/*
        if (url.startsWith('/media/')) {
          try {
            const remoteMediaUrl = `${CF_REMOTE_ORIGIN}${url}`;
            const fetchHeaders: Record<string, string> = {};
            if (req.headers['range']) {
              fetchHeaders['range'] = req.headers['range'] as string;
            }
            const mediaRes = await fetch(remoteMediaUrl, {
              headers: Object.keys(fetchHeaders).length ? fetchHeaders : undefined,
            });
            res.statusCode = mediaRes.status;
            const copyHeaders = [
              'content-type',
              'content-length',
              'etag',
              'cache-control',
              'accept-ranges',
              'content-range',
            ];
            copyHeaders.forEach((h) => {
              const val = mediaRes.headers.get(h);
              if (val) res.setHeader(h, val);
            });
            if (mediaRes.body) {
              const { Readable } = await import('stream');
              Readable.fromWeb(mediaRes.body as any).pipe(res);
            } else {
              res.end();
            }
            return;
          } catch (err: any) {
            console.warn('[Vite Media Proxy] Failed to proxy media from remote:', err?.message);
            res.statusCode = 404;
            return res.end('Media not found');
          }
        }

        if (!url.startsWith('/api/')) {
          return next();
        }

        // Same-origin dev API: no CORS allowance needed.
        res.setHeader('Access-Control-Expose-Headers', 'Content-Range, Content-Length, Accept-Ranges');

        if (req.method === 'OPTIONS') {
          res.statusCode = 204;
          return res.end();
        }

        // 0b. Admin auth in local dev: there is no Pages Function runtime
        // here, so report a local session. This only affects `npm run dev`
        // on this machine; production auth is enforced by the Functions.
        // With ALLOW_PROD_WRITES the real production session cookie is what
        // authorizes forwarded writes.
        if (url === '/api/auth/session' && req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json');
          return res.end(
            JSON.stringify({ success: true, configured: true, authenticated: true, dev: true })
          );
        }
        if ((url === '/api/auth/login' || url === '/api/auth/logout') && req.method === 'POST') {
          res.setHeader('Content-Type', 'application/json');
          return res.end(JSON.stringify({ success: true, dev: true }));
        }

        // 1. GET /api/content -> Live Cloudflare D1
        if (url === '/api/content' && req.method === 'GET') {
          try {
            const remoteRes = await fetch(`${CF_REMOTE_ORIGIN}/api/content`, {
              headers: { Accept: 'application/json' },
            });
            if (remoteRes.ok) {
              const remoteData = await remoteRes.json();
              if (remoteData && remoteData.success) {
                inMemoryContent = remoteData.data;
                res.setHeader('Content-Type', 'application/json');
                return res.end(
                  JSON.stringify({
                    ...remoteData,
                    source: `${remoteData.source || 'Cloudflare D1'} (Live Remote D1)`,
                  })
                );
              }
            }
            console.warn(`[Vite CF Proxy] Remote /api/content status: ${remoteRes.status}`);
          } catch (err: any) {
            console.warn('[Vite CF Proxy] Live D1 fetch error, using local fallback:', err?.message);
          }

          // Fallback if remote is offline
          res.setHeader('Content-Type', 'application/json');
          return res.end(
            JSON.stringify({
              success: inMemoryContent !== null,
              data: inMemoryContent,
              fallback: inMemoryContent === null,
              source: 'Vite Dev Fallback (Remote D1 unreachable)',
            })
          );
        }

        // 2. POST /api/content -> local memory by default; live D1 only with ALLOW_PROD_WRITES
        if (url === '/api/content' && req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk;
          });
          req.on('end', async () => {
            if (!ALLOW_PROD_WRITES) {
              try {
                inMemoryContent = JSON.parse(body);
              } catch {}
              res.setHeader('Content-Type', 'application/json');
              return res.end(
                JSON.stringify({
                  success: true,
                  message:
                    'Đã lưu ở local dev (không ghi lên production). Bật ALLOW_PROD_WRITES=true nếu thật sự muốn ghi dữ liệu thật.',
                  updated_at: new Date().toISOString(),
                  fallback: true,
                })
              );
            }
            try {
              console.warn('[Vite CF Proxy] ALLOW_PROD_WRITES: forwarding POST /api/content to PRODUCTION');
              const remoteRes = await fetch(`${CF_REMOTE_ORIGIN}/api/content`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Accept: 'application/json',
                  ...cookieHeader(req),
                },
                body: body,
              });

              const result = await remoteRes.json();
              try {
                inMemoryContent = JSON.parse(body);
              } catch {}

              res.statusCode = remoteRes.status;
              res.setHeader('Content-Type', 'application/json');
              return res.end(JSON.stringify(result));
            } catch (err: any) {
              console.warn('[Vite CF Proxy] Live D1 POST error, saving locally:', err?.message);
              try {
                inMemoryContent = JSON.parse(body);
                res.setHeader('Content-Type', 'application/json');
                return res.end(
                  JSON.stringify({
                    success: true,
                    message: 'Đã lưu tạm vào bộ nhớ dev (Remote D1 không phản hồi)',
                    updated_at: new Date().toISOString(),
                    fallback: true,
                  })
                );
              } catch (e: any) {
                res.statusCode = 400;
                return res.end(JSON.stringify({ success: false, error: e?.message }));
              }
            }
          });
          return;
        }

        // 3. POST /api/upload -> local preview by default; live R2 only with ALLOW_PROD_WRITES
        if (url === '/api/upload' && req.method === 'POST') {
          const chunks: Buffer[] = [];
          req.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
          req.on('end', async () => {
            const buffer = Buffer.concat(chunks);
            const contentType = req.headers['content-type'] || 'application/octet-stream';

            // Enforce 15MB upload limit
            const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
            if (buffer.length > MAX_UPLOAD_BYTES) {
              const sizeMB = (buffer.length / (1024 * 1024)).toFixed(2);
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              return res.end(
                JSON.stringify({
                  success: false,
                  error: `Dung lượng file vượt quá giới hạn 15MB (${sizeMB}MB). Vui lòng nén video dưới 15MB.`,
                })
              );
            }

            if (!ALLOW_PROD_WRITES) {
              // Local-only preview: never uploads to production R2 by default.
              let previewUrl = '';
              if (contentType.includes('multipart/form-data')) {
                const str = buffer.toString('binary');
                const match = str.match(/Content-Type: image\/(?:webp|jpeg|png)\r\n\r\n([\s\S]*?)----/);
                if (match && match[1]) {
                  const b64 = Buffer.from(match[1], 'binary').toString('base64');
                  previewUrl = `data:image/webp;base64,${b64}`;
                }
              }
              if (!previewUrl) {
                previewUrl = `data:image/webp;base64,${buffer.toString('base64')}`;
              }
              res.setHeader('Content-Type', 'application/json');
              return res.end(
                JSON.stringify({
                  success: true,
                  url: previewUrl,
                  key: `uploads/dev_${Date.now()}.webp`,
                  source: 'Local dev preview (không ghi lên production)',
                })
              );
            }

            try {
              console.warn('[Vite CF Proxy] ALLOW_PROD_WRITES: forwarding POST /api/upload to PRODUCTION');
              const remoteRes = await fetch(`${CF_REMOTE_ORIGIN}/api/upload`, {
                method: 'POST',
                headers: {
                  'Content-Type': contentType,
                  ...cookieHeader(req),
                },
                body: buffer,
              });

              const result = await remoteRes.json();
              res.statusCode = remoteRes.status;
              res.setHeader('Content-Type', 'application/json');
              return res.end(JSON.stringify(result));
            } catch (err: any) {
              console.warn('[Vite CF Proxy] Remote R2 upload failed, using local fallback:', err?.message);
              let previewUrl = '';
              if (contentType.includes('multipart/form-data')) {
                const str = buffer.toString('binary');
                const match = str.match(/Content-Type: image\/(?:webp|jpeg|png)\r\n\r\n([\s\S]*?)----/);
                if (match && match[1]) {
                  const b64 = Buffer.from(match[1], 'binary').toString('base64');
                  previewUrl = `data:image/webp;base64,${b64}`;
                }
              }
              if (!previewUrl) {
                previewUrl = `data:image/webp;base64,${buffer.toString('base64')}`;
              }

              res.setHeader('Content-Type', 'application/json');
              return res.end(
                JSON.stringify({
                  success: true,
                  url: previewUrl,
                  key: `uploads/dev_${Date.now()}.webp`,
                  source: 'Cloudflare R2 Dev Simulator (Fallback)',
                })
              );
            }
          });
          return;
        }

        // 4. DELETE /api/upload -> no-op locally; live R2 only with ALLOW_PROD_WRITES
        if (url.startsWith('/api/upload') && req.method === 'DELETE') {
          if (!ALLOW_PROD_WRITES) {
            res.setHeader('Content-Type', 'application/json');
            return res.end(
              JSON.stringify({ success: true, message: 'Bỏ qua xoá ở local dev (không chạm production)' })
            );
          }
          try {
            console.warn('[Vite CF Proxy] ALLOW_PROD_WRITES: forwarding DELETE /api/upload to PRODUCTION');
            const remoteRes = await fetch(`${CF_REMOTE_ORIGIN}${url}`, {
              method: 'DELETE',
              headers: { ...cookieHeader(req) },
            });
            const result = await remoteRes.json();
            res.statusCode = remoteRes.status;
            res.setHeader('Content-Type', 'application/json');
            return res.end(JSON.stringify(result));
          } catch (err: any) {
            res.setHeader('Content-Type', 'application/json');
            return res.end(JSON.stringify({ success: true, message: 'Deleted file in dev mode (fallback)' }));
          }
        }

        // 4b. R2 cleanup deletes production files: never run it from dev.
        if (url.startsWith('/api/admin/cleanup-r2')) {
          res.statusCode = 501;
          res.setHeader('Content-Type', 'application/json');
          return res.end(
            JSON.stringify({
              success: false,
              error: 'Dọn R2 chỉ chạy trên production sau khi đăng nhập admin, không chạy từ dev server.',
            })
          );
        }

        // 5. GET /api/admin/video-proxy or /api/video-proxy?url=...
        if ((url.startsWith('/api/admin/video-proxy') || url.startsWith('/api/video-proxy')) && req.method === 'GET') {
          const parsedReqUrl = new URL(url, 'http://localhost:3000');
          const targetUrl = parsedReqUrl.searchParams.get('url');

          if (!targetUrl) {
            res.statusCode = 400;
            return res.end('Missing "url" query parameter');
          }

          try {
            const parsedTarget = new URL(targetUrl, 'http://localhost:3000');
            const devHost = parsedTarget.hostname.toLowerCase();
            if (
              parsedTarget.protocol !== 'https:' ||
              devHost === 'localhost' ||
              devHost.endsWith('.local') ||
              /^\d+\.\d+\.\d+\.\d+$/.test(devHost)
            ) {
              res.statusCode = 400;
              return res.end('Dev proxy only fetches public https URLs');
            }
            const forwardHeaders: Record<string, string> = {
              'User-Agent':
                (req.headers['user-agent'] as string) ||
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            };
            if (req.headers.range) {
              forwardHeaders['Range'] = req.headers.range as string;
            }

            const fetchRes = await fetch(parsedTarget.toString(), {
              headers: forwardHeaders,
              redirect: 'follow',
            });

            res.statusCode = fetchRes.status;
            res.setHeader('Access-Control-Expose-Headers', 'Content-Range, Content-Length, Accept-Ranges');
            res.setHeader('Accept-Ranges', 'bytes');

            const copyHeaders = [
              'content-type',
              'content-length',
              'content-range',
              'last-modified',
              'etag',
            ];
            copyHeaders.forEach((h) => {
              const val = fetchRes.headers.get(h);
              if (val) res.setHeader(h, val);
            });

            if (fetchRes.body) {
              const { Readable } = await import('stream');
              Readable.fromWeb(fetchRes.body as any).pipe(res);
            } else {
              res.end();
            }
          } catch (proxyErr: any) {
            res.statusCode = 502;
            return res.end(`Dev Proxy Error: ${proxyErr?.message}`);
          }
          return;
        }

        next();
      });
    },
  };
}

export default defineConfig(() => {
  return {
    cacheDir: path.join(os.tmpdir(), 'vite-cache-vinh-portfolio'),
    plugins: [react(), tailwindcss(), cloudflareDevApiPlugin()],
    resolve: {
      preserveSymlinks: true,
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(process.cwd(), '.'),
      },
    },
    optimizeDeps: {
      include: ['react', 'react-dom', 'motion/react'],
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Enable polling on Windows subst/network mapped drives to guarantee file change detection
      watch: process.env.DISABLE_HMR === 'true' ? null : { usePolling: true, interval: 300 },
    },
  };
});
