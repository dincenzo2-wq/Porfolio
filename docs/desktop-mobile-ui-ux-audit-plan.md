# Kiểm tra thứ tự & UI/UX Desktop + Mobile — Kế hoạch tiếp theo

Ngày đo: 2026-12-30 · Bản chạy thật: `http://127.0.0.1:3000/` (Portfolio Vite, commit `6d99671`) · Desktop **1440×900 DPR1**; Mobile **390×844 DPR2** (thêm 360×800, 320×568, 430×932). Không sửa code trong lượt này.

> **Cập nhật triển khai 2026-12-30:** đã hoàn thành **H1 (P0-1, P0-2, P0-3)** và các mục chọn lọc của **H3** (sticky CTA, filter 2 hàng tại 320px). **Đính chính thứ tự (theo chủ sở hữu):** thứ tự gốc đúng của web là **Hero → Đối tác & thương hiệu → Hồ sơ → Dự án → Quote → Dịch vụ → Quy trình → Liên hệ → Footer** — dải Đối tác nằm ngay dưới Hero, không phải sau Dự án. Đã khôi phục đúng thứ tự này trên cả desktop lẫn mobile. Các phân tích/đề xuất "đưa Đối tác xuống sau Dự án" ở mục 1–6 là phương án cũ đã bị thay thế; trạng thái cuối cùng nằm ở mục 7. Ngoài ra, nút **“Tạm dừng / Tiếp tục”** trên dải đối tác (do đợt mobile thêm) cũng đã được gỡ bỏ theo xác nhận của chủ sở hữu để trả lại đúng thiết kế ban đầu; chỉ giữ cơ chế tự pause khi offscreen/tab ẩn/reduced-motion.

---

## 1. Kết luận nhanh

- **Không có lỗi kỹ thuật về thứ tự**: thứ tự DOM khớp thứ tự hiển thị ở cả hai bản; tất cả anchor nội bộ đều có đích; nav/footer dùng chung một thứ tự link và scroll-spy/active state hoạt động đúng.
- **Nhưng Desktop và Mobile đang kể hai câu chuyện khác nhau**: dải *Đối tác & thương hiệu* đứng **thứ 2 trên desktop** (ngay sau hero) nhưng đứng **thứ 4 trên mobile** (sau Hồ sơ + Dự án). Đây là chủ ý từ kế hoạch mobile trước, không phải bug — song nếu muốn hai bản nhất quán thì cần đồng bộ. Đề xuất: **áp dụng thứ tự của mobile cho cả desktop**.
- **Có 1 lỗi hồi quy mobile + 1 lỗi accessibility mobile cần hotfix ngay** (chi tiết P0 bên dưới): nút Mute trong trình phát video bị nhỏ còn 32×32px; các nút icon của Plyr bị mất accessible name trên mobile do tooltip bị ẩn `display:none`.
- Phần lớn tiêu chí mobile trước đó vẫn giữ: 0 tràn ngang, 0 contrast fail, 0 ảnh hỏng, 0 text <12px, 0 target <44px ngoài modal (mute là exception khi mở modal), menu modal đúng, sticky bar/form/modal ổn.

---

## 2. Thứ tự thực tế đo được

### Desktop 1440×900 — tổng trang 8.764px
| # | Section | Top | Cao | Ghi chú |
|---|---|---|---:|---|
| 1 | Hero (`#top`) | 0 | 900 | H1 "Trần Quốc Vinh", ribbon |
| 2 | **Đối tác & thương hiệu** | 900 | 604 | Có nút Tạm dừng |
| 3 | Hồ sơ (`#ho-so`) | 1.504 | 1.704 | Bố cục 2 cột đầy đủ |
| 4 | Dự án (`#du-an`) | 3.208 | 2.288 | 13 ngang + 6 dọc |
| 5 | Định hướng / trích dẫn (`#dinh-huong`) | 5.496 | 450 | Aurora band |
| 6 | Dịch vụ (`#dich-vu`) | 5.946 | 884 | 3 thẻ |
| 7 | Quy trình (`#quy-trinh`) | 6.830 | 873 | 4 bước |
| 8 | Liên hệ (`#lien-he`) | 7.702 | 615 | CTA + 3 kênh |
| 9 | Footer | 8.317 | 447 | |

