# DINCO ARCHIVE SYSTEM v1.0 — Design System & Structural Discipline

> **Chỉ thị hệ thống (Prompt Directive):** Khi thiết kế, refactor hoặc thêm tính năng mới cho repository `dincenzo2-wq/porfolio`, bắt buộc tuân thủ tuyệt đối các quy chuẩn Design Tokens, kiến trúc thành phần và Kỷ luật Cấu trúc (Structural Discipline) trong tài liệu này. Mọi thay đổi phá vỡ tỷ lệ khung hình, ghi đè giá trị cứng (hard-code) hoặc làm lệch bố cục trên màn hình `360px` đều không được chấp nhận.

---

## 1. Định hướng Thẩm mỹ (Aesthetic Direction)

- **Chủ đề:** Nhật ký Thủ công trên nền giấy xám vò nhàu & mảng giấy đen xé (**Crumpled Gray Paper & Torn Black Paper** — Tactile Scrapbook & Personal Art Archive).
- **Linh hồn thương hiệu:** Kế thừa trực tiếp từ logo `dinco` — bảng màu sắc nét **Xanh dương Cobalt – Đen than – Xám giấy vò – Trắng tinh**, cấu trúc **bế viền Sticker chữ nhật sắc nét** cho Video/Stills kết hợp **mảng giấy đen xé (`#111317` lộ viền xơ giấy trắng `#F3F4F6`)** ở `BrandMarquee` và `Contact / Footer`, cùng **mẩu ghi chú giấy trắng xé tay 2 đầu dán băng dính washi `#BFDBFE`** ở Hero và Hồ sơ.
- **Quy tắc chất liệu nền:** Dùng ảnh lặp `/textures/crumpled-gray-paper.webp` (`background-size: 640px auto; background-color: #DCDCDC`) kết hợp lớp phủ SVG `feTurbulence` + `feDiffuseLighting` (`opacity: 0.18; mix-blend-mode: multiply; pointer-events: none`) để tạo rõ nếp gãy vò nhàu tự nhiên.
- **Cơ chế hiển thị 2 lớp (Dual-Mode):**
  1. **Paper Mode (Trang lưu trữ nhiều video):** Nền giấy xám vò nhàu `#DCDCDC` giúp các video đa thể loại bọc khung trắng `#FFFFFF` nổi bật rõ ràng, xen kẽ mảng giấy đen xé `#111317` tạo nhịp tương phản mạnh.
  2. **Cinema Mode (Phòng chiếu 1 video):** Tự động chuyển nền sang Đen xanh sâu `#0B1120` khi mở `ProjectLightbox` để tập trung tối đa vào màu sắc gốc của thước phim.

---

## 2. Design Tokens (Single Source of Truth)

### A. Nhúng Google Fonts (`index.html`)
Thêm vào thẻ `<head>` (hỗ trợ đầy đủ dấu tiếng Việt, không sử dụng font Monospace):

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Patrick+Hand&family=Quicksand:wght@500;600;700&display=swap" rel="stylesheet">
```

### B. Quy tắc phân vai cứng cho Bộ 3 Font
- **`--font-display` (`Fraunces`):** Chỉ dùng cho tiêu đề Hero, tên từng tác phẩm video và tiêu đề mục lớn (`>= 20px`). Không dùng cho đoạn văn dài.
- **`--font-sans` (`Quicksand`):** Dùng cho toàn bộ nội dung đọc, menu, nút bấm, thẻ lọc, thời lượng (`03:45`) và năm thực hiện. Luôn dùng `font-weight: 500–700` và bật `font-variant-numeric: tabular-nums` cho số liệu thẳng hàng.
- **`--font-note` (`Patrick Hand`):** Gia vị điểm nhấn cho nhãn dán góc thẻ (`#014`), lời chú thích bên lề, câu trích dẫn ngắn. **Tối đa 10% diện tích chữ trên trang**; cấm dùng cho đoạn văn dài trên 2 dòng hoặc nút điều hướng.

