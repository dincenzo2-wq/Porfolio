# Kế hoạch tối ưu UI/UX Mobile — Portfolio (Vt production / Midnight Aurora)

Ngày lập: 2026-12-29 · Phạm vi: web công khai trên điện thoại (320–430px) · Không đổi desktop ≥768px, không đổi `/admin`, không đổi nhận diện đen / obsidian / xanh `#0088ff` / Inter.

Baseline đo trên bản chạy thật: **390×844, DPR 2 (mobile emulation)**, kiểm tra thêm 360×800, 320×568, 430×932. Công cụ: UI-UX Pro Max (domain `ux`, `product`, stack `html-tailwind`) + Chrome DevTools Protocol.

---

## 1. Mục tiêu

1. Người xem mở bằng điện thoại thấy ngay **ai – làm gì – xem tác phẩm ngay**, không bị "mất" nút hay nội dung.
2. Mọi thứ chạm bằng một ngón tay cái: target ≥ 44×44px, cách nhau ≥ 8px, trạng thái chọn/rỗng/lỗi rõ ràng.
3. Xem video mượt trên màn hình nhỏ, đóng/mở dễ, không bị thanh điều hướng hay thanh cử chỉ che.
4. Trang nhẹ hơn: ảnh vừa đúng kích thước hiển thị, LCP nhanh, cuộn không giật.

## 2. Baseline: những gì đã tốt (giữ nguyên)

| Hạng mục | Kết quả đo |
|---|---|
| Tràn ngang | `scrollWidth == clientWidth` tại 320 / 360 / 390 / 430 — không tràn |
| Lỗi runtime | 0 lỗi console / network / ảnh hỏng |
| Chữ nhỏ | 0 văn bản dưới 12px; body 16px; meta 12px; heading 28–44px |
| Hero | Cao đúng 100svh (844px tại 390×844); H1 "Trần Quốc Vinh" 44px một dòng; CTA 145×44px |
| Anchor + sticky header | Sau khi bấm "Dự án": header bottom 68px, section top 88px, heading top 152px → không bị che |
| Contact modal | Vừa 358×790px trong 844px, không cần cuộn; tất cả input/select/textarea 16px (không bị iOS auto-zoom); nút Đóng 68×44, Tạo brief 166×44 |
| Video modal | Vừa viewport (dialog 844px, không tràn); Đóng 44×44; Trước 97×44; Sau 83×44; Gửi brief 178×44 |
| Mobile menu | 5 link 56px/cái + CTA 44px; Escape đóng và trả focus về nút menu; có scrim |
| Ảnh & font | Ảnh bundle đã WebP (8MB → 1MB, lazy-load ảnh dưới màn hình); JS public 624KB thô / ~195KB gzip; Admin tách lazy chunk |

> Ghi chú: ô vuông viền cam trong ảnh bìa "Vy & Khôi" là **nằm sẵn trong file ảnh CMS** (đã tải `/media/uploads/...vy___kh_i_frame_15s.webp` kiểm tra), không phải lỗi overlay UI. Hai nút nổi 💬/≡ là `commentLayer` chỉ chạy ở dev, không có trong bản build production.

## 3. Phát hiện & phân loại

### P1 — Nên sửa ngay (ảnh hưởng trực tiếp thao tác)

**M1. Hàng filter dự án bị cắt, chip đang chọn không được đưa vào tầm nhìn**
- Đo tại 390×844: rail rộng 348px nhưng nội dung 561px → "Wedding" và "Cá Nhân" bị cắt khỏi màn hình; scrollbar bị ẩn (`no-scrollbar`).
- Sau khi bấm "Wedding": `aria-pressed="true"`, chip biến thành pill xanh nhưng rect `left=343 → right=448` → chỉ thấy nửa pill trống, chữ "Wedding" mất hẳn; `rail.scrollLeft` chỉ 4px (không auto-scroll).
- Quy tắc UI-UX Pro Max: *Chip Collection Reflow* — không ép chip vào một hàng rồi cắt/hide overflow; hãy wrap hoặc dùng disclosure `+N`.
- **Hướng sửa**: ở `<640px`, bỏ `overflow-x-auto`/`snap-x` cho hàng filter và cho **wrap thành 2 hàng** (`flex-wrap`, `gap-2`, padding container 8px), giữ chiều cao chip ≥44px, chữ về `var(--type-small)` 14px (hiện override 13px lệch thang). Nếu vẫn muốn giữ 1 hàng cuộn ngang: bắt buộc thêm `scrollIntoView({inline:'nearest'})` khi chọn + fade/peek rõ ràng + scrollbar mảnh; **khuyến nghị wrap**.
- File: `src/index.css` (`.project-filter-scroll`, `.project-archive__filters .chip-filter`), `src/components/creative-files/ProjectArchiveSection.tsx`.
- Chấp nhận: tại 320/360/390 cả 5 chip đều thấy trọn; chip đang chọn luôn thấy trọn; lọc đúng số lượng; tương phản ≥4.5:1; desktop không đổi.

