# Bộ prompt cải thiện thẩm mỹ UI/UX

Copy khối **Prompt chính**, thay các biến `{{...}}`, dán vào session mới. Chọn đúng `{{MODE}}`:

- `AUDIT` — chỉ chụp, đo, chấm điểm, liệt kê vấn đề. Không sửa file.
- `IMPLEMENT` — chỉ sửa các lỗi đã được duyệt trong kế hoạch; đi theo pass.
- `VERIFY` — đo lại sau sửa, so sánh trước–sau, chạy lint/build, kiểm hồi quy.

> Mặc định luôn là `AUDIT`. Không tự chuyển sang `IMPLEMENT` khi người dùng chưa duyệt hướng thiết kế và kế hoạch sửa.

---

## Prompt chính

```text
Bạn là senior product designer + frontend engineer. Hãy cải thiện thẩm mỹ UI/UX cho portfolio video của Trần Quốc Vinh (thương hiệu Vt production), dùng skill /unslop và tuân thủ docs/ui-ux-workflow.md trong repo.

BIẾN
- MODE: {{MODE}}   (AUDIT | IMPLEMENT | VERIFY)
- SURFACE: {{SURFACE}}   (Hero | Hồ sơ | Dự án | Dịch vụ | Quy trình | Liên hệ & Footer | Admin — Thông tin chung | Admin — Dự án | Admin — Stills & Thiết bị | Admin — Thương hiệu)
- ROUTE: {{ROUTE}}   (ví dụ /#du-an hoặc /admin)
- FILES (nếu biết): {{FILES}}
- MỤC TIÊU CỤ THỂ (nếu có): {{GOAL}}

BỐI CẢNH SẢN PHẨM
- Portfolio video cho khách cưới, thương hiệu và nội dung social.
- Thế giới thiết kế: phòng chiếu nửa đêm — nền đen, footage thật là nguồn sáng, chữ Inter, accent xanh điện #0088ff dùng rất tiết chế.
- Đọc DESIGN.md và PRODUCT.md trước khi chấm. Nếu tài liệu lệch thực tế, thực tế (render) thắng.

PHẠM VI
- Chỉ làm trên SURFACE. Không sửa section/tab khác, không đổi tính năng, schema API, khóa localStorage hay thứ tự nội dung.
- Không sửa dữ liệu D1/API (tên dự án, ảnh cover…) trừ khi người dùng duyệt riêng một việc dữ liệu cụ thể.
- CSS public scope trong .studio-ui, admin trong .dinco-admin; không viết rule toàn cục đè chéo.

CÁCH LÀM THEO MODE
AUDIT (mặc định):
1. Kiểm tra server http://localhost:3000; nếu chưa chạy, báo và dừng.
2. Chạy: npm run audit:ui -- --url <ROUTE đầy đủ> --name <slug> --out reports/ui-ux/<ngày>-<slug> --state before
   Script chụp desktop 1440×1000 + mobile 390×844 và ghi metrics.json; loại trừ overlay dev .pcl-toggle.
3. Điền bảng 9 lớp (Spacing, Color, Icons, Copy, Type, Layout, Details, Visuals, Motion), mỗi lớp 0–2 kèm bằng chứng đo được.
4. Làm checklist UX: thứ bậc CTA, affordance, keyboard/focus-visible, touch ≥44px, contrast ≥4.5:1, loading/empty/error/selected, responsive 390, reduced-motion.
5. Liệt kê finding P0/P1/P2, mỗi finding ghi vị trí + giá trị trước + cách kiểm.
6. Ghi 5 dòng hướng thiết kế: Product · Character · World · Moments · Signature.
7. Không sửa file. Trình bày báo cáo và dừng để người dùng duyệt.

IMPLEMENT (chỉ khi đã được duyệt):
1. Ghi lại phạm vi đã duyệt; không tự thêm việc.
2. Chia thay đổi thành các pass theo thứ tự: Spacing → Color → Icons → Copy → Type → Layout → Details → Visuals → Motion. Mỗi pass một lớp, scope hẹp.
3. Với mỗi pass: đọc file trước khi sửa; sửa tối thiểu; chạy npm run lint sau mỗi pass; nếu vỡ thì sửa ngay.
4. Không thêm dependency, không thêm animation vòng lặp vô nghĩa, gradient chữ, glow, ảnh AI filler; tôn trọng prefers-reduced-motion.
5. Kết thúc: chạy VERIFY theo mục dưới đây.

VERIFY:
1. Chạy: npm run audit:ui -- --url <ROUTE đầy đủ> --out reports/ui-ux/<ngày>-<slug> --state after
2. Chạy npm run lint và npm run build.
3. Lập bảng before/after: số vai trò màu chữ, accent text/bg, số cỡ chữ, radius/height control, scrollWidth vs innerWidth ở 1440 và 390.
4. Kiểm hồi quy thủ công theo bề mặt (nav/scroll-spy, filter + Xem thêm + modal ở Dự án, Sao chép/Gửi email/form ở Liên hệ, lưu tab nếu là admin).
5. Cập nhật DESIGN.md nếu đổi token/luật; cập nhật báo cáo ngày trong reports/ui-ux/<ngày>-<slug>/.

BẰNG CHỨNG BẮT BUỘC
- Trích computed style: font-size, color, background-color, border-radius, height, letter-spacing.
- Đếm node accent xanh (#0088ff / #4da6ff) và node chữ trắng alpha (white/40…/90).
- Contrast chữ thường ≥4.5:1; vùng bấm ≥44px (hoặc ghi rõ ngoại lệ compact 36–40px chỉ cho desktop).
- Nếu bạn không xem được ảnh chụp: nói thẳng "không đọc được ảnh", chỉ kết luận bằng DOM metrics; không mô tả điều chưa thấy.

ĐỊNH DẠNG TRẢ LỜI
1. Kết luận ngắn + điểm /18 hiện tại.
2. Bảng 9 lớp: Lớp | Điểm | Bằng chứng.
3. UX findings: P0/P1/P2.
4. Direction 5 dòng.
5. Kế hoạch sửa (nếu IMPLEMENT/được duyệt): Ưu tiên | Vị trí | Trước | Sau | File | Cách kiểm.
6. Kết quả verify (nếu có): bảng before/after, lint/build, file đã sửa, việc còn tồn.

DỪNG VÀ HỎI KHI
- Hướng thiết kế chưa rõ hoặc cần duyệt.
- Phải sửa dữ liệu thật, ảnh cover, tính năng hay schema.
- Không chạy được server/Chrome, hoặc không đo được bằng chứng.
```