### C. Biến CSS gốc (`src/index.css` & `src/data/brandingPresets.ts`)

```css
:root {
  /* 1. Color Tokens (Crumpled Gray Paper & Torn Black Paper) */
  --bg-paper: #DCDCDC;
  --bg-sticker: #FFFFFF;
  --bg-paper-sunken: #CECFD4;
  --bg-torn-black: #111317;
  --torn-fiber: #F3F4F6;
  --bg-cinema: #0B1120;
  --ink-navy: #0F172A;
  --ink-muted: #4B5563;
  --accent-cobalt: #1557C0;
  --accent-cobalt-deep: #0F3F91;
  --accent-washi: #BFDBFE;
  --border-ink: #0F172A;
  --border-grid: #C5CBD6;

  /* 2. Typography Tokens (Bộ 3 Font Dinco Scrapbook) */
  --font-display: 'Fraunces', Georgia, serif;
  --font-sans: 'Quicksand', -apple-system, sans-serif;
  --font-note: 'Patrick Hand', cursive;

  --text-hero: clamp(2.25rem, 5vw, 4.5rem);
  --text-title: clamp(1.25rem, 2vw, 1.75rem);
  --text-section: clamp(1.125rem, 1.5vw, 1.375rem);
  --text-body: 1rem;
  --text-meta: 0.75rem;

  /* 3. Spacing & Shape Tokens (Bội số 4px/8px) */
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;
  --space-xl: 48px;
  --space-2xl: 80px;

  --radius-tag: 6px;
  --radius-sticker: 16px;
  --radius-pill: 999px;

  --border-sticker: 2px solid var(--border-ink);
  --shadow-sticker: 4px 4px 0px var(--ink-navy);
  --shadow-sticker-hover: 6px 6px 0px var(--ink-navy);

  /* 4. Motion Tokens */
  --ease-sticker: cubic-bezier(0.34, 1.56, 0.64, 1);
  --ease-cinema: cubic-bezier(0.16, 1, 0.3, 1);
  --duration-fast: 180ms;
  --duration-medium: 450ms;
}

/* Class chuẩn cho thông số dự án (Năm, Thời lượng, Tỷ lệ) */
.dinco-meta {
  font-family: var(--font-sans);
  font-size: var(--text-meta);
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  font-variant-numeric: tabular-nums;
}

/* Class chuẩn cho ghi chú viết tay trên thẻ Sticker */
.dinco-handnote {
  font-family: var(--font-note);
  font-size: 1.05rem;
  line-height: 1.35;
  color: var(--accent-cobalt);
}
```

---

## 3. Năm Nguyên tắc Kỷ luật Cấu trúc (Non-Negotiable Laws)

1. **Zero Hard-Coded Values:** Cấm viết cứng mã màu hex, cỡ chữ hay khoảng cách rời rạc trong component. Mọi thuộc tính style phải gọi từ CSS Variables gốc.
2. **GridSlot vs. StickerSurface Separation:** Mọi thẻ Sticker (`border: 2px solid`, `box-shadow: 4px 4px 0px`, xoay `-1.2deg` khi hover) bắt buộc tách thành 2 lớp lồng nhau:
   - Lớp ngoài (`GridSlot`): Đứng yên cố định, giữ khoảng thở an toàn tối thiểu `24px`.
   - Lớp trong (`StickerSurface`): Thực hiện hiệu ứng xoay và nâng bóng để không đè lên thẻ lân cận hoặc bị cắt bóng đổ (`overflow`).
   - Với mảnh giấy xé (`.dinco-torn-note`): dùng `.dinco-torn-note-wrap` (`filter: drop-shadow(...)`) bọc ngoài `.dinco-torn-note` (`clip-path` xé răng cưa 2 đầu trái/phải + băng dính washi `#BFDBFE`), tuyệt đối không dùng `clip-path` răng cưa chung với `box-shadow` trên cùng một thẻ.
