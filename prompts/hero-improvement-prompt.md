# Prompt cải thiện Hero — dán là chạy

Dùng sau khi đã duyệt báo cáo `reports/ui-ux/2026-12-29-home-hero/report.md`.
Phạm vi đã duyệt: **chỉ sửa P1 màu chữ đoạn mô tả dưới H1**. Không sửa P2, không sửa dữ liệu, không đổi bố cục.

---

## Prompt chính — IMPLEMENT + VERIFY (copy toàn bộ khối dưới)

```text
/unslop Chế độ IMPLEMENT + VERIFY — bề mặt Hero, route http://localhost:3000/.

Tôi đã duyệt báo cáo AUDIT tại reports/ui-ux/2026-12-29-home-hero/report.md.
Phạm vi được duyệt: CHỈ sửa finding P1 — màu chữ đoạn mô tả dưới H1 trong src/components/creative-files/HeroDossier.tsx (khoảng dòng 122).

HƯỚNG THIẾT KẾ ĐÃ DUYỆT
- Product: Portfolio video cho khách cưới, thương hiệu và social — thấy gu hình ảnh trong 5 giây đầu.
- Character: Điện ảnh, điềm tĩnh, chính xác.
- World: Phòng chiếu nửa đêm — nền đen, footage thật là nguồn sáng.
- Moments: Lưới footage nghiêng ở Hero; lưới card phim ở Dự án.
- Signature: Metadata reel/index + dải đối tác trôi như end-credit.

PASS ĐƯỢC PHÉP
1. Đọc src/components/creative-files/HeroDossier.tsx trước khi sửa.
2. Ở thẻ <p> mô tả dưới H1: đổi class font-size gây xung đột text-[var(--type-body)] thành text-base (16px); GIỮ NGUYÊN text-[var(--app-text-2)] để chữ dùng secondary #b8babf.
3. Không sửa bất kỳ class nào khác trong file; không đổi nội dung copy, vị trí, spacing, bố cục, ảnh hay animation.

KHÔNG ĐƯỢC LÀM
- Không sửa TiltedGridHero, số lượng ảnh, P2 hiệu năng hay vấn đề contrast canopy.
- Không sửa dữ liệu D1/API, không đổi schema/localStorage, không thêm dependency.
- Không sửa section/tab khác ngoài Hero.
- Không đổi màu chữ H1, CTA hay nav.

VERIFY (tự chạy sau khi sửa)
1. npm run lint
2. npm run build
3. npm run audit:ui -- --url http://localhost:3000/ --name home-hero --out reports/ui-ux/2026-12-29-home-hero --state after
4. Xác nhận bằng computed style trên đoạn mô tả dưới H1:
   - color = rgb(184, 186, 191)
   - font-size = 16px
   - font-weight = 400
5. Xác nhận không có hồi quy: scrollWidth 1440 = innerWidth 1440; mobile scrollWidth 390 = innerWidth 390; H1 vẫn 120px/600 desktop, 44px mobile; CTA vẫn 145×44px radius 9px.
6. Cập nhật báo cáo reports/ui-ux/2026-12-29-home-hero/report.md: thêm mục "Kết quả verify" với bảng before/after (màu chữ mô tả: rgb(255,255,255) → rgb(184,186,191)), lint/build, file đã sửa. Cập nhật DESIGN.md chỉ nếu token/luật thay đổi (lượt này không đổi token).

ĐỊNH DẠNG TRẢ LỜI
- Tóm tắt 2–3 câu kết quả.
- File đã sửa + đúng thay đổi.
- Bảng before/after các số đo xác nhận.
- Trạng thái lint/build và việc còn tồn (P2 giữ nguyên).

Nếu môi trường không đọc được ảnh: nói rõ, chỉ kết luận bằng DOM/computed style.
```

---

## Prompt tuỳ chọn — chỉ AUDIT lại sau khi sửa

```text
/unslop Chế độ VERIFY — bề mặt Hero, route http://localhost:3000/.
So sánh reports/ui-ux/2026-12-29-home-hero/metrics.json state before vs after.
Xác nhận đoạn mô tả dưới H1 có color rgb(184, 186, 191), 16px; không tràn ngang 1440/390; lint/build pass.
Không sửa thêm gì nếu không có P0.
```

---

## Prompt tuỳ chọn — đánh giá lại P2 (chưa sửa)

```text
/unslop Chế độ AUDIT — bề mặt Hero, route http://localhost:3000/.
Chỉ đánh giá P2: (a) TiltedGridHero dùng 64 thẻ <img> từ 4 nguồn ảnh — đề xuất cách giảm node/tăng đa dạng mà không đổi bố cục; (b) kiểm contrast vùng H1 trên ảnh thật.
Không sửa file. Trả về finding + cách đo LCP/CLS trước–sau.
```