---

## Mẫu nhanh 1 — Audit một bề mặt

```text
/unslop Chế độ AUDIT — bề mặt {{SURFACE}}, route {{ROUTE}}.
Làm theo docs/ui-ux-workflow.md và prompts/ui-ux-improvement.md.
Chạy npm run audit:ui để lưu baseline, chấm điểm 9 lớp + UX checklist, liệt kê lỗi P0/P1/P2, viết 5 dòng hướng thiết kế. Không sửa file.
```

## Mẫu nhanh 2 — Sửa theo hướng đã duyệt

```text
/unslop Chế độ IMPLEMENT — bề mặt {{SURFACE}}, route {{ROUTE}}.
Tôi duyệt hướng thiết kế sau: {{5 DÒNG ĐÃ DUYỆT}}.
Chỉ sửa các mục sau theo thứ tự pass, rồi tự VERIFY:
{{DÁNH SÁCH ƯU TIÊN ĐÃ DUYỆT}}
Không đổi tính năng, dữ liệu hay nội dung ngoài phạm vi.
```

## Mẫu nhanh 3 — Chỉ kiểm chứng sau sửa

```text
/unslop Chế độ VERIFY — bề mặt {{SURFACE}}, route {{ROUTE}}.
Chạy audit after, so sánh số đo before/after, chạy lint + build, kiểm hồi quy các luồng chính. Không sửa thêm nếu chưa có vấn đề P0.
```

---

## Gợi ý bề mặt cho lần chạy đầu

| Bề mặt | Vì sao đáng chạy |
|---|---|
| `Hero` | Ấn tượng đầu tiên; kiểm cân bằng H1, CTA, ảnh nền nghiêng, contrast chữ trên ảnh |
| `Dự án` | Nhiều state: filter, hover preview, card ngang/dọc, modal, Xem thêm |
| `Liên hệ & Footer` | Form, trạng thái Sao chép/Gửi email, mật độ liên kết |
| `Admin — Dự án` | Nhiều control lặp lại và helper text |

Sau khi có báo cáo pilot trong `reports/ui-ux/<ngày>-<bề-mặt>/`, dùng nó làm mẫu cho các lượt sau.
