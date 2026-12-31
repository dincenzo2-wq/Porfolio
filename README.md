<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.
https://ai.studio/apps/63fe4196-c4c7-434f-8a49-dc90a8f8752d

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Quy trình nâng thẩm mỹ UI/UX

- [Quy trình 6 bước + scorecard](docs/ui-ux-workflow.md)
- [Bộ prompt copy-paste](prompts/ui-ux-improvement.md)
- Script đo tái sử dụng: `scripts/ui-ux-audit.mjs`

```bash
npm run dev
npm run audit:ui -- --url http://localhost:3000/ --name home --out reports/ui-ux/2026-12-29-home --state before
npm run lint
```

Script chụp desktop `1440×1000` + mobile `390×844` và ghi `metrics.json` (font-size, màu chữ, accent, control, overflow) vào thư mục `--out`, không sửa dữ liệu hay giao diện.

## Bảo mật admin (quan trọng — đọc trước khi deploy)

Từ bản vá bảo mật, mọi thao tác ghi (lưu nội dung, upload/xoá file, dọn R2,
video-proxy) đều yêu cầu đăng nhập admin. Trang public không thay đổi.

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
- Chạy `npm run dev` ở local mặc định **không ghi lên production** nữa.
  Chỉ khi thật sự cần mới dùng `ALLOW_PROD_WRITES=true npm run dev`
  (terminal sẽ cảnh báo đỏ, và bạn vẫn phải đăng nhập admin trên production
  để cookie phiên được chuyển tiếp).