**M2. Nút điều khiển video Plyr nhỏ hơn vùng chạm tối thiểu**
- Đo trong VideoModal mobile: nút Plyr (Play, mute, settings, PIP, fullscreen) chỉ **32×32px**; thanh seek/volume cao **19px**. Trong khi các nút riêng của site đều đạt 44px.
- Quy tắc: Touch Target Size / Touch Spacing (≥44px, ≥8px) + Tailwind stack: `min-h-11 min-w-11` trên mobile.
- **Hướng sửa**: override CSS Plyr trong `@media (max-width: 639px)` — tăng vùng chạm tất cả `.plyr__control` lên ≥44×44px (có thể dùng padding/`::after` giữ icon 18–20px), tăng hit-area cho range input (track 44px cao, thumb ≥24px), giữ overlay play 60px. Nếu 350px không đủ chỗ cho 7 control: ẩn PIP và gom Settings vào menu "⋯" trên màn hình hẹp (vẫn giữ Play, seek, mute, fullscreen).
- File: `src/index.css` (khối Plyr overrides), `src/components/PlyrVideoPlayer.tsx` nếu cần cấu hình controls.
- Chấp nhận: mọi nút player ≥44×44px, không chồng lấn tại 320/390; vẫn play/pause/seek/mute/fullscreen được bằng ngón tay; overlay play 60px giữ nguyên.

**M3. Menu mobile là overlay che trang nhưng chưa khóa cuộn/XHCT cho người dùng bàn phím**
- Đo khi mở menu: panel cao 436px, top 76px; `body overflow = clip visible` (trang phía sau vẫn cuộn được); `#mobile-menu` không có `role="dialog"`, không `aria-modal`.
- Quy tắc *Modal Dialog Focus*: khi mở phải chuyển focus vào trong, giữ Tab/Shift+Tab trong dialog, Escape đóng và trả focus về nút mở. Hiện Escape + nút mở đã tốt; thiếu khóa nền và giữ focus.
- **Hướng sửa**: khi `mobileOpen` → khóa cuộn body (giữ vị trí scroll hiện tại), đặt `role="dialog" aria-modal="true" aria-label="Điều hướng"`, focus vào link đầu tiên (hoặc nút đóng), xử lý Tab tuần hoàn trong panel, nhấp nền vẫn đóng như hiện tại.
- File: `src/components/Navbar.tsx` (+ CSS nếu cần).
- Chấp nhận: mở menu không cuộn được trang nền; Tab chỉ đi trong menu; Escape/đóng trả focus về nút menu; click link điều hướng đúng như hiện tại.

### P2 — Nên sửa trong sprint kế (an toàn hiển thị, phân cấp thị giác)

**M4. Chưa xử lý safe-area (tai thỏ / thanh cử chỉ iOS–Android)**
- Quét CSS: **0 rule** dùng `env(safe-area-inset-*)`. Contact modal: panel bottom 817/844 → chỉ còn 27px trước đáy màn hình; trên iPhone có home indicator (34px) hai nút "Đóng / Tạo brief để gửi" sẽ sát/đè vùng cử chỉ.
- **Hướng sửa**: thêm `viewport-fit=cover` vào meta viewport; padding bottom `calc(16px + env(safe-area-inset-bottom))` cho dialog footer/menu; `env(safe-area-inset-top)` cho header khi standalone; padding ngang cho landscape. Kiểm tra thêm màn hình 390×844 có tai thỏ + Android gesture bar.
- File: `index.html`, `src/index.css`, `ContactModal.tsx` / `VideoModal.tsx` / `Navbar.tsx`.

