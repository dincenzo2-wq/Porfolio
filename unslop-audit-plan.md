# Kế hoạch đánh giá thẩm mỹ thị giác — dinco Portfolio

Áp dụng khung 9 lớp của `/unslop` cho hai bề mặt: **trang chủ công khai** và **`/admin`**.
Tiêu chuẩn đối chiếu: `DESIGN.md` (hệ Midnight Aurora) + `PRODUCT.md`.

---

## 1. Mục tiêu và phạm vi

| Bề mặt | Viewport bắt buộc | Mục đích |
|---|---|---|
| Trang chủ `/` | Desktop 1440×1000 · Mobile 390×844 | Trải nghiệm người xem cuối |
| Quản trị `/admin` | Desktop 1440 (4 tab) · Mobile 390 (drawer) | Mật độ làm việc, tính nhất quán |
| Trạng thái đặc biệt | `prefers-reduced-motion` bật 1 lần | Motion phải tắt đúng |

Giới hạn: tối đa **3 lần render kiểm tra** mỗi lượt đánh giá.

---

## 2. Tiêu chuẩn tham chiếu (điều cần đạt)

- **Product:** Portfolio video giúp agency, thương hiệu, nghệ sĩ chọn đúng người quay dựng.
- **Character:** điện ảnh, điềm tĩnh, chính xác.
- **World:** phòng chiếu đêm — nền đen, footage thật là nguồn sáng.
- **Moments:** dải aurora chỉ ở Hero; archive dự án là điểm nhấn thứ hai.
- **Signature:** số thứ tự reel/index (films · ngang · dọc) dùng nhất quán trong metadata.

Bất kỳ quyết định thẩm mỹ nào mâu thuẫn 5 dòng trên đều tính là điểm trừ, kể cả khi "đẹp".

---

## 3. Bộ tiêu chí 9 lớp

Mỗi lớp chấm theo thang: **2 = đạt** · **1 = lệch nhẹ** · **0 = vi phạm**.

### Lớp 1 — Spacing
- Toàn bộ margin/padding/gap nằm trên lưới 4px (cho phép bước 2px để căn giữa, giá trị lẻ chỉ khi căn chính xác tâm).
- Cùng loại thì cùng kích thước: hàng của một list chung 1 chiều cao, card cùng hàng chung 1 padding.
- Khoảng cách trong nhóm < khoảng cách giữa các nhóm.
- Icon, label, số nằm trên đúng cột của chúng; không có `translate`/margin lệch chỗ.
- Không còn giá trị một-off (`mt-[13px]`, `py-[11px]`…).
- Kiểm tra bằng: đo computed style qua DevTools/CDP, không đo bằng mắt.

### Lớp 2 — Color
- Một neutral ramp tinted về "phòng chiếu đêm": `#000000 → #0F0F10 → #1C1D1F`, tint navy `#030719` / ocean `#001B33`.
- Đúng 3 vai text: `#FFFFFF` / `#B8BABF` / `#888B91`.
- Accent xanh điện `#0088FF` chỉ mang 1 nghĩa chức năng mỗi element (selected, focus, marker). Không loang.
- Aurora gradient chỉ ở Hero (và horizon màn hình loading). Không gradient text, không glow, không đổ bóng màu, không blob màu.
- Border = hairline trắng 6–10% (0.10 mặc định, 0.20 strong, 0.16 control).
- Accent có chữ đặt trên phải đạt tương phản ≥ 4.5:1 (xác nhận bằng bộ đo WCAG, không tự nhận).

### Lớp 3 — Icons
- Không còn emoji trong giao diện.
- Một bộ icon (lucide), một cỡ 16–18px, stroke 1.5, màu theo vai text.
- Icon cùng cột độ rộng trong mọi hàng; khoảng cách icon–label cố định 8–10px.
- Bỏ icon không mang thông tin.

### Lớp 4 — Copy
- Headline nói đúng sản phẩm làm gì, cho ai; không thể đổi tên brand sang chỗ khác mà vẫn khớp.
- Không dấu chấm than, không lời chào kiểu "Chào mừng trở lại 👋".
- Label ngắn; thay đổi phải có mốc so sánh.
- Label/button/caption không kết thúc bằng dấu chấm; đoạn văn nhiều câu giữ dấu chấm.
- Không từ hype (supercharge, seamless, unlock, magic…).
- Số liệu không kiểm chứng được → im lặng hoặc xoá; số liệu thật → trình bày khiêm tốn, cụ thể.
- Dữ liệu mẫu nhìn như dữ liệu thật.

### Lớp 5 — Type
- Inter duy nhất, subset tiếng Việt; tracking âm chỉ cho display lớn (hero/section).
- Cỡ chữ từ thang token (`--type-meta` → `--type-hero`); trọng lượng 400/500, tối đa 600.
- Hierarchy đến từ cỡ + màu, không từ độ đậm.
- Sentence case toàn bộ; không uppercase tracking rộng; không italic nhấn mạnh; không tracking âm trên chữ nhỏ.
- Số dùng `tabular-nums`, một định dạng thống nhất.

