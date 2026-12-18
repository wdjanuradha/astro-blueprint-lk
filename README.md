# දෛව සැලැස්ම — Daiva Blueprint

A 100% client-side, zero-build-step Sri Lankan Vedic Astrology Web Application generating a complete, unlocked **12-chapter, 24-page A4 Sinhala Unicode & English PDF report** directly in the browser.

## Highlights

- **Zero Backend / Zero Database / Zero Paywalls:** Runs entirely as plain HTML, CSS, and native ES Modules — deploys directly from the repository root to GitHub Pages.
- **Authentic Sidereal Ephemeris:** Powered by [`pj-engine@v0.1.0`](https://cdn.jsdelivr.net/gh/maahir-crypto/pj-engine@v0.1.0/dist/index.js) (Lahiri ayanamsa, whole-sign houses, D9 Navamsha, Vimshottari Dasha, Panchang, and Sade Sati).
- **Historical Sri Lanka Timezone Support:** Automatically resolves `Asia/Colombo` offsets and displays informational notices for Sri Lanka's historical shifts (`1996-05-25` to `1996-10-26` UTC+06:30, `1996-10-26` to `2006-04-15` UTC+06:00, and `1942–1945` wartime offsets), plus manual `offsetMinutes` override.
- **Two Chart Input Modes:**
  - **Mode A:** Automatic calculation from Name, Gender, DOB (1900–2099), Birth Time (or Unknown Time 12:00 fallback), and 45+ Sri Lankan cities or custom Lat/Lon.
  - **Mode B:** Client-side compressed Lagna/Navamsha horoscope photo attachment (embedded onto Page 2 of the PDF) + Interactive Manual 12-Box Kotu Chart entry.
- **Vector-Crisp Sinhala Unicode A4 PDF:** Native browser `@media print` engine (`report.html` + `css/print.css`) with Parchment & Gold / Celestial Dark toggle — zero blurry screenshots and zero broken Sinhala conjunct shaping (`පිලි` / `බැඳි අකුරු`).
- **Privacy First:** Saved history (`localStorage`, max 15 reports), temporary photos (`sessionStorage`/memory), and JSON backup export/restore never leave the user's device.

---

## Local Testing

Because native ES Modules (`type="module"`) and `fetch("./data/sl-cities.json")` require HTTP rather than `file://`, start any static local server from the repository root:

```bash
# Python 3
python -m http.server 8000
```

Then open: `http://localhost:8000/`

*(Or use VS Code's **Live Server** extension.)*

---

## Deploying to GitHub Pages (Zero Build Step)

1. Push all files from the repository root to your GitHub repository (`main` branch).
2. Open **Settings → Pages** in your GitHub repository.
3. Under **Build and deployment**, select:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` and folder `/ (root)`
4. Click **Save**. Within 1–2 minutes your site will be live at `https://wdjanuradha.github.io/astro-blueprint-lk/`.

---

## Important Reminder: Add Raster Assets Before Sharing on WhatsApp

The geometric vector favicon (`assets/favicon.svg`) is already included. Before sharing your live URL on **WhatsApp, Facebook, or X/Twitter**, add these three optional raster files to your repository:

1. **`./favicon.ico`** — 32×32 classic browser ICO favicon in the repository root.
2. **`./assets/apple-touch-icon.png`** — 180×180 PNG with a solid dark background (`#080c1a`) for iOS Home Screen bookmarks.
3. **`./assets/og-preview.jpg`** — **1200×630 compressed JPEG kept under 600 KB (ideally 100–300 KB)**.
   - *Why?* WhatsApp ignores SVG `og:image` files and aggressively caches social link previews. If you replace `og-preview.jpg` later, bump the query string `?v=2` in `index.html` to refresh WhatsApp's preview cache.

---

## Customization

Edit [`config.js`](./config.js) to update brand names, site URL, theme colors, saved report limit, or optional footer contact fields (`WHATSAPP_SHARE_FOOTER` and `CONTACT_EMAIL` remain hidden while empty `""`).

To introduce a future unlock/payment gate without refactoring the application, plug your verification logic into [`js/report-access.js`](./js/report-access.js).
