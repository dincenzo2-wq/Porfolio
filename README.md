<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.
https://ai.studio/apps/63fe4196-c4c7-434f-8a49-dc90a8f8752d

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Quy trình nâng thẩm mỹ UI/UX

- [Quy trình 6 bước + scorecard](docs/ui-ux-workflow.md)
- [Bộ prompt copy-paste](prompts/ui-ux-improvement.md)
- Script đo tái sử dụng: `scripts/ui-ux-audit.mjs`

```bash
npm run dev
npm run audit:ui -- --url http://localhost:3000/ --name home --out reports/ui-ux/2026-12-29-home --state before
npm run lint
```

Script chụp desktop `1440×1000` + mobile `390×844` và ghi `metrics.json` (font-size, màu chữ, accent, control, overflow) vào thư mục `--out`, không sửa dữ liệu hay giao diện.
