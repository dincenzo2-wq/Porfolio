# Báo cáo đánh giá thẩm mỹ thị giác — dinco Portfolio

**Ngày:** 2026-12-29 · **Phạm vi:** trang chủ `/` + `/admin` · **Khung:** 9 lớp `/unslop`
**Phương pháp:** 1 lượt Chrome headless (desktop 1440×1000, mobile 390×844, reduced-motion) đo computed styles; rà mã nguồn để đối chiếu.
**Trạng thái:** đã áp 5 mục polish và xác minh lại bằng computed style.

---

## 1. Direction (5 dòng)

- **Product:** Portfolio video giúp agency, thương hiệu và nghệ sĩ chọn đúng người quay dựng.
- **Character:** điện ảnh, điềm tĩnh, chính xác.
- **World:** phòng chiếu đêm — nền đen, footage thật là nguồn sáng.
- **Moments:** dải aurora ở Hero và archive dự án là hai vùng giàu màu duy nhất.
- **Signature:** index reel (films · ngang · dọc) dùng nhất quán trong metadata.

---

## 2. Bảng điểm 9 lớp

| # | Lớp | Điểm /2 | Kết luận ngắn |
|---|---|---|---|
| 1 | Spacing | **2** | Lưới 4px gần như tuyệt đối; giá trị lẻ duy nhất là hairline 1px hợp lý |
| 2 | Color | **2** | Đúng neutral ramp + 3 vai text; accent có tương phản đạt; không glow |
| 3 | Icons | **2** | Không emoji; một bộ lucide; kích thước thống nhất |
| 4 | Copy | **2** | Đã chuẩn hoá sentence case cho 3 H2 admin |
| 5 | Type | **2** | Tracking `.type-section` khớp DESIGN.md: `-2.4px @ 48px` = `-0.05em` |
| 6 | Layout | **2** | Không tràn ngang; thứ tự section giữ nguyên; admin shell đúng tỉ lệ |
| 7 | Details | **2** | Badge đếm đã thành text muted phẳng (bg trong suốt, 0 border, 0 radius) |
| 8 | Visuals | **2** | 100% tư liệu thật; không filler/AI blob; ảnh lỗi = 0 |
| 9 | Motion | **2** | Chỉ chuyển động có nghĩa; reduced-motion tắt đúng; rail chạy liên tục |
| | **Tổng** | **18 / 18** | **Kết luận: NO SLOP** |

---

## 3. Bằng chứng theo từng lớp

### Lớp 1 — Spacing · **2/2**
- Quét TSX public: 9 dòng chứa giá trị px tuỳ ý — **0 giá trị lẻ**, 13 giá trị 2px (nudge hợp lệ), 7 giá trị bội 4. Không còn `mt-[13px]`/`py-[11px]`.
- Admin: 5 dòng px tuỳ ý — 5 giá trị chẵn/2px, 1 bội 4, 1 giá trị lẻ duy nhất là `w-[1px]` cho đường phân cách (hợp lý).
- Đo thực: sidebar `264px` (bội 4), topbar `64px`, gap rail desktop `16px` / mobile `12px`, tile desktop `224px` / mobile `164px`.
- Kết luận: không có vi phạm nhìn thấy.

### Lớp 2 — Color · **2/2**
- Body `rgb(0,0,0)`; admin panel `rgb(15,15,16)` = `#0F0F10`; field `rgb(28,29,31)` = `#1C1D1F`; đúng surface ladder.
- Accent selected chip: đo được `background rgb(0,136,255)`, label `rgb(10,10,11)`. Tương phản tính toán **5.62:1** → đạt AA.
- Text ramp trên nền đen: trắng `19.16:1` (trên obsidian), phụ `#B8BABF` `10.81:1`, muted `#888B91` `6.15:1` — cả ba đạt AA.
- Gradient bắt được: nền trang navy `#030719→#000→#020b18`, hero aurora navy, các overlay đen hướng tâm. Không gradient text, không glow màu.
- Box-shadow tìm được toàn là `rgba(255,255,255,0.08) inset` — hairline trắng, không phải bóng màu.
- Ghi chú tài liệu: `DESIGN.md` ghi chip chọn "white label" nhưng bản thật dùng label tối để đạt 5.62:1. Nên cập nhật DESIGN.md theo implementation (implementation đúng hơn về tương phản).

### Lớp 3 — Icons · **2/2**
- Detector emoji bắt 2 ký tự `©` — nằm trong dòng bản quyền footer (`© 2026 …`), không phải icon/emoji trang trí.
- Toàn bộ icon dùng lucide, stroke hiển thị thống nhất, kích thước 16–18px ở chrome.

### Lớp 4 — Copy · **2/2 — đã polish**
- Public đạt: headline cụ thể theo sản phẩm ("Thương hiệu & studio đã hợp tác", "Dự án", "Gửi brief dự án của bạn"), không dấu chấm than, không lời chào, không hype.
- **Đã sửa:** 3 H2 trong admin về sentence case, xác minh từ DOM:
  - "Định danh & hồ sơ năng lực"
  - "Kênh liên hệ & địa bàn hoạt động"
  - "Dòng dẫn & khối chốt footer"

### Lớp 5 — Type · **2/2 — đã polish**
- Font computed duy nhất trên cả public lẫn admin: `Inter` (chỉ 1 family trả về).
- Public: H1 `Inter 600 120px`, ls `-5.4px` (-0.045em) — tracking âm display hợp lệ; các H2 `Inter 600 48px`, ls `-1.44px`, màu trắng.
- Admin: page title `Inter 600 40px`, ls `-1.6px`; H2 panel `Inter 600 18px`, ls `-0.45px`.
- **Đã sửa:** `.type-section` nay `letter-spacing: -0.05em`, `line-height: 1.06` — computed đo `48px / 50.88px / -2.4px` = `-0.0500em`, khớp chính xác DESIGN.md.
- Không tìm thấy `font-extrabold`, `font-black`, italic hoặc tracking rộng trên public.