**M5. Thứ bậc thẻ liên hệ trên mobile bị đảo**
- Hiện mỗi thẻ: icon ở trái trên + hàng action "Sao chép / Gửi email" ở phải trên → rồi mới tới label "Email" và giá trị email lớn. Mắt bắt vào hành động trước khi biết hành động đó dành cho kênh nào; "Sao chép" (phụ) ngang hàng về vị trí với "Gửi email" (chính).
- **Hướng sửa** mobile: label + giá trị (Email / địa chỉ) lên trên; hàng action xuống dưới, tách nhẹ bằng space hoặc hairline; "Gửi email / Nhắn Zalo / Telegram" thành nút/bản chính (outline hoặc filled nhẹ, cao ≥44px), "Sao chép" là hành động phụ màu dịu bên cạnh; giữ aria-live thông báo đã sao chép.
- File: `src/components/creative-files/ContactMailboxSection.tsx`.

**M6. Nhịp dọc còn lỏng trên mobile & trang khá dài**
- Tổng chiều cao trang: **12.070px ≈ 14,3 màn hình 390×844**. Riêng Hồ sơ 2.881px (3,4 màn hình), Dịch vụ 1.740px, Dự án 2.569px.
- Hero: CTA kết thúc quanh ~336px; dải ribbon bắt đầu ~438px → khoảng ~100px nền tối trống giữa CTA và hình (ngoài khoảng thở cần thiết).
- Band trích dẫn `#dinh-huong` cao **427px** với padding trên/dưới lớn, tạo quãng trống trước "Dịch vụ".
- 320×568: hero `min-h 680px` > viewport 568px (H1 wrap 2 dòng) → cần kiểm tra riêng máy nhỏ.
- **Hướng sửa**: giảm `axis` ribbon trên `<640px` (68% → ~62–64%) hoặc giảm `min-h` hero để ribbon ló sớm hơn; rút padding dọc của band trích dẫn trên mobile (~-30–40%); cân nhắc accordion cho "Kinh nghiệm / Kỹ năng / Học vấn & thiết bị" trong Hồ sơ (mở sẵn mục đầu, các mục khác bấm mở — vẫn giữ đủ nội dung).
- File: `src/components/creative-files/HeroDossier.tsx`, `src/components/BrandMarquee.tsx`, `src/index.css` `.aurora-band`, `PersonalDossierSection.tsx`.

### P3 — Tinh chỉnh & tăng tốc

**M7. Ảnh hero chưa tối ưu theo kích thước hiển thị trên điện thoại**
- Đo lần tải đầu tại 390×844 (DPR2): 8 ảnh, **~748KB**; ảnh lớn nhất 276KB (1920×1080) trong khi tile ribbon chỉ hiển thị ~175px ngang. `TiltedGridHero` còn chủ động `new Image().src` cho **toàn bộ** khung hình ngay khi mount.
- **Hướng sửa**: tạo biến thể nhỏ hơn cho ảnh ribbon/posters (ví dụ 480w cho tile ~175–260 CSS px, 720w cho màn hình lớn hơn) qua `srcset`/`sizes`, ưu tiên AVIF/WebP; chỉ preload 1–2 khung đầu, các khung còn lại tải theo nhu cầu; với ảnh CMS `/media/uploads/...` dùng transform của Cloudflare hoặc tạo biến thể khi upload. Giữ lazy-load hiện có cho cover dưới màn hình.
- Mục tiêu đo trên Slow 4G / CPU 4×: LCP < 2.5s, CLS < 0.1, INP < 200ms, ảnh ban đầu ≤ ~350KB.

**M8. Dải đối tác chạy vòng lặp vô hạn liên tục**
- `.partner-rail-track` dùng `animation: infinite`; chưa thấy cơ chế tạm dừng theo offscreen/tab ẩn hay nút pause trong `BrandMarquee.tsx` (chỉ có hỗ trợ `prefers-reduced-motion`).
- Quy tắc *Continuous Animation*: animation vô hạn nên dành cho chỉ báo tải; nội dung tự chuyển động nên có cách dừng. Dải ribbon hero là điểm nhận diện nên giữ, nhưng nên tạm dừng khi ra khỏi viewport/tab ẩn (IntersectionObserver) và cân nhắc chạm để tạm dừng dải đối tác.
- File: `src/components/BrandMarquee.tsx`, `src/components/ui/tilted-grid-hero.tsx`.

**M9. Chi tiết chạm & typography nhỏ**
- Link logo thương hiệu ở footer: 36×44px (chiều rộng < 44) → thêm `min-w-11` hoặc padding ngang để đủ 44×44.
- Chip filter 13px lệch thang type (12/14/16/20/28…) → về 14px.
- Có 35 rule `:hover` trên mobile → trạng thái hover dính trên cảm ứng; bọc hiệu ứng hover trong `@media (hover: hover) and (pointer: fine)`, giữ `:active` press (đã có scale nhẹ ở chip/button).
- File: `src/components/Footer.tsx`, `src/index.css`.