3. **Aspect-Ratio Containment:** Mọi khung video và ảnh tĩnh phải khóa cứng tỷ lệ bằng CSS `aspect-ratio` (`16 / 9`, `9 / 16`, `3 / 4`, `4 / 3`) kết hợp `object-fit: cover`. Không cắt răng cưa vào khung ảnh/video.
4. **Content Truncation & Empty States:** Giới hạn tiêu đề dự án ngoài trang chủ tối đa 2 dòng (`line-clamp: 2`). Mọi trường dữ liệu tùy chọn (ghi chú hậu trường, thiết bị, khách hàng) nếu trống phải không render ra DOM để tránh khoảng trắng thừa.
5. **Single UI Pipeline:** Chỉ phát triển trên hệ component `src/components/creative-files/` (kết hợp `TactileProps.tsx`). Không pha trộn component từ luồng giao diện cũ.

---

## 4. Đặc tả Kỷ luật cho 9 Hạng mục Public Portfolio

| # | Hạng mục | File Component | Quy chuẩn Cấu trúc & Chống lỗi |
| :-: | :--- | :--- | :--- |
| 1 | **Navbar** | `src/components/Navbar.tsx` | Chiều cao cố định `64px–72px`; logo `dinco` trái, tối đa 5 mục giữa, 1 CTA phải. Dưới `768px` gom vào Drawer; cấm rớt dòng text menu. |
| 2 | **Hero** | `src/components/creative-files/HeroDossier.tsx` | Editorial Poster tiêu đề `Fraunces` lớn, nhãn mẩu giấy trắng xé tay 2 đầu dán washi `#BFDBFE` (`TornNote`) và sticker `dinco`. Tiêu đề dùng `--text-hero` chống tràn ngang. |
| 3 | **About & Skills** | `src/components/creative-files/PersonalDossierSection.tsx`, `src/utils/softwareIcons.tsx` | Ảnh chân dung khóa tỷ lệ `3 / 4` dạng thẻ dán; đoạn giới hạn độ rộng `65ch`. Tab 3 hiển thị khay phần mềm `3x2` đồng bộ chiều cao 3 tab. |
| 4 | **Brand Marquee** | `src/components/BrandMarquee.tsx` | Mảng giấy đen xé `#111317` có `TornPaperEdge` (viền xơ trắng `#F3F4F6`) trên/dưới. Logo đối tác cao đồng nhất `40px`, chuẩn hóa sang màu trắng sáng (`.dinco-brand-logo--light`). |
| 5 | **Video Archive** | `src/components/creative-files/ProjectArchiveSection.tsx` | Tách biệt hoàn toàn 2 lưới: lưới 3 cột ngang (`16 / 9`, mặc định 6 video) và dải 4 cột dọc riêng cho Reels/TikTok (`9 / 16`, mặc định 4 Reels). Cấm trộn tỷ lệ trong cùng một hàng; preview video chỉ chạy sau `200ms` hover. |
| 6 | **Cinema Lightbox** | `src/components/ProjectLightbox.tsx`, `src/components/PlyrVideoPlayer.tsx` | Nền tối sâu `#0B1120`; trình phát video ở giữa, thẻ ghi chú hậu trường nền giấy bên cạnh/bên dưới. Khóa cuộn nền (`overflow: hidden`), hỗ trợ phím `Esc`, nút `Trước / Tiếp`, tự hủy audio/stream khi đóng. |
| 7 | **Stills Board** | `src/components/creative-files/FramesBoardSection.tsx` | **1 hàng marquee ngang duy nhất** thoáng mắt (ảnh lớn hơn, khoảng cách rộng, ảnh thuần không chữ mặt ngoài, viền trắng dày `6px` + viền mực `#0F172A`), ngăn cách phía dưới bằng dải giấy xé tương phản mạnh `TornAccentStrip` (`#1557C0`). |
| 8 | **Services, Process & Gear** | `ServicesTabsSection.tsx`, `ProcessDeskSection.tsx`, `MonitorOSSection.tsx` | Các thẻ dịch vụ cao bằng nhau (`align-items: stretch`). Trên Mobile, thanh tab chuyển thành trượt ngang mượt thay vì xếp chồng nhiều dòng. |
| 9 | **Contact & Footer** | `ContactMailboxSection.tsx`, `ContactModal.tsx`, `Footer.tsx` | Mảng giấy đen xé `#111317` có `TornPaperEdge` mép trên lộ xơ trắng `#F3F4F6` nối liền xuống Footer. Mọi nút và ô nhập tối thiểu `44px`; quản lý đủ 4 trạng thái form. |