### Lớp 6 — Layout · **2/2**
- Public desktop: `scrollWidth 1440 = innerWidth`, không tràn ngang; mobile 390/390; H1 hero mobile `301×41`, nằm gọn trong viewport.
- Thứ tự section đo được: `top → Đối tác → hồ sơ → dự án → định hướng → dịch vụ → quy trình → liên hệ`. Đúng kiến trúc sản phẩm.
- Các phần tử bị báo "tràn" trên public đều nằm trong ribbon `TiltedGridHero` có `overflow:hidden` — chuyển động nội bộ, không làm thanh cuộn trang.
- Admin desktop: sidebar `264px` hiển thị, container `1176px`, không tràn ngang; panel count 5 ở tab Thông tin chung.
- Admin mobile: sidebar ẩn (`display:none`), menu button `44×44`, container `390px`; quicknav cuộn ngang trong khung `overflow-x-auto`, trang không tràn.

### Lớp 7 — Details · **2/2 — đã polish**
- Đạt: admin panel `bg #0f0f10`, radius `24px`, border `rgba(255,255,255,0.09)`; input `height 44px`, radius `9px`, bg `#1c1d1f`; nav active `rgba(255,255,255,0.08)` + indicator xanh; page title hierarchy rõ.
- Public partner rail: panel border `0px` theo yêu cầu người dùng, radius 24px obsidian; 30 plate, 0 caption, không nút pause; hover/focus ring vẫn hoạt động.
- **Đã sửa:** badge đếm trong tab Stills & Thiết bị thành text tĩnh muted — đo được `background rgba(0,0,0,0)`, `border 0px`, `border-radius 0px`, `color rgb(136,139,145)`. Chip lọc active giữ `#0088FF` + label `#0A0A0B` (5.62:1).
- Switch trong Branding dùng `cubic-bezier(0.22, 1, 0.36, 1)` = `--ease-app`, thay cho `ease-in-out`.

### Lớp 8 — Visuals · **2/2**
- Ảnh public: 106 phần tử ảnh, **98 loaded / 0 broken** (8 ảnh còn lại lazy chưa vào viewport tại thời điểm đo).
- Không tìm thấy ảnh AI/blob/orb/nebula trang trí. Toàn bộ là cover dự án, portrait, stills thật và logo đối tác thật.
- Gradient chỉ phục vụ nền tối/hero horizon; màu sắc phong phú đến từ footage thật.

### Lớp 9 — Motion · **2/2**
- Animation thực sự chạy trên public: `tgh-o-r0` (ribbon xoay hero) và `partner-rail-scroll` (rail đối tác) — cả hai là media/chuyển động có ý nghĩa, không phải pulse/glow.
- Rail đối tác: `animation-duration 60s`, `running`, 30 plate, không toggle, 0 caption, panel border 0. Không có rule hover pause.
- Không có `transition-all` nào được viết trong mã nguồn (grep toàn `src`). Các spinner `animate-spin` chỉ xuất hiện ở trạng thái đang lưu/đang tải thật; `animate-pulse` chỉ ở skeleton màn hình tải ban đầu.
- `prefers-reduced-motion: reduce`: rail `animationName: none`, hiển thị đúng **5 logo duy nhất** (repeat + clone `display:none`), group `flex-wrap: wrap`.
- Ghi chú: ribbon hero vẫn giữ `animation-name: tgh-o-r0` dưới reduced-motion nhưng bị global CSS ép `animation-duration: 0.01ms; iteration-count: 1`, nên thực tế dừng sau một khung — hiệu ứng tĩnh, chấp nhận được.

---

## 4. Template check

Nếu thay "dinco" bằng một nhiếp ảnh gia khác, layout cinema + aurora + archive + reel index vẫn có thể dùng, nhưng nội dung thật (tên dự án cưới, logo TABLEKING/Lotus/Dove, dịch vụ quay dựng, showreel) gắn chặt với sản phẩm — màn hình không đọc như một template trống. **Đạt**, với ghi chú nên giữ chất liệu footage thật làm trung tâm thay vì thêm chrome.

---

## 5. Các mục polish — đã hoàn tất và xác minh

| # | Việc | Trạng thái | Bằng chứng đo được |
|---|---|---|---|
| 1 | Đồng bộ tracking `.type-section` với DESIGN.md | ✅ Xong | `letter-spacing: -2.4px` @ `48px` = `-0.0500em`; `line-height 50.88px` = `1.06` |
| 2 | Sentence case cho 3 H2 admin | ✅ Xong | DOM trả về "hồ sơ năng lực", "địa bàn hoạt động", "khối chốt footer" |
| 3 | Cập nhật DESIGN.md cho chip active | ✅ Xong | Doc ghi `#0a0a0b label, 5.62:1`; implementation đo `rgb(10,10,11)` trên `rgb(0,136,255)` |
| 4 | Badge đếm thành text muted | ✅ Xong | `bg transparent, border 0px, radius 0px, color rgb(136,139,145)` |
| 5 | Easing switch về `--ease-app` | ✅ Xong | `cubic-bezier(0.22, 1, 0.36, 1)`, duration `0.2s` |

Kiểm tra sau polish: `npm run lint` pass · `npm run build` pass · không tràn ngang (`1440/1440`).

---

*Khung đánh giá dựa trên unslop by @heydamir (CC BY 4.0).*