**M10. Cơ hội nội dung (cân nhắc, không bắt buộc)**
- Dải "Thương hiệu & studio đã hợp tác" (460px) nằm ngay sau hero, trước Hồ sơ → người xem thấy logo đối tác trước khi biết câu chuyện cá nhân. Có thể thử đưa xuống sau Hồ sơ/Dự án trên mobile và đo lại.
- Hồ sơ 2.881px với 4 khối nội dung dài → accordion hoặc tab phụ giúp quét nhanh kỹ năng/thiết bị.
- Có thể thử CTA "Gửi brief" nổi nhẹ ở đáy sau khi cuộn qua hero (ẩn khi gần footer/mở modal, chừa safe-area) và A/B đo tỷ lệ liên hệ.

## 4. Lộ trình thực hiện

### Sprint 1 — "Chạm & chọn lọc" (P1, ~1–1.5 ngày)
| Việc | Mục | Kết quả bàn giao |
|---|---|---|
| 1 | M1 – Filter chips mobile wrap 2 hàng, 14px, ≥44px | Tất cả bộ lọc thấy trọn, chip chọn luôn thấy; không còn pill xanh bị cắt |
| 2 | M2 – Plyr touch controls ≥44px + giảm control thừa trên màn hình hẹp | Video mobile dễ chạm, không lệch nút |
| 3 | M3 – Menu mobile khóa cuộn + focus trap + aria-modal | Bàn phím/trình đọc màn hình dùng menu đúng, nền không trôi |
| Kiểm | Chụp trước/sau 390×844 & 320×568; `npm run lint`, `npm run build` | 3 mục pass acceptance |

### Sprint 2 — "Hiển thị an toàn & phân cấp" (P2, ~1–1.5 ngày)
| Việc | Mục | Kết quả bàn giao |
|---|---|---|
| 4 | M4 – Safe area env() + viewport-fit=cover | Modal/menu/nút không chạm home indicator |
| 5 | M5 – Sắp xếp lại thẻ liên hệ: giá trị trước, action sau | Người xem đọc kênh dễ hơn, CTA liên hệ rõ hơn |
| 6 | M6 – Chỉnh nhịp hero/band trích dẫn trên mobile | Giảm quãng trống, ribbon lộ sớm hơn; đo lại tổng chiều cao |
| 7 | M9 – Footer brand 44×44, chip 14px, guard hover | Chi tiết chạm/typography đồng nhất |
| Kiểm | ảnh 390×844, 360×800, 320×568, 430×932; kiểm tra máy thật iOS/Android nếu có | Không hồi quy desktop |

### Sprint 3 — "Hiệu năng & chiều sâu" (P2–P3, ~2–3 ngày)
| Việc | Mục | Kết quả bàn giao |
|---|---|---|
| 8 | M7 – Biến thể ảnh responsive + preload chọn lọc cho hero ribbon/posters | Giảm dung lượng tải ban đầu, LCP tốt hơn trên 4G |
| 9 | M8 – Tạm dừng marquee khi offscreen/tab ẩn; rà soát chuyển động mobile | Tiết kiệm pin/GPU, ít gây phân tâm |
| 10 | M10 – (tùy chọn) accordion Hồ sơ, đổi thứ tự dải đối tác, sticky CTA | Ngắn hơn, dễ quét hơn — chỉ làm sau khi đo hành vi |
| Kiểm | Lighthouse mobile (Slow 4G + CPU 4×), So sánh trước/sau; chạy `scripts/ui-ux-audit.mjs` và bộ test hiện có | Đạt ngân sách hiệu năng & không lỗi |

**Tổng effort ước tính**: Sprint 1–2 (quick wins, ~2–3 ngày) + Sprint 3 (~2–3 ngày). Có thể dừng sau Sprint 2 nếu chỉ muốn mobile ổn định, dễ dùng.

## 5. Checklist nghiệm thu mobile (Definition of Done)