### Mobile 390×844 — tổng trang 11.387px
| # | Section | Top | Cao | Ghi chú |
|---|---|---|---:|---|
| 1 | Hero (`#top`) | 0 | 793 | 94svh, axis 66% |
| 2 | Hồ sơ (`#ho-so`) | 793 | 2.142 | Accordion |
| 3 | Dự án (`#du-an`) | 2.935 | 2.629 | Filter 2 hàng |
| 4 | **Đối tác & thương hiệu** | 5.564 | 513 | Sau Dự án |
| 5 | Định hướng / trích dẫn | 6.077 | 363 | |
| 6 | Dịch vụ | 6.440 | 1.740 | 3 thẻ dọc |
| 7 | Quy trình | 8.180 | 1.259 | |
| 8 | Liên hệ | 9.439 | 1.033 | + sticky CTA |
| 9 | Footer | 10.472 | 916 | |

360px, 320px và 430px đều cho **cùng thứ tự mobile**; không có tràn ngang (`scrollWidth == clientWidth`).

### Điều hướng & tài liệu
- Nav và footer (đều đúng một thứ tự): `Hồ sơ → Dự án → Dịch vụ → Quy trình → Liên hệ`. Tương quan thứ tự giữa các anchor này đúng ở cả hai bản.
- Desktop nav click: section target top 104px, nav pill bottom 78px, heading top ≥200px → không bị che; active pill đổi đúng cho cả 5 mục.
- Mobile mở menu → bấm "Dự án": header bottom 68px, section top 88px, heading top 152px → đúng; không tràn.
- **Lệch tài liệu**: `DESIGN.md` vẫn ghi thứ tự cũ (Hero → Logo Strip → Hồ sơ → Dự án → Quote…) và hero `100svh`, trong khi mobile hiện là Hero → Hồ sơ → Dự án → Đối tác…, hero `94svh`/axis `66%`. `docs/mobile-ui-ux-plan.md` mới ghi khác biệt này ở phần trạng thái.

### Cần chốt
> **Phương án đề xuất:** đồng bộ cả hai về **Hero → Hồ sơ → Dự án → Đối tác → Trích dẫn → Dịch vụ → Quy trình → Liên hệ → Footer** (thứ tự mobile hiện tại).
> Lý do: khách thấy người thật + tác phẩm thật trước, logo đối tác trở thành bằng chứng xã hội ngay sau Dự án; đồng thời chỉ có một luồng đọc, một bộ tài liệu, dễ bảo trì. Nếu giữ khác biệt: cập nhật DESIGN.md thành 2 order theo breakpoint.

---

## 3. Các phát hiện UI/UX

### Đã kiểm tra và ĐẠT (không cần sửa)
| Hạng mục | Desktop | Mobile |
|---|---|---|
| Console/JS errors | 0 | 0 (chỉ có `net::ERR_ABORTED` của request media khi đóng modal — bình thường) |
| Tràn ngang | 0 | 0 ở 320/360/390/430 |
| Ảnh hỏng / alt | 0 hỏng, 105 ảnh, 9 lazy | 0 hỏng, 89 ảnh, 9 lazy |
| Anchor nội bộ hỏng | 0 | 0 |
| Duplicate id / control thiếu tên | 0 / 0 | 0 / 0 |
| Contrast text tự động | 0 fail | 0 fail |
| Chữ < 12px | 0 | 0 |
| Touch target < 44px (trang tĩnh) | 24 control 32–40px (pointer desktop; không có target <24px) | **0** |
| Modal liên hệ | Fit 576×640 trong 900px; focus vào tên | Fit 358×790 trong 844px; sticky bar ẩn khi mở; ẩn gần footer |
| Video modal | Fit, Plyr 32px như cũ + PIP + gear | Fit; Play/Settings/Fullscreen 44px, overlay 60px; menu tốc độ 3 hàng 44px hiển thị trọn |
| Filter dự án | Hoạt động: Tất cả 8 thẻ → Social 4 thẻ | 5 chip thấy trọn; 390/360/430: 2 hàng; 320: 3 hàng |
| Menu mobile | — | Dialog, khóa cuộn, focus trap + Escape đúng |
| Sticky CTA | Không có (đúng thiết kế) | 115×44px, hiện sau hero, ẩn khi mở form/footer, chừa safe-area |
| Reduced motion | — | Marquee dừng (`animation: none`), nút pause ẩn |

