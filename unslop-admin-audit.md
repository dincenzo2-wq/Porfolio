# Audit thẩm mỹ `/admin` — dinco

**Ngày:** 2026-12-29 · **Phương pháp:** Chrome headless 1440×1000 + 390×844, đo computed style trên cả 4 tab trước/sau polish.
**Kết luận sau polish: CONTROL ROOM — 17/18.** Admin đã đồng nhất thang control, surface và typography; còn 1 ghi chú kỹ thuật không ảnh hưởng scroll là ảnh blur `scale-125` trong preview dự án.

---

## 1. Điểm theo 9 lớp

| # | Lớp | Điểm | Bằng chứng |
|---|---|---|---|
| 1 | Spacing | **2** | Sau polish, nút hành động đo được chủ yếu **36px / radius 9px**: Thông tin chung 18, Dự án 97, Stills 69; input/select/textarea có min-height 40px |
| 2 | Color | **2** | Surface được gom về ladder `#000` → `#0F0F10` → `#16171A` → `#1C1D1F`; accent không còn tô các icon header |
| 3 | Icons | **2** | Icon header dùng muted text role; accent còn cho trạng thái, focus và hành động có nghĩa |
| 4 | Copy | **1** | 17–38 node helper/tab; mỗi section có 1 câu mô tả dài dưới tiêu đề |
| 5 | Type | **2** | Không còn `10.5px`; audit sau sửa chỉ còn 11/12/14/16px cho text nhỏ và section heading thống nhất 18px/600 ở CSS |
| 6 | Layout | **2** | Không tràn ngang (1440/1440, 390/390); sidebar 264px, topbar 64px, container đúng tỉ lệ |
| 7 | Details | **2** | Quicknav đã bỏ số lặp; counts là text muted; radius control chính thống nhất 9px. Một số pill trạng thái và media frame giữ radius riêng theo ngữ nghĩa |
| 8 | Visuals | **2** | Không ảnh AI, không filler; preview dùng dữ liệu thật |
| 9 | Motion | **2** | Không vòng lặp vô nghĩa trong admin; chỉ spinner ở trạng thái đang chạy |
| | **Tổng** | **17 / 18** | **Control Room — visual polish đạt; 1 ghi chú kỹ thuật về ảnh blur overflow có chủ đích** |

---

## 2. Các vấn đề đã xử lý và ghi chú còn lại

1. **Đã bỏ số quicknav.** Section vẫn giữ số để định hướng, không còn lặp hai hệ số.
2. **Đã hạ icon header về muted.** Accent không còn phủ đều lên mọi section.
3. **Đã có thang control.** Nút hành động về 36px / radius 9px; field về min-height 40px.
4. **Đã gom surface.** CSS override các sắc đen gần trùng về ladder bốn bậc.
5. **Đã thống nhất type floor.** Không còn 10.5px; section heading dùng 18px/600.
6. **Ghi chú còn lại:** 2 ảnh blur `scale-125` trong card dự án vượt khung card để tạo halo thị giác. `document.scrollWidth` vẫn đúng 1440px, mobile vẫn đúng 390px; không phải overflow layout.

---

## 3. Hướng nâng cấp — "Control Room, một thang"

Không đổi tính năng, không đổi dữ liệu, chỉ siết hệ thống:

- **Một thang control:** mọi nút hành động cao 36px (compact) hoặc 44px (primary), radius **9px**; icon-button 36×36 bo 9px. Bỏ hết nút 16–29px.
- **Một surface ladder 4 bậc:** `#000` → `#0F0F10` (panel) → `#16171A` (khối lồng) → `#1C1D1F` (field). Gộp 10 sắc hiện tại về 4.
- **Accent một nghĩa:** bỏ icon xanh ở header section; accent chỉ còn ở nav active, focus ring, chip đang chọn và nút primary của hành động chính.
- **Số thứ tự dùng một lần:** bỏ dải số ở quicknav, giữ số ở section; hoặc ngược lại — không cả hai.
- **Một cỡ tiêu đề section:** 18px/600 cho mọi tab; nâng 10.5px lên 11px tối thiểu.
- **Giảm helper text:** giữ 1 câu/ section thay vì 1 câu/ field, phần còn lại chuyển vào tooltip `title`.

Kết quả: **Lớp 1, 2, 3, 5, 7 đã từ 1 → 2**, tổng **17/18**. Admin hiện đọc như cùng một sản phẩm với trang chủ thay vì một CMS riêng.

## 4. Bằng chứng sau polish

- `npm run lint` — pass
- `npm run build` — pass (chỉ còn cảnh báo bundle JS lớn hơn 500 kB)
- Desktop: sidebar `264px`, topbar `64px`, `scrollW 1440 = viewport 1440`
- Mobile: `scrollW 390 = viewport 390`, sidebar desktop hidden
- Dự án: 2 overflow node đều là `IMG.absolute ... blur-xl ... scale-125`, được cắt trong preview; không tạo scroll ngang
- Thang nút sau sửa: Dự án `36/9px × 97`, Stills `36/9px × 69`, Thông tin chung `36/9px × 18`