- [ ] **Viewport**: 320×568, 360×800, 375×667, 390×844, 430×932 không tràn ngang; chữ không bị cắt; nút không chồng.
- [ ] **Touch**: mọi control ≥44×44px (trừ link chữ trong đoạn văn có spacing bù); các target kề nhau cách ≥8px; kích thước nút trong Plyr đạt ≥44px.
- [ ] **Bộ lọc**: cả 5 chip thấy trọn; chọn chip nào cũng thấy pill xanh đầy đủ; kết quả lọc đúng; `aria-pressed` + `aria-label` đúng.
- [ ] **Menu**: scroll lock; focus vào menu khi mở; Tab vòng trong menu; Escape/click nền đóng; focus trả về nút mở; link cuộn đúng section (top ≥ header bottom).
- [ ] **Modal**: Contact + Video vừa viewport tại 390×844 và 320×568 (cuộn được thay vì cắt nút); input 16px; nút đóng ≥44px; có safe-area padding.
- [ ] **Video**: phát/dừng, seek, mute, fullscreen thao tác được bằng ngón tay; overlay play 60px; không tràn dialog.
- [ ] **Tương phản & chữ**: text ≥12px; body 16px; placeholder và text phụ ≥4.5:1; không gradient text/glow mới.
- [ ] **Motion**: `prefers-reduced-motion` dừng ribbon + marquee; marquee/ribbon dừng khi offscreen hoặc tab ẩn; không animation vòng lặp mới.
- [ ] **Hiệu năng mobile**: LCP <2.5s, CLS <0.1, INP <200ms trên Slow 4G/CPU 4×; ảnh hero có `srcset` kích thước phù hợp; ảnh dưới màn hình vẫn lazy.
- [ ] **Không hồi quy**: desktop 1440×900 giữ nguyên bố cục Midnight Aurora; `/admin` vẫn chạy; `npm run lint` và `npm run build` pass; không có lỗi console/network.

## 6. Cần bạn chốt trước khi code

1. **Filter chips**: đồng ý wrap thành 2 hàng trên mobile (khuyến nghị) hay muốn giữ 1 hàng cuộn ngang + auto-scroll vào chip đang chọn?
2. **Plyr**: đồng ý ẩn PIP + gom Settings vào nút "⋯" trên màn hình hẹp để đủ chỗ cho các nút 44px?
3. **Nội dung (M10)**: có muốn thử đổi thứ tự dải đối tác / thêm accordion Hồ sơ / sticky CTA trong Sprint 3 không, hay giữ nguyên cấu trúc nội dung hiện tại?

## 7. Nguồn tham chiếu đã tra

- UI-UX Pro Max — domain `ux`: Touch Target Size & Touch Spacing; Viewport Meta & Viewport Units (`dvh`/`svh`); Chip Collection Reflow; Modal Dialog Focus; Focus Not Obscured; Animation: Reduced Motion, Excessive Motion, Continuous Animation; Lazy Loading, Image Optimization (WebP/srcset); Horizontal Scroll & Long Token Wrapping.
- Stack `html-tailwind`: Touch targets (`min-h-11 min-w-11`), Text truncation (`line-clamp-*`), Responsive images, Mobile-first.
- Product match: *Portfolio/Personal* → Motion-Driven + Minimalism & Swiss / Storytelling-Driven, palette "Brand primary + artistic interpretation" → phù hợp Midnight Aurora hiện tại, **không đổi phong cách tổng thể**, chỉ tối ưu trải nghiệm mobile.

## 8. Trạng thái triển khai (2026-12-30)

Đã chốt: filter wrap, Plyr ẩn PIP + gom settings vào nút "⋯", làm cả 3 thay đổi nội dung tuỳ chọn Sprint 3. Kết quả kiểm chứng trên bản chạy thật (390×844 DPR2, 360×800, 320×568, 430×932 + desktop 1440×900):

