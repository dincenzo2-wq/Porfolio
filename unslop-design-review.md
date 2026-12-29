# Đánh giá thiết kế — Portfolio Trần Quốc Vinh

**Góc nhìn:** designer, dùng khung 9 lớp của `unslop` by @heydamir (CC BY 4.0).
**Phương pháp:** render thật bằng Chrome headless — trang chủ desktop 1440×1000, mobile 390×844; `/admin` đủ 4 tab. Đo computed style, kích thước, mật độ node, contrast; đối chiếu `DESIGN.md`.
**Điểm tổng ban đầu: 13 / 18 — LIGHT SLOP. Sau triển khai: 18 / 18 — NO SLOP.**
Admin: **17 / 18** (đã qua polish, giữ nguyên).

---

## 1. Điểm theo 9 lớp — trang chủ

| # | Lớp | Điểm | Bằng chứng đo được |
|---|---|---|---|
| 1 | Spacing | **2** | Nút chính 44px, nút phụ 44px, nút phụ cấp 36px; padding section theo bậc 64/80/96/112/144px; không có giá trị lẻ bất thường. |
| 2 | Color | **2** *(1 trước sửa)* | Ban đầu: 7 sắc trắng mờ + 2 xám riêng. Đã gom về 3 vai trò và bỏ nền `#0a0a0c` lẫn. |
| 3 | Icons | **2** *(1 trước sửa)* | Ban đầu: accent chữ ở 31 node + 9 nền xanh ở Dịch vụ. Đã đưa số/bullet/check/icon về muted; chỉ còn 1 icon CTA liên hệ. |
| 4 | Copy | **2** *(1 trước sửa)* | Ban đầu: `Am sua cuoi na`, `Bo 6 ly vang…` mất dấu, `Khi Sếp Dặn "Khách Hàng…"`. Đã biên tập lại 4 title trên D1. |
| 5 | Type | **2** *(1 trước sửa)* | Ban đầu: 13 cỡ chữ, H3 "Công cụ hậu kỳ" 48px bằng H2. Đã về 7 bậc, H3 20px/600. |
| 6 | Layout | **2** | Không tràn ngang: desktop 1440/1440, mobile 390/390. Hero đúng 1000px = 1 viewport. Nhịp section: 1000 → 551 → 1729 → 2288 → 481 → 884 → 873 → 615. Tổng trang 8867px desktop / 12090px mobile — dài nhưng có lý do nội dung. |
| 7 | Details | **2** *(1 trước sửa)* | Ban đầu: pill 9999px cho hero/nav CTA, "Sao chép"/"Gửi email" 0px, card Zalo 20px. Đã đồng bộ 9px / 9px / 16px. |
| 8 | Visuals | **2** | Chất liệu thật: footage cưới/social, chân dung, logo đối tác giữ màu thật. Không ảnh AI, không filler. Ghi chú: hero là lưới nghiêng **64 ảnh** (TiltedGridHero) — rất ấn tượng nhưng nặng; cần theo dõi LCP/CLS trên 4G. |
| 9 | Motion | **2** | Chỉ 2 animation thật: `tgh-o-r0` (ribbon hero) và `partner-rail-scroll` (rail đối tác). Cả hai có nghĩa, không loop vô nghĩa; rail đã tôn trọng reduced-motion. |
| | **Tổng** | **18 / 18** | **NO SLOP sau triển khai (ban đầu 13/18)** |

---

## 2. Cái đang thực sự tốt — giữ nguyên

- **Ý tưởng rõ:** phòng chiếu nửa đêm. Nền đen, footage thật là nguồn sáng, xanh điện chỉ để chỉ trạng thái. Người xem hiểu ngay đây là portfolio của người làm hình ảnh, không phải agency template.
- **Kỷ luật chữ lớn:** H1 120px/600, tracking −5.4px; H2 48px/600, tracking −2.4px — đúng công thức display, nhất quán trên cả 7 heading cấp 2.
- **Ẩn dụ sản phẩm:** dải đối tác chạy liên tục như end-credit, không pause/hover, caption ẩn mặc định — đúng chất điện ảnh.
- **Section Dự án:** lưới đều 2 cột 584×420 + rail dọc 282×609, chip active `#0088ff`/chữ tối 5.62:1, badge vai trò thẳng hàng. Sạch.
- **Admin:** đã là Control Room — sidebar 264px, topbar 64px, nút 36px/9px, 4 tab không tràn, mobile 390/390. Không còn gì đáng sửa lớn.

---

## 3. Việc nên làm — theo thứ tự hiệu quả trên đồng tiền

### Ưu tiên 1 — Làm xanh trở lại "quý" (Color + Icons, 2 → 2 mỗi lớp)
Đây là thứ khiến trang trông hơi "nhiều chi tiết trang trí" dù không có lỗi đơn lẻ nào.

- Gom chữ về **3 vai trò**: primary `#ffffff`, secondary `#b8babf`, muted `#888b91`. Thay toàn bộ `text-white/40`, `/65`, `/75`, `/80`, `/85` về một trong ba mã trên.
- Đổi màu accent xanh `#4da6ff`/`#0088ff` đang dùng cho label/đánh số (31 node) về muted `#888b91`. Giữ xanh cho: chip đang chọn, focus ring, 1 hành động chính, 1 con số quan trọng mỗi màn.
- Ở khối Dịch vụ: 9 nền xanh — chỉ giữ 1 điểm nhấn (ví dụ gói giữa), hai gói còn lại về neutral.