### Lớp 6 — Layout
- Giữ nguyên thứ tự section; chỉ cải thiện alignment/tỉ lệ bên trong.
- Hero: aurora full-bleed, H1 ở khoảng trống tĩnh, 1 hành động chính + tối đa 1 phụ.
- Dự án: featured stage + rail poster; không grid card đều nhau kiểu template.
- Admin: shell lấp viewport, sidebar 240–280, nội dung fluid (~1160–1264px), không thu thành cột hẹp giữa trang.
- Mobile: stack theo thứ tự đọc; không chữ nào dưới 11px; preview dày đặc phải đơn giản hoá.

### Lớp 7 — Details
- Bán kính lồng nhau: inner = outer − padding, tối thiểu 4px. Control 8–10, card 12–16, panel 14–24.
- Đếm/meta là text tĩnh (mono/muted), không pill phát sáng.
- Active state = bước bề mặt + hairline, không gradient glow.
- Hover/focus tồn tại và nằm trong palette; focus ring nhìn thấy được.
- Signature (index reel) xuất hiện đúng chỗ của nó và không nơi nào khác.

### Lớp 8 — Visuals
- Không filler: blob, orb, nebula, khối phát sáng, lưới neon.
- Mọi hình ảnh đều là tư liệu thật của sản phẩm (footage, portrait, cover).
- Không sinh ảnh AI cho dashboard/admin; chỉ Hero + moments được giàu màu.
- Ảnh nền hoà vào canvas (không mép cứng lệch màu đen).

### Lớp 9 — Motion
- Không loop vô nghĩa (`animate-pulse` trên thứ không sống), không parallax, không hover-scale card.
- Không `transition-all`; transition có tên (color/background/border/opacity/transform).
- Một đường easing `--ease-app`, vài duration token; chỉ 1 entrance khi load.
- Rail đối tác chạy liên tục (không pause khi hover, không nút dừng); reduced-motion → hàng tĩnh.
- Không animate width/height/top/left/margin.

---

## 4. Thang kết luận tổng

| Tổng điểm (18 tối đa) | Kết luận | Hành động |
|---|---|---|
| 16–18 | **No slop** | Dừng; chỉ đề xuất ≤3 tinh chỉnh nhỏ nếu người dùng đồng ý |
| 10–15 | **Light slop** | Polish mode: chỉ sửa đúng mục audit phát hiện, giữ brand hiện tại |
| 0–9 | **Heavy slop** | Chạy đủ 9 pass theo thứ tự, viết lại direction trước khi sửa |

Câu hỏi cuối bắt buộc (template check): *Nếu thay tên "dinco" bằng thương hiệu khác, màn hình vẫn khớp không?* Nếu khớp → phải đẩy direction mạnh hơn ở copy/visual/signature, chấm lại Lớp 4 và 8.

---

## 5. Quy trình thực hiện

1. **Chụp trạng thái sống** — render trang chủ + `/admin` bằng Chrome headless (desktop, mobile, reduced-motion). Vibecode chỉ được đánh trên render, không đánh trên code.
2. **Audit từng lớp** — đi 9 lớp theo thứ tự, mỗi phát hiện ghi 1 dòng: *lớp · vị trí · bằng chứng (giá trị đo được) · chấm điểm*.
3. **Chấm bảng tổng** — cộng điểm, đối chiếu thang ở mục 4, chạy template check.
4. **Chốt hướng** — nếu cần sửa: viết lại 5 dòng direction trước, xuất danh sách sửa theo thứ tự lớp (spacing trước, motion sau).
5. **Sửa và chấm lại** — tối đa 3 render; mục nào còn trên danh sách audit thì sửa tiếp.
6. **Báo cáo** — direction, vài dòng mỗi pass đã sửa, và bảng điểm cuối.

---

## 6. Mẫu bảng ghi kết quả

| # | Lớp | Vị trí | Bằng chứng đo được | Điểm (0/1/2) | Việc cần sửa |
|---|---|---|---|---|---|
| 1 | Spacing | | | | |
| 2 | Color | | | | |
| 3 | Icons | | | | |
| 4 | Copy | | | | |
| 5 | Type | | | | |
| 6 | Layout | | | | |
| 7 | Details | | | | |
| 8 | Visuals | | | | |
| 9 | Motion | | | | |
| | **Tổng** | | | **/18** | **Kết luận:** |

> Quy tắc bằng chứng: mọi điểm trừ phải kèm giá trị đo được (mã màu, số px, thuộc tính computed) hoặc ảnh chụp — không chấm theo cảm tính.