| Mục | Trạng thái | Bằng chứng sau sửa |
|---|---|---|
| M1 Filter chips | ✅ Xong | Bỏ cuộn ngang, wrap trong khung bo góc; 14px, chip cao 44px. Tại **320/360/390/430 đều 2 hàng**, cả 5 chip thấy trọn (tại 320px nhãn rút gọn on-screen "Event", `aria-label` vẫn đầy đủ "Event Recap (2)"). Chip đang chọn luôn thấy đầy đủ. |
| M2 Plyr touch | ✅ Xong | Ẩn PIP trên điện thoại; thanh điều khiển còn Play, progress, 00:00, Mute, "⋯", Fullscreen — tất cả nút 44×44px, seek cao 44px, overlay play 60px. Nút "⋯" mở menu tối có 3 tốc độ 0.75× / Bình thường / 1.5× (hàng 44px, vừa trọn khung, không cắt); nhãn tiếng Việt cho trình đọc màn hình. Desktop giữ nguyên 6 tốc độ + PIP + bánh răng, thanh điều khiển 32px như cũ. |
| M3 Menu mobile | ✅ Xong | Mở menu: `role="dialog"`, `aria-modal="true"`, khóa cuộn `html/body`, focus vào "Hồ sơ"; Tab vòng Hồ sơ → … → Bắt đầu dự án → nút đóng → Hồ sơ; Escape đóng, focus trả về nút menu, vị trí cuộn giữ nguyên. |
| M4 Safe area | ✅ Xong (cần thử thêm máy thật) | Meta `viewport-fit=cover` + biến `--safe-top/bottom`; header, menu, ContactModal, VideoModal, footer, sticky bar đều dùng. Mô phỏng inset 44px trên + 34px dưới: modal padding 60px/50px, header 56px — biến hoạt động đúng. |
| M5 Thẻ liên hệ | ✅ Xong (mobile) | Mobile: icon + label → giá trị lớn → hàng nút; Email có Gửi email (120×44) + Sao chép (120×44), Zalo/Telegram nút 125×44 / 159×44. Desktop giữ nguyên bố cục cũ. |
| M6 Nhịp dọc | ✅ Xong | Hero mobile 94svh (793px tại 390×844), axis 66% (desktop 68%); CTA kết thúc ~336px, ribbon lộ sớm hơn; band trích dẫn 427 → **363px**; tổng trang 12.070 → **11.290px**. 320×568: hero 640px, H1 2 dòng, CTA vẫn trong màn hình đầu. |
| M7 Ảnh hero | 🟡 Một phần | Đã đổi preload: chỉ 2 khung đầu tải ngay, phần còn lại hoãn ≥1.6s rồi mới prefetch theo idle. **Chưa có srcset biến thể nhỏ cho ảnh CMS `/media/uploads/`** vì R2 proxy chỉ stream file gốc, không có image-resize; muốn đạt ngân sách ≤350KB cần bật Cloudflare Image Transform hoặc tạo biến thể khi upload. Chưa đo LCP trên Slow 4G. |
| M8 Marquee | ✅ Xong (đã bỏ nút theo thiết kế gốc) | Dải đối tác tự pause khi ra khỏi viewport, tab ẩn hoặc reduced-motion. Nút "Tạm dừng / Tiếp tục" thêm ở sprint trước đã được **gỡ bỏ** theo xác nhận của chủ sở hữu để dải logo trở lại đúng thiết kế ban đầu (không có chrome thừa). Kiểm: in-view `running` → cuộn ra `paused`; reduced-motion: animation `none`. |
| M9 Polish | ✅ Xong | Logo footer thêm `min-w-11` (44×44); chip 14px; reset hover cho btn/chip trên thiết bị cảm ứng (`hover:none`/`pointer:coarse`), giữ phản hồi `:active`. |
| M10 Nội dung | ✅ Xong | Thứ tự gốc của chủ sở hữu, dùng chung cho **cả desktop lẫn mobile**: Hero → **Đối tác** → Hồ sơ → Dự án → Trích dẫn → Dịch vụ → Quy trình → Liên hệ → Footer (dải Đối tác ở ngay dưới Hero, không đặt sau Dự án). Hồ sơ dùng accordion 3 mục trên mobile (Kinh nghiệm mở sẵn; Kỹ năng/Học vấn & thiết bị bấm mở, aria-expanded/controls; tiêu đề là H3), section 2.881 → **2.142px**; sticky CTA "Gửi brief" tự ẩn khi cuộn xuống hoặc ở khu vực liên hệ/footer, hiện lại khi cuộn lên, ẩn khi mở modal, trạng thái 12px không cắt kể cả 320px, tự chừa safe-area; desktop không có sticky bar và giữ bố cục cột. |

Kiểm tra tổng: `tsc --noEmit` pass; 59/59 unit tests pass; `vite build` pass (JS public 630KB / gzip ~197KB, CSS 154KB / gzip 26KB); 0 lỗi console/runtime; không tràn ngang tại 320/360/390/430/1440. Checklist a11y mobile: 0 target <44×44px (đã trừ nút nổi dev-only), 0 chữ <12px.

Hạng mục còn lại cần môi trường ngoài: M7 (CDN resize/AVIF + đo Lighthouse Slow 4G) và thử M4 trên iPhone thật có tai thỏ/home indicator.
