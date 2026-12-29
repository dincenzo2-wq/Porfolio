# Prompt AUDIT tiếp theo — bề mặt Dự án

Vì sao chọn Dự án tiếp: sau Hero, đây là phần chứng minh năng lực chính; có nhiều trạng thái nhất (chip lọc, hover preview video, “Xem thêm”, modal, rail dọc mobile) nên dễ lộ lỗi UI/UX nhất. Chạy ở chế độ **AUDIT** — chưa sửa file.

Thứ tự đề xuất: **Hero (xong 18/18) → Dự án → Liên hệ & Footer → Admin — Dự án**.

---

## Copy khối dưới vào session mới

```text
/unslop Chế độ AUDIT — bề mặt Dự án, route http://localhost:3000/#du-an.

Bạn là senior product designer + frontend engineer. Tuân thủ docs/ui-ux-workflow.md và đọc DESIGN.md + PRODUCT.md trước khi chấm. Nếu tài liệu lệch thực tế, thực tế (render) thắng.

PHẠM VI
- Chỉ audit section Dự án (#du-an): header, index metadata, filter chips, subheading “Video ngang”/“Video dọc”, lưới card ngang, rail card dọc, nút “Xem thêm/Thu gọn”, trạng thái hover/focus và modal video.
- Không sửa file nào. Không gọi/ghi API nội dung D1. Không kiểm section khác.
- CSS public scope .studio-ui.

BỐI CẢNH THIẾT KẾ
- Phòng chiếu nửa đêm: nền đen, footage thật là nguồn sáng, Inter, accent xanh #0088ff tiết chế.
- Lưới ngang đều 2 cột (mọi phim cùng khung, không spotlight); 2 hàng đầu = 4 card, “Xem thêm” thêm 4; rail dọc 4 cột.

BƯỚC LÀM
1. Kiểm tra http://localhost:3000; nếu offline thì báo và dừng.
2. Chạy baseline:
   npm run audit:ui -- --url http://localhost:3000/#du-an --name du-an --out reports/ui-ux/2026-12-29-du-an --state before
3. Đo thêm bằng DOM (không sửa code):
   - chip đang chọn: background, màu label, contrast;
   - kích thước/radius card ngang và card dọc; tỉ lệ ảnh;
   - lưới card: số cột, width từng card, caption/badge có thẳng hàng cùng hàng không;
   - click từng chip lọc: đếm số card hiển thị, chip active, empty state nếu có;
   - bấm “Xem thêm”: số card sau khi mở, nhịp hàng có giữ đều không;
   - hover card có video trực tiếp: preview có chạy, không che mặt/không giật;
   - mở/đóng modal video: focus trap, Escape, nút điều hướng trước/sau, tỉ lệ 16:9 và 9:16;
   - mobile 390px: chip scroller có fade báo kéo ngang, không tràn trang, caption dưới ảnh đọc rõ.
4. Chấm 9 lớp (Spacing, Color, Icons, Copy, Type, Layout, Details, Visuals, Motion), mỗi lớp 0–2, kèm số đo computed style.
5. Chấm UX checklist: thứ bậc CTA, affordance chip/card, keyboard focus-visible, touch ≥44px, contrast ≥4.5:1, loading/empty/filter state, reduced-motion (tắt preview video), responsive 390.
6. Liệt kê finding P0/P1/P2 — mỗi finding ghi vị trí (selector/file), giá trị trước, cách kiểm.
7. Viết 5 dòng hướng thiết kế: Product · Character · World · Moments · Signature.
8. Không sửa gì. Trình bày báo cáo và dừng chờ duyệt.

ĐỊNH DẠNG TRẢ LỜI
1. Kết luận ngắn + điểm /18 hiện tại.
2. Bảng 9 lớp: Lớp | Điểm | Bằng chứng đo được.
3. UX findings: P0/P1/P2.
4. Direction 5 dòng.
5. Đề xuất kế hoạch sửa (chưa thực hiện): Ưu tiên | Vị trí | Trước | Sau | File | Cách kiểm.
6. Việc còn tồn + câu hỏi duyệt nếu cần.

BẰNG CHỨNG BẮT BUỘC
- Computed style: font-size, color, background-color, border-radius, height, letter-spacing.
- Đếm node accent xanh (#0088ff / #4da6ff) và chữ trắng alpha.
- Nếu không đọc được ảnh chụp: nói thẳng "không đọc được ảnh", chỉ kết luận bằng DOM metrics.
```

---

## Các prompt nối tiếp (sau khi Dự án xong)

### Nếu duyệt sửa Dự án

```text
/unslop Chế độ IMPLEMENT + VERIFY — bề mặt Dự án, route http://localhost:3000/#du-an.
Tôi đã duyệt báo cáo AUDIT tại reports/ui-ux/2026-12-29-du-an/report.md.
Chỉ sửa các mục sau: {{DANH SÁCH P0/P1 ĐÃ DUYỆT}}.
Giữ nguyên tính năng, dữ liệu, thứ tự section; không sửa D1; CSS scope .studio-ui.
Sau khi sửa: npm run lint, npm run build, chạy audit --state after, kiểm hồi quy filter + Xem thêm + modal + hover preview, cập nhật report.md.
```

### Kế tiếp — Liên hệ & Footer

```text
/unslop Chế độ AUDIT — bề mặt Liên hệ & Footer, route http://localhost:3000/#lien-he.
Làm theo docs/ui-ux-workflow.md; chạy npm run audit:ui -- --url http://localhost:3000/#lien-he --name lien-he --out reports/ui-ux/2026-12-29-lien-he --state before; chấm 9 lớp + UX, kiểm trạng thái Sao chép/Gửi email, form lỗi/empty, keyboard, mobile 390. Không sửa file.
```

### Kế tiếp — Admin: Dự án

```text
/unslop Chế độ AUDIT — bề mặt Admin — Dự án, route http://localhost:3000/admin (tab thứ 2).
Làm theo docs/ui-ux-workflow.md; chụp desktop + mobile; đo thang control 36/44px, radius 9px, surface ladder, mật độ helper text, overflow và trạng thái lưu tab. Không sửa dữ liệu. Không sửa file.
```