### P0 — Hotfix ngay (hồi quy nhỏ, rõ nguyên nhân, ~0.5 ngày)

**P0-1. Nút Mute trong video mobile chỉ 32×32px (các nút khác 44px)**
- Bằng chứng đo trong VideoModal 390×844: `play 44×44`, `mute 32×32`, `settings 44×44`, `fullscreen 44×44`, overlay play 60×60.
- Nguyên nhân: trong `src/index.css` block `@media (max-width:639px)` selector 44px chỉ áp cho `.plyr__controls > .plyr__control` và `.plyr__controls > .plyr__menu > .plyr__control`. DOM thực tế của Plyr bọc nút mute trong `<div class="plyr__controls__item plyr__volume"><button class="plyr__control" data-plyr="mute">…`, nên không khớp selector.
- Hướng sửa: thêm `.plyr--video .plyr__controls > .plyr__volume > .plyr__control` vào rule `width/height/min-width/min-height: 44px` (hoặc gộp selector bao quát cả nút trong `.plyr__volume`). Không mở rộng lại cho menu items kẻo tái hiện lỗi menu 44px bị vỡ như lần trước.
- Chấp nhận: mọi nút thanh điều khiển Plyr khi mở modal mobile đều ≥44×44px; mute vẫn toggle tiếng đúng; menu tốc độ vẫn trọn 3 hàng.

**P0-2. Nút icon Plyr trên mobile mất accessible name**
- Bằng chứng: nút `[data-plyr="mute"]` có `outerHTML` chỉ gồm `<svg aria-hidden>` + `<span class="plyr__tooltip">Tắt tiếng</span>` — **không có `aria-label`/`title`**. Settings/Fullscreen cũng không có `aria-label`. CSS mobile của site đang ẩn `.plyr__tooltip { display:none !important }`, nên phần text duy nhất cung cấp tên truy cập bị loại khỏi accessibility tree → trình đọc màn hình có thể đọc "button" trơ trọi.
- Hướng sửa: sau khi tạo Plyr, gán `aria-label` tiếng Việt trực tiếp cho các nút trong thanh điều khiển (`mute`: Tắt/Bật tiếng, `settings`: Tùy chọn phát, `fullscreen`: Toàn màn hình/Thoát toàn màn hình, `play`: Phát/Tạm dừng…) — hoặc giữ tooltip bằng kỹ thuật visually-hidden thay vì `display:none`. Kiểm lại bằng Chrome Accessibility tree/AX name.
- Chấp nhận: mọi button Plyr có accessible name tiếng Việt; tooltip không còn hiện trên mobile.

**P0-3. Accordion Hồ sơ trên mobile làm mất cấp heading**
- Bằng chứng: cây heading mobile chỉ có H1 "Trần Quốc Vinh", H2 "Trần Quốc Vinh", H3 "Công cụ hậu kỳ"… rồi nhảy tới H2 "Dự án". Ba tiêu đề "Kinh nghiệm", "Kỹ năng", "Học vấn & thiết bị" đang là `<span>` trong `<button>`, không phải heading. Desktop vẫn có đủ H3.
- Hướng sửa đúng chuẩn ARIA disclosure: bọc nút trong heading — `<h3 class="type-subtitle"><button type="button" aria-expanded aria-controls>…</button></h3>` (hoặc gán `role="heading" aria-level="3"` cho wrapper tiêu đề), giữ vùng chạm toàn hàng ≥68px và hành vi mở/đóng hiện tại.
- Chấp nhận: mobile có heading H3 cho 3 mục accordion, thứ tự H1 → H2 → H3 hợp lý; bàn phím/trình đọc màn hình mở đóng bình thường.