---

## 5. Kỷ luật Dữ liệu cho 4 Tab Admin CMS (`src/components/admin/`)

- **`GeneralInfoTab.tsx`:** Đặt bộ đếm ký tự cảnh báo mềm (Hero Title ≤ 60 ký tự, Bio ≤ 280 ký tự). Mọi ảnh tải lên bắt buộc nén qua `src/utils/imageCompression.ts`.
- **`BrandingTab.tsx`:** Kiểm tra tỷ lệ tương phản tối thiểu `4.5:1` qua `src/utils/brandingLogic.ts`; xử lý chuẩn hóa viền logo qua `src/utils/logoProcessing.ts`.
- **`ProjectsTab.tsx`:** Bắt buộc chọn tỷ lệ `16:9` hoặc `9:16` khi tạo mới; xác thực URL nhúng qua `src/utils/videoEmbed.ts` và kiểm soát dung lượng upload R2 tại `functions/api/upload.ts`.
- **`StillsAndGearTab.tsx`:** Nén hàng loạt qua `src/utils/stillsBatchLogic.ts`; hỗ trợ dọn tệp mồ côi trên Cloudflare R2 qua `functions/api/admin/cleanup-r2.ts` (2 bước quét thử → xác nhận xóa).

---

## 6. Dọn dẹp Kho mã nguồn (Repository Hygiene)

Thực hiện ngay để loại bỏ xung đột CSS và giảm dung lượng build:
1. **Xóa bộ component cũ không sử dụng:** `HeroShowreel.tsx`, `ProjectsAccordionSection.tsx`, `StillsGallerySection.tsx`, `OverviewAndSkills.tsx`, `Category3DCarousel.tsx`, `CategoryFanCarousel.tsx` trong `src/components/`.
2. **Hợp nhất thư mục ảnh:** Chỉ giữ 1 nguồn ảnh duy nhất, xóa bản sao trùng lặp giữa `public/assets/images/` và `src/assets/images/`.
3. **Loại bỏ nhận diện cũ:** Xóa các file logo khẩu độ ống kính (`minimalist-abstract-optical-lens-aperture-symbol-*`) trong `design-assets/`.

---

## 7. Pre-Deploy QA Gate (Bắt buộc vượt qua trước khi hoàn tất)

- [ ] **Viewport 360px:** Không có thanh cuộn ngang; viền `2px` và bóng `4px` của thẻ Sticker không bị cắt hoặc tràn mép màn hình.
- [ ] **Stress-test tiêu đề 90+ ký tự:** Thẻ video tự cắt gọn ở dòng 2 bằng dấu `...`, không xô lệch lưới.
- [ ] **Chuyển bộ lọc tỷ lệ:** Lọc liên tục giữa `Wedding (16:9)` và `Reels (9:16)` không gây giật layout hoặc cắt mất khung hình.
- [ ] **Dữ liệu rỗng:** Dự án thiếu ghi chú hoặc thiếu thông số thiết bị vẫn hiển thị gọn gàng trong `ProjectLightbox.tsx`.
- [ ] **Chuyển chế độ màu:** Đóng/mở `Cinema Mode` (`#E6E8EC` ↔ `#0B1120`) mượt mà, mọi nút điều hướng đạt tương phản rõ ràng; vân giấy nhăn có `pointer-events: none`.