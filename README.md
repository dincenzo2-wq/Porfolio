# Vt production — portfolio của Trần Quốc Vinh

Website portfolio quay phim & dựng phim (sự kiện, studio cưới, thương hiệu,
video ngắn 9:16) tại TP.HCM. Live tại https://vtproduction.pages.dev/

## Stack

- **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS 4, một trang duy nhất
  (Hero → Đối tác → Hồ sơ → Dự án → Nguyên tắc làm việc → Dịch vụ → Quy trình → Liên hệ).
- **CMS:** trang `/admin` (lazy-loaded, đăng nhập bằng mật khẩu) sửa nội dung
  lưu ở **Cloudflare D1** (một document JSON `portfolio_content`) và media ở
  **Cloudflare R2** (serve qua `/media/*`).
- **Backend:** Cloudflare Pages Functions trong `functions/` —
  `GET /api/content` (public), ghi nội dung/upload/xoá/dọn R2/video-proxy
  đều yêu cầu phiên đăng nhập admin.
- **Thiết kế:** phong cách Framer — nền sáng ấm off-white, chữ đen mềm, nhiều
  khoảng trắng, Inter cho toàn bộ chữ (serif italic nhấn rất tiết chế), ảnh/video
  thật làm nhân vật chính. Token nằm ở đầu `src/index.css`; trang `/admin` giữ
  giao diện tối riêng.

## Chạy local

```bash
npm ci
npm run dev        # http://localhost:3000
npm test           # unit test (node:test qua tsx)
npm run lint       # tsc --noEmit
npm run build      # build ra dist/
```

Dev server đọc nội dung/media thật từ production nhưng **mặc định không ghi
lên production**: lưu/xoá/upload ở local chỉ ở máy bạn. Chỉ khi thật sự cần
mới bật `ALLOW_PROD_WRITES=true npm run dev` (terminal cảnh báo đỏ; bạn vẫn
phải đăng nhập admin trên production để cookie phiên được chuyển tiếp).
Dọn R2 không chạy được từ dev.

## Deploy (Cloudflare Pages)

- Build command: `npm run build`, output: `dist`.
- Binding cần có (xem `wrangler.toml`): D1 `DB`, R2 `BUCKET`/`R2_BUCKET`.
- `public/_routes.json` giới hạn Functions ở `/api/*` và `/media/*`;
  `public/_headers` chứa security/cache headers.

## Bảo mật admin (quan trọng — đọc trước khi deploy)

Mọi thao tác ghi đều yêu cầu đăng nhập admin. Trang public không thay đổi.

### Đặt secret TRƯỚC khi merge/deploy

Nếu deploy mà chưa đặt secret, admin sẽ bị khoá an toàn (endpoint ghi trả 503)
cho tới khi đặt xong — dữ liệu và trang public không mất, nhưng bạn chưa sửa
được nội dung. Hãy đặt hai secret này trước:

```bash
# Mật khẩu đăng nhập /admin — dùng mật khẩu dài, riêng cho trang này
npx wrangler pages secret put ADMIN_PASSWORD --project-name vtproduction

# Chuỗi ngẫu nhiên dài để ký phiên đăng nhập (không phải mật khẩu)
# Tạo bằng: openssl rand -hex 32
npx wrangler pages secret put ADMIN_SESSION_SECRET --project-name vtproduction
```

Hoặc đặt trong Cloudflare Dashboard → Workers & Pages → `vtproduction` →
Settings → Variables and Secrets (chọn loại **Secret**, môi trường
**Production**), rồi deploy lại.

Lưu ý:

- Không commit mật khẩu/secret vào repo, không ghi vào `.env` rồi push.
- Đổi `ADMIN_SESSION_SECRET` sẽ đăng xuất mọi phiên hiện tại.
- Phiên đăng nhập kéo dài 7 ngày, cookie HttpOnly + Secure + SameSite=Strict.
- Muốn thêm một lớp nữa, bật **Cloudflare Access** cho đường dẫn `/admin`
  (Zero Trust → Access → Applications) — lớp này nằm ngoài code, rất nên bật.

## Nội dung

Nội dung thật nằm trong CMS (D1), sửa qua `/admin`. Dữ liệu trong
`src/data/` chỉ là fallback khi API không phản hồi — dự án/ảnh trong đó được
ghi nhãn “Dự án mẫu”/“Khung hình mẫu”, không phải khách hàng thật.
Ảnh OG dùng `public/og-cover.jpg` (nguồn: `public/og-cover.svg`, render
1200×630).