### P1 — Đồng bộ thứ tự & tài liệu (~0.5 ngày, sau khi bạn chốt)
- **P1-1. Chuẩn hoá thứ tự hai bản.** Nếu chọn đề xuất: trong `src/App.tsx` bỏ nhánh điều kiện `{!isCompactLayout && partnerLogosBand}` / `{isCompactLayout && partnerLogosBand}`, luôn render `PartnerLogosBand` sau `ProjectArchiveSection`. Cập nhật `DESIGN.md` (thứ tự public + hero 94svh/axis 66% mobile, 100svh/68% desktop); rà README/PRODUCT nếu có nhắc thứ tự.
- **P1-2. Kiểm tra lại desktop sau khi đổi thứ tự**: chụp hero → hồ sơ → dự án → partners → quote → services… tại 1440, 1280, 1024; chắc chắn chuyển cảnh giữa Dự án (nền đen) → Đối tác (nền đen + card obsidian) → Trích dẫn (aurora band) vẫn có nhịp thở; nav anchors/active state vẫn đúng.
- Nếu muốn giữ hai thứ tự khác nhau: chỉ cần cập nhật DESIGN.md ghi rõ desktop vs mobile order và thêm test snapshot khóa thứ tự.

### P2 — Cải thiện UX (tuỳ chọn, ước lượng 1–2 ngày)
- **P2-1. Sticky CTA đang che nội dung cuối viewport**: ảnh chụp cho thấy nó nằm trên dòng caption quote, tiêu đề thẻ dự án kế tiếp, thẻ Telegram… tại nhiều vị trí cuộn. Không phải lỗi kỹ thuật nhưng nên giảm cảm giác bị che:
  - Ẩn sticky bar khi vào vùng `#lien-he` (người dùng đã ở khu vực liên hệ, có CTA lớn ngay đó rồi) tương tự cách đang ẩn gần footer; hoặc
  - Auto-hide khi cuộn xuống, hiện lại khi cuộn lên; và/hoặc thêm buffer padding-bottom cho vùng nội dung cuối mỗi section.
  - Đo bằng tỷ lệ click CTA / độ sâu cuộn trước & sau; giữ nếu tăng chuyển đổi và không cản đọc.
- **P2-2. Filter chips tại 320px xuống 3 hàng** (360–430px chỉ 2 hàng). Đây là hiện tượng responsive hợp lệ, tất cả chip vẫn thấy trọn; nếu muốn đồng nhất 2 hàng ở 320 có thể cho phép nhãn rút gọn "Event Recap" → "Event" tại `max-width:359px` (giữ `aria-label` đầy đủ "Event Recap (2)") hoặc giảm gap/padding thêm 2px. Ưu tiên thấp.
- **P2-3. Trang vẫn còn dài trên mobile**: 11.387px ≈ 13,5 màn hình; Dự án 2.629px, Hồ sơ 2.142px, Dịch vụ 1.740px. Có thể giảm nhẹ:
  - Mobile: số thẻ "Video ngang" mặc định 4 → 2–3 trước khi "Xem thêm"; hoặc
  - Dịch vụ: thu gọn danh sách deliverables dài bằng "Xem chi tiết" trên mobile;
  - Không giảm nội dung/SEO, chỉ progressive disclosure; theo dõi thời gian cuộn/click trước khi đổi.
