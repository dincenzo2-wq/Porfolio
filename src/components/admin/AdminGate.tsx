import { useCallback, useEffect, useRef, useState } from 'react';
import { LockKeyhole } from 'lucide-react';
import { AdminDashboard } from './AdminDashboard';

/**
 * Login gate in front of the admin CMS.
 *
 * - Asks GET /api/auth/session whether a valid admin session cookie exists.
 * - Shows a password form (POST /api/auth/login) when it does not.
 * - While the dashboard is mounted, any 401 from an /api/* call (expired
 *   session mid-edit) sends the user back to the login screen instead of
 *   failing silently. Unsaved edits stay in localStorage via the data layer.
 * - If the server has no ADMIN_PASSWORD / ADMIN_SESSION_SECRET secrets yet,
 *   explains exactly what to configure instead of a generic error.
 */

type GateState = 'checking' | 'login' | 'unconfigured' | 'ready';

interface AdminGateProps {
  onNavigateHome: () => void;
}

export function AdminGate({ onNavigateHome }: AdminGateProps) {
  const [state, setState] = useState<GateState>('checking');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const passwordRef = useRef<HTMLInputElement | null>(null);

  const checkSession = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/session', { headers: { Accept: 'application/json' } });
      const data = (await res.json().catch(() => null)) as
        | { configured?: boolean; authenticated?: boolean }
        | null;
      if (!data) {
        setState('login');
        return;
      }
      if (data.configured === false) {
        setState('unconfigured');
      } else if (data.authenticated) {
        setState('ready');
      } else {
        setState('login');
      }
    } catch {
      setState('login');
    }
  }, []);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  useEffect(() => {
    if (state === 'login') passwordRef.current?.focus();
  }, [state]);

  // Any 401 from a protected API while editing -> back to login.
  useEffect(() => {
    if (state !== 'ready') return;
    const originalFetch = window.fetch.bind(window);
    window.fetch = async (...args: Parameters<typeof fetch>) => {
      const response = await originalFetch(...args);
      try {
        const input = args[0];
        const url =
          typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        if (
          response.status === 401 &&
          url.includes('/api/') &&
          !url.includes('/api/auth/')
        ) {
          setError('Phiên đăng nhập đã hết hạn. Đăng nhập lại để tiếp tục — nội dung đang sửa vẫn được giữ trên trình duyệt này.');
          setState('login');
        }
      } catch {
        // Never let the watcher break the actual request.
      }
      return response;
    };
    return () => {
      window.fetch = originalFetch;
    };
  }, [state]);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting || !password) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => null)) as
        | { success?: boolean; error?: string }
        | null;
      if (res.ok && data?.success) {
        setPassword('');
        setState('ready');
      } else if (res.status === 503) {
        setState('unconfigured');
      } else {
        setError(data?.error || 'Mật khẩu không đúng.');
        passwordRef.current?.select();
      }
    } catch {
      setError('Không kết nối được tới máy chủ. Kiểm tra mạng rồi thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Cookie clearing is best-effort; still return to the login screen.
    }
    setError(null);
    setState('login');
  }, []);

  if (state === 'ready') {
    return <AdminDashboard onNavigateHome={onNavigateHome} onLogout={handleLogout} />;
  }

  return (
    <div className="studio-ui flex min-h-screen items-center justify-center bg-[var(--app-bg)] px-5 py-10 font-sans text-[var(--app-text)]">
      <main className="w-full max-w-[400px]">
        <div className="rounded-[16px] border border-white/10 bg-[#0f0f10] p-6 sm:p-8">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/12 bg-[#1c1d1f]">
            <LockKeyhole className="h-5 w-5 text-white" aria-hidden="true" />
          </span>
          <h1 className="type-title mt-4 text-white">Đăng nhập quản trị</h1>

          {state === 'checking' && (
            <p className="type-small mt-2 text-[var(--app-text-2)]" aria-live="polite">
              Đang kiểm tra phiên đăng nhập…
            </p>
          )}

          {state === 'unconfigured' && (
            <div className="type-small mt-3 space-y-3 leading-relaxed text-[var(--app-text-2)]">
              <p>
                Admin đang bị khoá an toàn vì máy chủ chưa có secret đăng nhập. Trang public
                vẫn hoạt động bình thường.
              </p>
              <p>
                Hãy đặt hai secret <code className="text-white">ADMIN_PASSWORD</code> và{' '}
                <code className="text-white">ADMIN_SESSION_SECRET</code> trên Cloudflare Pages
                (xem mục “Bảo mật admin” trong README của repo), deploy lại, rồi tải lại trang này.
              </p>
            </div>
          )}

          {state === 'login' && (
            <form onSubmit={handleLogin} className="mt-4 space-y-4">
              <div>
                <label htmlFor="admin-password" className="type-small font-medium text-white">
                  Mật khẩu admin
                </label>
                <input
                  ref={passwordRef}
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="mt-2 min-h-11 w-full rounded-[10px] border border-white/12 bg-[#1c1d1f] px-3.5 text-base text-white outline-none focus:border-white/40"
                  placeholder="Nhập mật khẩu"
                />
              </div>
              {error && (
                <p role="alert" className="type-small leading-relaxed text-[#ff9d9d]">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting || !password}
                className="type-small inline-flex min-h-11 w-full items-center justify-center rounded-full bg-white px-5 font-semibold text-black transition-opacity disabled:opacity-50"
              >
                {submitting ? 'Đang đăng nhập…' : 'Đăng nhập'}
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={onNavigateHome}
            className="type-small mt-6 inline-flex min-h-11 items-center font-medium text-[var(--app-text-2)] underline-offset-4 hover:text-white hover:underline"
          >
            Về trang chủ
          </button>
        </div>
      </main>
    </div>
  );
}