### Ưu tiên 2 — Siết thang chữ (Type, 1 → 2)
- Rút từ 13 cỡ về **7 bậc**: `12 · 14 · 16 · 20 · 28 · 48 · 120`. Cụm 13/15/17/18 đều gộp về 14 hoặc 16.
- Sửa H3 "Công cụ hậu kỳ" 48px → **20px/600** (cùng cấp với "Kinh nghiệm", "Kỹ năng" ngay dưới nó). Hiện nó to ngang H2 tên bạn — làm loãng chính cái tên.

### Ưu tiên 3 — Một hệ bán kính (Details, 1 → 2)
- CTA "Xem dự án" từ pill `9999px` → **9px**, đồng bộ với "Trao đổi dự án", "Gửi brief dự án", "Nhận báo giá".
- Nút "Sao chép" / "Gửi email" từ `0px` → **9px**, giữ cao 36px.
- Card Zalo/Telegram từ 20px → **16px** (nested radius với khối cha).
- Giữ chip 8px trong bar 12px — đang đúng công thức 12 − 4 = 8.

### Ưu tiên 4 — Biên tập dữ liệu hiển thị (Copy, 1 → 2)
- Sửa 2 title mất dấu và 1 title Title Case trong `/admin → Dự án`. Đây là 3 phút sửa dữ liệu, không phải sửa code.
- Đổi frame cover card "Vy & Khôi" đang lộ khung tranh đen viền cam trong footage.

### Ưu tiên 5 — (Tuỳ chọn) Hero nhẹ hơn
- 64 ảnh trong lưới nghiêng hero: cân nhắc giảm còn 1–2 lớp xoay vòng bằng CSS thay vì render 64 thẻ `<img>`; đo lại LCP. Không đổi bố cục, chỉ giảm tải.

---

## 4. Hướng thiết kế đề xuất

- **Product:** portfolio video cho khách cưới, thương hiệu và social — người xem cần cảm nhận gu hình ảnh trong 5 giây.
- **Character:** điện ảnh, điềm tĩnh, chính xác như một lịch chiếu phim.
- **World:** phòng chiếu nửa đêm — nền đen, footage phát sáng, mọi thứ quanh nó nằm trong bóng tối.
- **Moments:** (1) lưới footage nghiêng ở hero; (2) lưới card phim ở Dự án. Chỉ hai nơi được phép giàu màu và chi tiết.
- **Signature:** dải đối tác trôi như end-credit + metadata reel/index (duration, thể loại, năm).

**Việc cần làm để đạt 18/18** không phải thêm hiệu ứng — mà là **lấy bớt**: bớt sắc trắng mờ, bớt xanh trang trí, bớt cỡ chữ, bớt bán kính. Sau khi gom, trang sẽ đọc như một hệ thống được biên tập, thay vì nhiều phần đẹp ghép lại.

---

*Khung đánh giá dựa trên unslop by @heydamir (CC BY 4.0).*

---

## 5. Đã triển khai — kết quả đo lại

| Mục | Trước | Sau |
|---|---|---|
| Sắc chữ public | 7 sắc trắng mờ + 2 xám riêng | Đúng 3 vai trò: `#ffffff` ×617, `#b8babf` ×211, `#888b91` ×77 (phần còn lại là chữ đen trên nền trắng/blue) |
| Accent xanh dưới dạng chữ | 31 node | 3 node = 1 icon mũi tên của nút “Gửi brief dự án” ở footer (hành động liên hệ duy nhất) |
| Bullet / số thứ tự trang trí | 9 nền xanh ở Dịch vụ, số xanh ở Quy trình | Chuyển hết về muted `#888b91` |
| Cỡ chữ desktop | 13 cỡ (12…120) | 7 bậc: `12 · 14 · 16 · 20 · 28 · 48 · 120px`; 2 node 15px còn lại chỉ là overlay comment dev (`pcl-toggle`), không có trong production |
| H3 “Công cụ hậu kỳ” | 48px/600 | **20px/600** — cùng cấp “Kinh nghiệm”, “Kỹ năng”, “Học vấn” |
| CTA chính | Hero pill 9999px, nav CTA pill | Tất cả `.btn-primary` **9px** (hero 44px, nav 40px) |
| “Sao chép” / “Gửi email” | radius 0px | **9px**, cao 36px desktop, 44px mobile, hover surface |
| Card liên hệ Zalo/Telegram | 20px | **16px** |
| Nền Dịch vụ / liên hệ | `#0a0a0c` lẫn trong hệ | Dịch vụ `#0f0f10`; tile liên hệ nested `#16171a`, hover `#1c1d1f` |
| Tiêu đề dự án | 4 title lủng dữ liệu | Đã sửa trên D1: “Ăn sữa cuối nà”, “Bộ 6 ly vàng chỉ 599k còn món nào đáng”, “Khi sếp dặn "Khách hàng là miếng cơm manh áo"”, “Trang trí hoa sen trong lễ gia tiên để lâu có bị đen không?” |

**Kiểm tra:** `npm run lint` pass · `npm run build` pass · desktop `scrollW 1440 = 1440` · mobile `390 = 390`.

**Ghi chú:** cover card “Vy & Khôi” chưa đổi — khung tranh viền cam nằm trong frame 15s của footage; cần chọn frame thay thế bằng mắt rồi upload trong `/admin → Dự án`, không phải lỗi UI. Ưu tiên 5 (hero 64 ảnh) chưa đụng để không rủi ro layout/perf.