- **P2-4. Nút Plyr desktop 32px**: đạt WCAG tối thiểu 24px nhưng nếu có người dùng tablet/laptop cảm ứng, cân nhắc nâng lên 36–40px trên desktop hoặc dùng chung mức 44px khi `(pointer:coarse)`. Không bắt buộc.
- **P2-5. Kiểm thử thật trên iPhone/Android** cho các phần đã làm bằng mô phỏng: safe-area tai thỏ/home indicator (đã mô phỏng biến nhưng chưa trên máy thật), khóa cuộn body khi menu mở trên iOS Safari (overflow hidden có thể còn cho phép rubber-band; nếu còn, dùng kỹ thuật position:fixed + lưu scrollY), thao tác chọn tốc độ Plyr bằng ngón tay.

### P3 — Hiệu năng & độ hoàn thiện còn nợ từ sprint trước (1–2 ngày)
- **P3-1. Ảnh hero CMS vẫn full-size**: R2 `/media/uploads/` chưa có biến thể responsive/AVIF; preload đã hoãn nhưng các tile CSS vẫn tải toàn bộ 7 ảnh CMS (~739KB ban đầu). Cần bật Cloudflare Image Transform hoặc sinh biến thể khi upload (480w/720w), rồi `srcset`/`sizes`; đặt ngân sách mobile ban đầu ≤ ~350KB ảnh.
- **P3-2. Đo Lighthouse mobile thật** (Slow 4G + CPU 4×): mục tiêu LCP < 2,5s, CLS < 0,1, INP < 200ms; hiện mới có bằng chứng kích thước bundle: JS public ~630KB thô / ~197KB gzip, CSS ~154KB thô / ~26KB gzip, ảnh bundle WebP ~1MB.
- **P3-3. Ghi chú môi trường**: trên máy này cổng 3000 đang có 2 server — Portfolio Vite lắng nghe IPv4 `127.0.0.1:3000`, còn Next.js của project Z-Station lắng nghe IPv6 `localhost:3000`. Khi audit dùng `http://127.0.0.1:3000/`; không kill tiến trình Z-Station. Nên chạy Portfolio trên cổng riêng (ví dụ 3100) hoặc tắt server còn lại khi demo để tránh nhầm `localhost:3000`.

---

## 4. Lộ trình thực hiện đề xuất

| Đợt | Nội dung | Thời lượng | Điều kiện hoàn thành |
|---|---|---|---|
| **Hotfix H1** | P0-1 Mute 44px + P0-2 aria-label Plyr + P0-3 heading accordion | ~0,5 ngày | Modal mobile: tất cả nút ≥44px; AX tree có tên tiếng Việt cho Mute/Settings/Fullscreen; 3 tiêu đề accordion là heading; test lại 390/320 + desktop modal không đổi |
| **H2 — Đồng bộ kể chuyện** | P1-1 chuyển Partner strip xuống sau Dự án trên desktop + cập nhật DESIGN.md | ~0,5 ngày | Hai bản cùng thứ tự; ảnh desktop 1440/1280/1024 ổn; nav/footer anchors và active state vẫn đúng; docs khớp |
| **H3 — UX polish** | P2-1 sticky bar (ẩn ở khu liên hệ + auto-hide nếu phù hợp), P2-2 chip 320 (nếu muốn), P2-4 Plyr desktop nếu cần | ~0,5–1 ngày | Sticky bar không che controls/dòng chữ quan trọng ở các điểm dừng cuộn; test 320/360/390/430; đo tác động CTA nếu có |
| **H4 — Nội dung & hiệu năng** | P2-3 giảm chiều dài trang (thử nghiệm có đo lường) + P3-1 ảnh responsive CMS + P3-2 Lighthouse | ~1–2 ngày | Có biến thể ảnh ≤350KB ban đầu; LCP/CLS/INP đạt ngưỡng; chiều dài/scroll depth cải thiện mà không mất nội dung |
| **QA máy thật** | P2-5 iPhone/Android: notch, safe-area, scroll lock, Plyr touch | Song song trước khi release | Không còn lỗi hiển thị/cuộc gọi nào trên thiết bị thật; ghi chú thiết bị/OS đã thử |

