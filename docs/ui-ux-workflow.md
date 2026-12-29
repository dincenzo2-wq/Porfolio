# Quy trình cải thiện thẩm mỹ UI/UX — Portfolio Trần Quốc Vinh

Quy trình này để mỗi lượt nâng giao diện đi cùng một đường: **chọn 1 bề mặt → đo baseline → audit bằng bằng chứng → chốt hướng → sửa theo pass → đo lại → ghi lại**. Nó dùng khung 9 lớp của `unslop` by [@heydamir](https://x.com/heydamir) (CC BY 4.0), bổ sung checklist UX và các cổng duyệt để tránh sửa lan man.

## 1. Khi nào dùng

- Muốn đánh giá một section, một trang hoặc một tab admin trước khi sửa.
- Muốn sửa thẩm mỹ nhưng không muốn đổi tính năng, dữ liệu hay thứ tự nội dung.
- Muốn so sánh trước–sau bằng số đo thay vì cảm nhận.

Mỗi lượt **chỉ chọn một bề mặt**:

| Bề mặt | Route | Ghi chú |
|---|---|---|
| Hero | `/` | TiltedGridHero, H1, CTA |
| Hồ sơ | `/#ho-so` | Bio, công cụ, kinh nghiệm, kỹ năng |
| Dự án | `/#du-an` | Filter chips, lưới ngang, rail dọc |
| Dịch vụ | `/#dich-vu` | 3 card dịch vụ |
| Quy trình | `/#quy-trinh` | 4 bước + aside |
| Liên hệ & Footer | `/#lien-he` | Form, kênh liên hệ, footer |
| Admin — Thông tin chung | `/admin` tab 1 | |
| Admin — Dự án | `/admin` tab 2 | |
| Admin — Stills & Thiết bị | `/admin` tab 3 | |
| Admin — Thương hiệu | `/admin` tab 4 | |

Bề mặt chọn xong thì ghi rõ route, file render chính và trạng thái cần kiểm.

## 2. Sáu bước

### Bước 0 — Tiền đề

- `npm run dev` chạy ở `http://localhost:3000`.
- Đọc `DESIGN.md` và `PRODUCT.md` trước khi chấm điểm.
- Xác định trạng thái cần kiểm: mặc định, hover, focus bàn phím, đang chọn, modal mở, filter, dữ liệu rỗng, `prefers-reduced-motion: reduce`.
- Không sửa gì ở bước này.

### Bước 1 — Baseline (read-only)

Chạy:

```bash
npm run audit:ui -- --url http://localhost:3000/ --name home-hero --out reports/ui-ux/2026-12-29-home-hero
```

Script chụp viewport desktop `1440×1000` và mobile `390×844`, cuộn để lazy-load ảnh, ghi `metrics.json`:

- danh sách `font-size`, màu chữ, màu nền;
- số node dùng accent xanh (`#0088ff`, `#4da6ff`);
- kích thước + bo góc nút/control;
- heading và cấp bậc;
- `scrollWidth` so với `innerWidth` (desktop + mobile);
- phần tử vượt khung nhìn (loại trừ overlay dev).

Ảnh và metrics lưu ở `<out>/before/`. **Không ghi vào D1, localStorage hay bất kỳ API nội dung nào.**

### Bước 2 — Audit 9 lớp + UX checklist

Chấm mỗi lớp 0–2 điểm, mỗi finding có vị trí, giá trị đo được và mức độ `P0 / P1 / P2`.

| # | Lớp | Câu hỏi kiểm |
|---|---|---|
| 1 | Spacing | Có trên lưới 4px? Cùng loại control cùng cao? Padding panel/card nhất quán? |
| 2 | Color | Có đúng 3 vai trò chữ (primary / secondary / muted)? Accent có hiếm và có nghĩa? Surface ladder có bị các sắc đen gần trùng? |
| 3 | Icons | Một bộ icon, một cỡ, một stroke? Icon lấy màu từ vai trò chữ hay tự có màu accent? |
| 4 | Copy | Headline có cụ thể cho sản phẩm? Có dấu chấm than, Title Case, lỗi mất dấu? Dữ liệu hiển thị đã được biên tập chưa? |
| 5 | Type | Một họ font? Số bậc chữ có ít và rõ? H3 cùng cấp có cùng cỡ? Có cỡ nào < 11px hoặc tracking âm trên chữ nhỏ? |
| 6 | Layout | Có tràn ngang ở 1440 / 390? Hero có chiếm trọn viewport, không có band trống? |
| 7 | Details | Nút dùng chung bán kính? Nested radius cộng đúng (inner = outer − padding)? Counts là text tĩnh hay pill? |
| 8 | Visuals | Ảnh thật hay filler? Ảnh có che chữ, lộ chi tiết thừa? Có cần thêm trang trí không? |
| 9 | Motion | Animation có nghĩa? Có loop vô nghĩa, `transition-all`, bounce, hover scale? Reduced-motion có được tôn trọng? |

**UX checklist bổ sung**

- Thứ bậc thị giác: người xem có thấy được hành động chính trong 5 giây đầu không?
- Affordance: thứ gì bấm được có trông là bấm được không? Nút/hover/focus/active/disabled có phân biệt được không?
- Keyboard: Tab đi đúng thứ tự, focus-visible rõ, modal giữ focus và escape được.
- Touch: vùng bấm ≥ 44px trên mobile.
- Contrast: chữ ≥ 4.5:1; chữ lớn ≥ 3:1; không dựa vào màu đơn thuần để báo trạng thái.
- States: loading / empty / error / đã chọn / đang hover có tồn tại và đọc được không?
- Thiết bị: 390px không vỡ chữ, không cắt nội dung, không tràn ngang.
- Nội dung: tên dự án, ảnh cover, số liệu có bị lỗi thô từ nguồn nhập liệu không?

**Mẫu bảng điểm:**

| # | Lớp | Điểm | Bằng chứng |
|---|---|---|---|
| 2 | Color | 1 | 7 sắc trắng mờ + 2 xám; accent dùng làm màu chữ ở 31 node |
| … | … | … | … |
| | **Tổng** | **/18** | `< 12` heavy slop · `12–16` light slop · `17–18` no slop |

Nếu model không đọc được ảnh: nói rõ giới hạn, kết luận bằng DOM metrics; không được mô tả điều chưa thấy.

### Bước 3 — Chốt hướng thiết kế (Cổng duyệt 1)

Viết đúng 5 dòng, bám `PRODUCT.md` + `DESIGN.md`:

- **Product** — sản phẩm làm gì cho ai, một câu.
- **Character** — 2–3 từ cụ thể, không dùng "clean/modern/premium".
- **World** — vật liệu/không gian tự nhiên của sản phẩm (với web này: phòng chiếu nửa đêm).
- **Moments** — 1–2 nơi được phép giàu màu và chi tiết.
- **Signature** — một chi tiết nhỏ chỉ sản phẩm này có, dùng nhất quán.

Dừng lại, chờ người dùng duyệt hướng trước khi lập kế hoạch sửa.

### Bước 4 — Kế hoạch sửa (Cổng duyệt 2)

Lập bảng theo thứ tự pass của unslop: **Spacing → Color → Icons → Copy → Type → Layout → Details → Visuals → Motion**.

| Ưu tiên | Vị trí | Trước | Sau | File | Cách kiểm |
|---|---|---|---|---|---|
| P0 | Chip active | chữ label rõ | `#0a0a0b` trên `#0088ff` 5.62:1 | `src/index.css` | contrast đo lại |
| … | … | … | … | … | … |

- Việc sửa **dữ liệu/nội dung** (tên dự án, cover) tách riêng, phải duyệt riêng.
- Không đưa tính năng mới, thư viện mới hay đổi bố cục lớn vào một lượt polish nếu chưa có lý do.
- Chỉ rõ điều **không đổi**: tính năng, dữ liệu, thứ tự section, copy ngoài phạm vi.

### Bước 5 — Thực thi theo pass

- Mỗi pass chỉ chạm một lớp trên bề mặt đã chọn.
- CSS public nằm trong `.studio-ui`, admin trong `.dinco-admin`; không viết selector toàn cục đè cả hai hệ.
- Không thêm dependency; không đổi schema API / bảng D1 / khóa localStorage.
- Tôn trọng `prefers-reduced-motion`; không thêm animation vòng lặp vô nghĩa, gradient chữ, glow.
- Chạy `npm run lint` sau mỗi pass.

### Bước 6 — Verify & ghi lại

```bash
npm run audit:ui -- --url http://localhost:3000/ --name home-hero-after --out reports/ui-ux/2026-12-29-home-hero --state after
npm run lint
npm run build
```

- Chụp lại **cùng viewport và trạng thái**, lưu `after/`.
- So sánh bảng trước–sau: số cỡ chữ, số sắc chữ, accent count, button shape, overflow.
- Kiểm hồi quy thủ công theo bề mặt:
  - Hero/Nav: menu mobile, scroll-spy, focus ring, reduced-motion.
  - Dự án: filter chips, "Xem thêm", hover preview video, mở/đóng modal.
  - Liên hệ: nút Sao chép (trạng thái "Đã chép"), Gửi email, form validation.
  - Admin: chuyển tab, lưu dữ liệu, overflow ở 390.
- Cập nhật `DESIGN.md` nếu đổi token/luật; ghi báo cáo vào `reports/ui-ux/<ngày>-<bề-mặt>/`.
- Kết thúc: bảng điểm mới, ảnh/bằng chứng, file đã sửa, việc còn tồn đọng.

## 3. CỔNG DUYỆT

1. **Cổng 1 — Direction:** audit + 5 dòng hướng thiết kế được duyệt.
2. **Cổng 2 — Change plan:** kế hoạch sửa + phạm vi được duyệt; nếu chế độ là `AUDIT` thì dừng luôn, không sửa.

## 4. Những điều cấm

- Không sửa D1/API nội dung trong bước audit.
- Không đổi tính năng/schema/thứ tự section để "cho đẹp".
- Không thêm ảnh AI hay filler, không thay nhận diện bằng trend khác (glass, neon, bento…).
- Không dùng `transition-all`, hover scale lớn, pulse/glow không có nghĩa.
- Không báo cáo đã "nhìn ảnh" khi không xem được ảnh; dùng số đo DOM.
- Không đưa kết luận chỉ dựa vào tài liệu mà không mở lại trang thật. README/DESIGN có thể lỗi thời.

## 5. Công cụ

| Lệnh | Việc |
|---|---|
| `npm run dev` | Chạy app ở `http://localhost:3000` |
| `npm run audit:ui -- --url <url> --name <tên> --out <thư-mục>` | Chụp + đo baseline (desktop 1440, mobile 390) |
| `npm run audit:ui -- --url <url> --out <thư-mục> --state after` | Đo lại sau sửa, lưu `after/` |
| `--no-mobile` | Chỉ chụp desktop khi cần nhanh |
| `--chrome <đường-dẫn>` hoặc env `CHROME_PATH` | Chỉ định Chrome khác mặc định Windows |

Script dùng Chrome DevTools Protocol bằng Node thuần, không thêm dependency. Output:
`<out>/<state>/<name>-desktop-01.png…`, `<name>-mobile-01.png…`, `<out>/metrics.json`.

**Lưu ý:** overlay comment dev (`.pcl-toggle`, emoji 💬/≡) bị loại khỏi thống kê; nó không có trong production.