**Thứ tự ưu tiên nếu chỉ làm một việc**: Hotfix H1 (đặc biệt P0-1 và P0-2 vì đang là lỗi hồi quy/accessibility của bản mobile vừa release) → H2 đồng bộ thứ tự → H3/H4 tuỳ nguồn lực.

---

## 5. Checklist nghiệm thu

- [ ] **Thứ tự**: desktop và mobile cùng danh sách section đã chốt; DOM order == visual order; nav/footer anchor order khớp; không anchor hỏng; active nav đúng khi cuộn/click; heading không bị header che (target top ≥ nav bottom + margin).
- [ ] **Video mobile**: tất cả control trong `.plyr__controls` (Play, Mute, Settings ⋯, Fullscreen) ≥44×44px; overlay Play 60px; thanh seek cao 44px; menu tốc độ 3 hàng 44px thấy trọn; accessible name tiếng Việt cho từng nút; đóng modal không lỗi.
- [ ] **Accordion mobile**: 3 heading H3 hiện diện trong cây heading; `aria-expanded`/`aria-controls` đúng; Kinh nghiệm mở mặc định; desktop vẫn hiện đủ 4 tiêu đề không accordion.
- [ ] **Sticky CTA**: hiện sau hero; ẩn khi mở contact modal, khi vào `#lien-he`/gần footer; không che nút bấm nào tại các vị trí scroll phổ biến; ≥44px; không tràn ở 320px.
- [ ] **Không hồi quy**: desktop/mobile giữ 0 lỗi console, 0 tràn ngang, 0 contrast fail, 0 ảnh hỏng, 0 text <12px; chip 5/5 thấy trọn ở 320–430; `tsc --noEmit`, 59/59 unit tests, `vite build` đều pass.
- [ ] **Tài liệu**: `DESIGN.md` mô tả đúng thứ tự + hero responsive; kế hoạch mobile cũ ghi chú liên kết tới quyết định đồng bộ này.

---

## 6. Cần bạn chốt

> **Đã chốt (chủ sở hữu):** giữ nguyên thứ tự gốc — **PartnerLogosBand ngay dưới Hero** trên cả desktop lẫn mobile. Các câu hỏi đề xuất đồng bộ/thay đổi thứ tự bên dưới chỉ còn giá trị lịch sử.

1. **Thứ tự**: đồng ý đưa dải Đối tác xuống sau Dự án trên **cả desktop** (theo phương án đề xuất), hay giữ desktop như cũ và chỉ cập nhật tài liệu?
2. **Sticky CTA**: có muốn ẩn ở khu vực `#lien-he` và/hoặc auto-hide khi cuộn xuống không, hay giữ luôn hiển thị như hiện tại?
3. **Phạm vi đợt tới**: làm ngay Hotfix H1 + H2 trước, còn P2-2/P2-3/P2-4 để sau? (P3-1 ảnh CMS cần hạ tầng Cloudflare/upload, có thể tách thành đợt riêng.)

---

## 7. Trạng thái triển khai (2026-12-30, sau commit kế tiếp)

| Mục | Trạng thái | Thay đổi & bằng chứng kiểm chứng |
|---|---|---|
| P0-1 Mute 44px | ✅ Xong | Thêm selector `.plyr__controls > .plyr__volume > .plyr__control` vào rule mobile. Đo lại VideoModal 390×844: Play 44×44, **Mute 44×44**, Settings 44×44, Fullscreen 44×44; overlay play 60×60; seek `Tua video` cao 44px. |
| P0-2 Accessible name Plyr | ✅ Xong | `PlyrVideoPlayer` gán `aria-label` tiếng Việt và cập nhật theo trạng thái. Chrome Accessibility tree ghi nhận các button: **Phát, Tắt tiếng, Tùy chọn phát, Toàn màn hình**. Sau khi bấm mute, nút đổi thành **“Bật tiếng”** (`aria-pressed="true"`). Desktop cũng có nhãn: Phát / Tắt tiếng / Cài đặt / Hình trong hình / Toàn màn hình (kích thước 32px giữ nguyên cho pointer). |
| P0-3 Heading accordion | ✅ Xong | Tiêu đề bọc `<h3>` quanh `<button aria-expanded aria-controls>`. Cây heading mobile hiện có đủ H3 **Kinh nghiệm, Kỹ năng, Học vấn & thiết bị** (trước đây biến mất); trạng thái mở/đóng vẫn đúng, vùng chạm 68px. |
| P1-1 Thứ tự section | ✅ Xong (đính chính) | Theo xác nhận của chủ sở hữu, thứ tự gốc đúng là **Hero → Đối tác & thương hiệu → Hồ sơ → Dự án → Định hướng → Dịch vụ → Quy trình → Liên hệ → Footer**. `App.tsx` render `PartnerLogosBand` ngay sau `HeroDossier` ở mọi breakpoint (đã khôi phục sau khi bản đầu của đợt này đưa nhầm xuống sau Dự án). Đo lại bản render thật: desktop và mobile cùng thứ tự trên; không tràn ngang; nav anchors/active state vẫn hoạt động. |
| P1-2 Cập nhật docs | ✅ Xong | `DESIGN.md` cập nhật thứ tự thống nhất, hero mobile 94svh/axis 66%–68%, filter wrap 2 hàng và nhãn “Event” tại 320px, Partner rail tự dừng ngoài viewport/tab ẩn/reduced-motion (nút Tạm dừng thêm tạm đã được gỡ theo thiết kế gốc), bỏ mô tả filter sliding cũ. `docs/mobile-ui-ux-plan.md` cập nhật trạng thái M1/M10. Bổ sung đính chính thứ tự: dải Đối tác trở lại ngay dưới Hero trên cả hai bản theo thứ tự gốc của chủ sở hữu. |
| H3 Sticky CTA | ✅ Xong | Ẩn khi cuộn xuống (delta > 4px), hiện lại khi cuộn lên; ẩn khi vào vùng `#lien-he` (kể cả khi cuộn lên trong vùng đó), gần footer hoặc khi mở contact modal. Kiểm: tại top = ẩn; cuộn xuống 1300 = ẩn; cuộn lên 1250→1200 = hiện, nút 44px; trong `#lien-he` = ẩn; mở modal = ẩn; panel 358×790 vừa 844px. |
| P2-2 Filter 2 hàng tại 320px | ✅ Xong | Tại `<360px`, nhãn on-screen “Event Recap” rút còn **“Event”**, `aria-label` vẫn **“Event Recap (2)”**. Đo lại 320px: **2 hàng**, 5/5 chip thấy trọn (`Tất cả 19`, `Social 6`, `Event 2`, `Wedding 7`, `Cá Nhân 4`); 360/390/430 vẫn hiện đầy đủ “Event Recap”. |
| P2-1 / P2-3 / P2-4 / P2-5 / P3 | ⏳ Chưa làm trong đợt này | Đo tác động chuyển đổi sticky bar, giảm số thẻ mặc định/thu gọn deliverables (cần số liệu hành vi), nâng Plyr desktop cho pointer thô, QA thiết bị thật có notch/iOS Safari, biến thể ảnh CMS ≤350KB (cần Cloudflare Image Transform hoặc pipeline upload) và Lighthouse Slow 4G. |

Kiểm tra sau sửa: `tsc --noEmit` pass; 59/59 unit tests pass; `vite build` pass; rà soát 1440/390/360/320/430 không tràn ngang, không lỗi console/JS, không anchor/ảnh hỏng, 0 contrast fail theo kiểm tra tự động ở lượt audit trước; modal contact vừa viewport; Plyr mobile 100% control ≥44px.
