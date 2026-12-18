/**
 * Vector SVG Renderers for Sri Lankan Vedic Astrology
 * 1. Traditional South Indian / Sri Lankan Square Kotu Kendara (D1 & D9)
 * 2. Planetary Dignity & Strength Horizontal Bar Chart SVG
 * 3. Vimshottari Mahadasha Lifetime Timeline SVG
 * 4. Sacred Cover Mandala SVG
 */
import { PLANETS, PLANET_ORDER, RASHIS } from "./i18n-si-en.js";

// Fixed South Indian / Sri Lankan sign coordinates on a 4x4 grid (col, row)
// Aries (0) is top row 2nd cell (col 1, row 0), moving clockwise
const SIGN_CELLS = [
  { sign: 0, col: 1, row: 0 },  // Aries / මේෂ
  { sign: 1, col: 2, row: 0 },  // Taurus / වෘෂභ
  { sign: 2, col: 3, row: 0 },  // Gemini / මිථුන
  { sign: 3, col: 3, row: 1 },  // Cancer / කටක
  { sign: 4, col: 3, row: 2 },  // Leo / සිංහ
  { sign: 5, col: 3, row: 3 },  // Virgo / කන්‍යා
  { sign: 6, col: 2, row: 3 },  // Libra / තුලා
  { sign: 7, col: 1, row: 3 },  // Scorpio / වෘශ්චික
  { sign: 8, col: 0, row: 3 },  // Sagittarius / ධනු
  { sign: 9, col: 0, row: 2 },  // Capricorn / මකර
  { sign: 10, col: 0, row: 1 }, // Aquarius / කුම්භ
  { sign: 11, col: 0, row: 0 }  // Pisces / මීන
];

const SVG_THEMES = {
  dark: {
    bg: "#080c1a",
    cellBg: "#10172c",
    centerBg: "#0b1022",
    lagnaCellBg: "rgba(212, 175, 55, 0.12)",
    border: "#d4af37",
    borderSoft: "rgba(212, 175, 55, 0.45)",
    text: "#f5f2e9",
    accent: "#f0d77b",
    muted: "#9aa5be",
    retro: "#ff9e7d",
    barTrack: "rgba(245, 242, 233, 0.1)",
    barStrong: "#d4af37",
    barMid: "#7aa7e8",
    barLow: "#d97a6c",
    activeHighlight: "#f0d77b"
  },
  print: {
    bg: "#fffdf8",
    cellBg: "#fffdf8",
    centerBg: "#faf5e6",
    lagnaCellBg: "#f6ecd2",
    border: "#9a7716",
    borderSoft: "#c9ab53",
    text: "#1c1917",
    accent: "#85640e",
    muted: "#57534e",
    retro: "#9f1239",
    barTrack: "#ebe4d2",
    barStrong: "#9a7716",
    barMid: "#3b6b94",
    barLow: "#a94438",
    activeHighlight: "#9a7716"
  }
};

function escXml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Render Sri Lankan / South Indian Square Kotu Kendara SVG
 * @param {object} chart - normalized chart from astro-engine.js
 * @param {object} options - { type: 'D1'|'D9', lang: 'si'|'en', theme: 'dark'|'print', showDegrees?: boolean }
 */
export function renderKotuChartSVG(chart, options = {}) {
  const type = options.type === "D9" ? "D9" : "D1";
  const lang = options.lang === "en" ? "en" : "si";
  const theme = SVG_THEMES[options.theme === "print" ? "print" : "dark"];
  const showDegrees = options.showDegrees !== false && type === "D1" && !chart.bodies.Sun.isManualApprox;

  const size = 400;
  const pad = 8;
  const grid = size - pad * 2; // 384
  const cell = grid / 4; // 96

  const lagnaSign = type === "D9" ? chart.lagna.d9 : chart.lagna.sign;

  // Bucket planets by sign index (0..11)
  const buckets = Array.from({ length: 12 }, () => []);
  buckets[lagnaSign].push({
    label: lang === "si" ? "ල" : "Asc",
    deg: type === "D1" && !chart.bodies.Sun.isManualApprox ? `${Math.floor(chart.lagna.degInSign)}°` : "",
    isLagna: true,
    isRetro: false
  });

  for (const pKey of PLANET_ORDER) {
    const b = chart.bodies[pKey];
    const sIdx = type === "D9" ? b.d9 : b.sign;
    const pMeta = PLANETS[pKey];
    const isRetro = b.retro && pKey !== "Rahu" && pKey !== "Ketu";
    const baseAbbr = lang === "si" ? pMeta.abbrSi : pMeta.abbrEn;
    const retroTag = isRetro ? (lang === "si" ? "(ව)" : "(R)") : "";
    buckets[sIdx].push({
      label: `${baseAbbr}${retroTag}`,
      deg: showDegrees ? `${Math.floor(b.degInSign)}°` : "",
      isLagna: false,
      isRetro
    });
  }

  let cellsMarkup = "";

  for (const sc of SIGN_CELLS) {
    const x = pad + sc.col * cell;
    const y = pad + sc.row * cell;
    const isLagnaCell = sc.sign === lagnaSign;
    const houseNum = ((sc.sign - lagnaSign + 12) % 12) + 1;
    const signLabel = lang === "si" ? RASHIS[sc.sign].si : RASHIS[sc.sign].en.slice(0, 3);
    const items = buckets[sc.sign];

    cellsMarkup += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${isLagnaCell ? theme.lagnaCellBg : theme.cellBg}" stroke="${theme.border}" stroke-width="1.2"/>`;

    // Traditional double diagonal corner mark in Lagna house
    if (isLagnaCell) {
      cellsMarkup += `
        <line x1="${x}" y1="${y + 20}" x2="${x + 20}" y2="${y}" stroke="${theme.border}" stroke-width="1.25"/>
        <line x1="${x}" y1="${y + 27}" x2="${x + 27}" y2="${y}" stroke="${theme.border}" stroke-width="1"/>
      `;
    }

    // Subtle sign label (top-right) & house number (bottom-right)
    cellsMarkup += `
      <text x="${x + cell - 5}" y="${y + 13}" text-anchor="end" font-size="8.5" fill="${theme.muted}" font-family="'Noto Sans Sinhala', sans-serif">${escXml(signLabel)}</text>
      <text x="${x + cell - 5}" y="${y + cell - 5}" text-anchor="end" font-size="8" fill="${theme.muted}" opacity="0.72" font-family="'Cinzel', serif">${houseNum}</text>
    `;

    // Lay out planet abbreviations cleanly without overlapping even with 5-8 planets
    const count = items.length;
    if (count > 0) {
      const cols = count <= 2 ? 1 : count <= 6 ? 2 : 3;
      const rows = Math.ceil(count / cols);
      const fontSize = count <= 3 ? 13 : count <= 6 ? 11.5 : 10;
      const includeDeg = showDegrees && count <= 3;

      const usableTop = y + 22;
      const usableBottom = y + cell - 14;
      const rowStep = rows > 1 ? (usableBottom - usableTop) / (rows - 1) : 0;

      items.forEach((item, idx) => {
        const c = idx % cols;
        const r = Math.floor(idx / cols);
        const colWidth = (cell - 12) / cols;
        const px = x + 6 + colWidth * (c + 0.5);
        const py = rows === 1 ? y + cell * 0.56 : usableTop + r * rowStep + 4;
        const fill = item.isLagna ? theme.accent : item.isRetro ? theme.retro : theme.text;
        const weight = item.isLagna ? "700" : "600";
        const displayStr = includeDeg && item.deg ? `${item.label} ${item.deg}` : item.label;

        cellsMarkup += `<text x="${px.toFixed(1)}" y="${py.toFixed(1)}" text-anchor="middle" font-size="${fontSize}" font-weight="${weight}" fill="${fill}" font-family="'Noto Sans Sinhala', sans-serif">${escXml(displayStr)}</text>`;
      });
    }
  }

  // Center 2x2 title sanctuary box
  const cx = pad + cell;
  const cy = pad + cell;
  const cSize = cell * 2;
  const titleMain =
    type === "D9"
      ? lang === "si" ? "නවාංශක කේන්දරය" : "NAVAMSHA (D9)"
      : lang === "si" ? "ලග්න කේන්දරය" : "LAGNA CHART (D1)";
  const titleSub =
    type === "D9"
      ? lang === "si" ? "D9 • විවාහ හා ධර්ම බලය" : "Marriage & Inner Strength"
      : lang === "si" ? "D1 • රාශි සටහන" : "Whole-Sign Rashi Chart";
  const lagnaDisplay =
    lang === "si"
      ? `${RASHIS[lagnaSign].si} ලග්නය`
      : `${RASHIS[lagnaSign].en} Lagna`;

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" class="kotu-svg" role="img" aria-label="${escXml(titleMain)}">
  <rect x="0" y="0" width="${size}" height="${size}" rx="8" fill="${theme.bg}"/>
  <rect x="${pad - 3}" y="${pad - 3}" width="${grid + 6}" height="${grid + 6}" rx="4" fill="none" stroke="${theme.border}" stroke-width="2"/>
  ${cellsMarkup}
  <rect x="${cx}" y="${cy}" width="${cSize}" height="${cSize}" fill="${theme.centerBg}" stroke="${theme.border}" stroke-width="1.5"/>
  <rect x="${cx + 6}" y="${cy + 6}" width="${cSize - 12}" height="${cSize - 12}" fill="none" stroke="${theme.borderSoft}" stroke-width="0.9" stroke-dasharray="3 2"/>
  <!-- Small center 8-point emblem -->
  <polygon points="${cx + cSize / 2},${cy + 26} ${cx + cSize / 2 + 4},${cy + 36} ${cx + cSize / 2 + 14},${cy + 40} ${cx + cSize / 2 + 4},${cy + 44} ${cx + cSize / 2},${cy + 54} ${cx + cSize / 2 - 4},${cy + 44} ${cx + cSize / 2 - 14},${cy + 40} ${cx + cSize / 2 - 4},${cy + 36}" fill="${theme.border}" opacity="0.85"/>
  <text x="${cx + cSize / 2}" y="${cy + 86}" text-anchor="middle" font-size="${lang === "si" ? 15 : 14}" font-weight="700" fill="${theme.accent}" font-family="'Noto Sans Sinhala', 'Cinzel', serif">${escXml(titleMain)}</text>
  <text x="${cx + cSize / 2}" y="${cy + 108}" text-anchor="middle" font-size="10.5" fill="${theme.muted}" font-family="'Noto Sans Sinhala', sans-serif">${escXml(titleSub)}</text>
  <line x1="${cx + 38}" y1="${cy + 122}" x2="${cx + cSize - 38}" y2="${cy + 122}" stroke="${theme.borderSoft}" stroke-width="1"/>
  <text x="${cx + cSize / 2}" y="${cy + 143}" text-anchor="middle" font-size="12" font-weight="600" fill="${theme.text}" font-family="'Noto Sans Sinhala', sans-serif">${escXml(lagnaDisplay)}</text>
  <text x="${cx + cSize / 2}" y="${cy + 165}" text-anchor="middle" font-size="9.5" fill="${theme.muted}" font-family="'Noto Sans Sinhala', sans-serif">${escXml(chart.profile.name || (lang === "si" ? "දෛව සැලැස්ම" : "Daiva Blueprint"))}</text>
</svg>`.trim();
}

/**
 * Render Planetary Dignity & Strength Horizontal Bar Chart SVG
 */
export function renderStrengthBarChartSVG(dignities, options = {}) {
  const lang = options.lang === "en" ? "en" : "si";
  const theme = SVG_THEMES[options.theme === "print" ? "print" : "dark"];

  const width = 640;
  const rowH = 34;
  const topPad = 24;
  const height = topPad + PLANET_ORDER.length * rowH + 18;
  const labelW = 108;
  const barX = labelW + 10;
  const barMaxW = 330;

  let rows = "";
  PLANET_ORDER.forEach((pKey, idx) => {
    const d = dignities[pKey];
    const p = PLANETS[pKey];
    const y = topPad + idx * rowH;
    const pLabel = lang === "si" ? `${p.si} (${p.abbrSi})` : p.en;
    const digLabel = lang === "si" ? d.dignitySi : d.dignityEn;
    const vargTag = d.isVargottama ? (lang === "si" ? " ★වර්ගෝත්තම" : " ★Vargottama") : "";
    const barW = Math.max(12, Math.round((d.score / 100) * barMaxW));
    const fill = d.score >= 70 ? theme.barStrong : d.score >= 48 ? theme.barMid : theme.barLow;

    rows += `
      <text x="${labelW}" y="${y + 16}" text-anchor="end" font-size="12" font-weight="600" fill="${theme.text}" font-family="'Noto Sans Sinhala', sans-serif">${escXml(pLabel)}</text>
      <rect x="${barX}" y="${y + 4}" width="${barMaxW}" height="16" rx="8" fill="${theme.barTrack}"/>
      <rect x="${barX}" y="${y + 4}" width="${barW}" height="16" rx="8" fill="${fill}"/>
      <text x="${barX + barMaxW + 12}" y="${y + 16}" font-size="11.5" font-weight="700" fill="${theme.accent}" font-family="'Cinzel', sans-serif">${d.score}%</text>
      <text x="${barX + barMaxW + 54}" y="${y + 16}" font-size="11" fill="${theme.muted}" font-family="'Noto Sans Sinhala', sans-serif">${escXml(digLabel + vargTag)}</text>
    `;
  });

  const title = lang === "si" ? "නවග්‍රහ ශක්ති ප්‍රස්තාරය (0 – 100)" : "Planetary Strength Index (0 – 100)";

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" class="strength-svg" role="img" aria-label="${escXml(title)}">
  <rect x="0" y="0" width="${width}" height="${height}" rx="10" fill="${theme.bg}" stroke="${theme.borderSoft}" stroke-width="1"/>
  <text x="16" y="17" font-size="10.5" font-weight="600" fill="${theme.muted}" font-family="'Noto Sans Sinhala', sans-serif">${escXml(title)}</text>
  ${rows}
</svg>`.trim();
}

/**
 * Render Vimshottari Mahadasha Lifetime Timeline SVG
 */
export function renderDashaTimelineSVG(dasha, activeDasha, options = {}) {
  const lang = options.lang === "en" ? "en" : "si";
  const theme = SVG_THEMES[options.theme === "print" ? "print" : "dark"];

  if (!dasha || !Array.isArray(dasha.periods) || dasha.periods.length === 0) {
    return "";
  }

  const width = 680;
  const height = 148;
  const padX = 18;
  const trackW = width - padX * 2;
  const barY = 56;
  const barH = 38;

  const periods = dasha.periods;
  const totalStart = new Date(periods[0].start).getTime();
  const totalEnd = new Date(periods[periods.length - 1].end).getTime();
  const totalSpan = Math.max(1, totalEnd - totalStart);
  const nowTs = Date.now();
  const nowRatio = Math.max(0, Math.min(1, (nowTs - totalStart) / totalSpan));
  const nowX = padX + nowRatio * trackW;

  const activeLord = activeDasha?.maha?.lord;
  const palette = ["#d4af37", "#6f8fd1", "#b06d54", "#5ea38c", "#c89d46", "#9f7ec9", "#5c7a99", "#8c7258", "#b8798a"];

  let segments = "";
  let xCursor = padX;

  periods.forEach((p, i) => {
    const s = new Date(p.start).getTime();
    const e = new Date(p.end).getTime();
    const segW = Math.max(14, ((e - s) / totalSpan) * trackW);
    const isCurrent = p.lord === activeLord && nowTs >= s && nowTs <= e;
    const pMeta = PLANETS[p.lord];
    const lbl = lang === "si" ? pMeta.si : pMeta.abbrEn;
    const sYear = new Date(s).getUTCFullYear();
    const fill = isCurrent ? theme.activeHighlight : palette[i % palette.length];
    const textFill = isCurrent ? "#080c1a" : "#ffffff";

    segments += `
      <rect x="${xCursor.toFixed(1)}" y="${barY}" width="${Math.max(1, segW - 2).toFixed(1)}" height="${barH}" rx="4" fill="${fill}" opacity="${isCurrent ? "1" : "0.78"}" stroke="${isCurrent ? theme.text : "none"}" stroke-width="${isCurrent ? "1.6" : "0"}"/>
      ${segW > 26 ? `<text x="${(xCursor + segW / 2).toFixed(1)}" y="${barY + 23}" text-anchor="middle" font-size="${segW > 46 ? 11 : 9.5}" font-weight="700" fill="${textFill}" font-family="'Noto Sans Sinhala', sans-serif">${escXml(lbl)}</text>` : ""}
      ${segW > 34 ? `<text x="${(xCursor + 3).toFixed(1)}" y="${barY + barH + 15}" font-size="8.5" fill="${theme.muted}" font-family="'Cinzel', sans-serif">${sYear}</text>` : ""}
    `;
    xCursor += segW;
  });

  const activeMahaText = activeDasha?.maha
    ? (lang === "si"
      ? `වත්මන් දශාව: ${PLANETS[activeDasha.maha.lord].si} මහා දශාව${activeDasha.antar ? ` / ${PLANETS[activeDasha.antar.lord].si} අන්තර් දශාව` : ""}`
      : `Active Now: ${activeDasha.maha.lord} Mahadasha${activeDasha.antar ? ` / ${activeDasha.antar.lord} Antardasha` : ""}`)
    : "";

  const nowTag = lang === "si" ? "අද (Now)" : "Today";

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" class="dasha-timeline-svg" role="img" aria-label="Vimshottari Mahadasha Timeline">
  <rect x="0" y="0" width="${width}" height="${height}" rx="10" fill="${theme.bg}" stroke="${theme.borderSoft}" stroke-width="1"/>
  <text x="${padX}" y="24" font-size="11.5" font-weight="700" fill="${theme.accent}" font-family="'Noto Sans Sinhala', sans-serif">${escXml(activeMahaText)}</text>
  ${segments}
  <!-- Today marker -->
  <line x1="${nowX.toFixed(1)}" y1="${barY - 12}" x2="${nowX.toFixed(1)}" y2="${barY + barH + 6}" stroke="${theme.accent}" stroke-width="2" stroke-dasharray="3 2"/>
  <circle cx="${nowX.toFixed(1)}" cy="${barY - 12}" r="4" fill="${theme.accent}"/>
  <text x="${Math.min(width - 54, Math.max(36, nowX)).toFixed(1)}" y="${barY - 19}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${theme.accent}" font-family="'Noto Sans Sinhala', sans-serif">${escXml(nowTag)}</text>
  <text x="${padX}" y="${height - 12}" font-size="9" fill="${theme.muted}" font-family="'Noto Sans Sinhala', sans-serif">${lang === "si" ? "විංශෝත්තරී 120 වසරක මහා දශා චක්‍රය (365.25 දින සම්මතය)" : "120-Year Vimshottari Mahadasha Cycle (365.25-day Sidereal Standard)"}</text>
</svg>`.trim();
}

/**
 * Sacred Geometric Mandala SVG for Page 1 Luxury Cover
 */
export function renderCoverMandalaSVG(themeName = "print") {
  const c = themeName === "dark" ? "#d4af37" : "#9a7716";
  const soft = themeName === "dark" ? "#f0d77b" : "#c9a53b";
  let spokes = "";
  for (let i = 0; i < 12; i++) {
    const angle = (i * 30 * Math.PI) / 180;
    const x1 = 100 + Math.cos(angle) * 32;
    const y1 = 100 + Math.sin(angle) * 32;
    const x2 = 100 + Math.cos(angle) * 86;
    const y2 = 100 + Math.sin(angle) * 86;
    spokes += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${soft}" stroke-width="0.8" opacity="0.55"/>`;
  }
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="160" height="160" class="cover-mandala" aria-hidden="true">
  <circle cx="100" cy="100" r="92" fill="none" stroke="${c}" stroke-width="1.2" opacity="0.7"/>
  <circle cx="100" cy="100" r="84" fill="none" stroke="${soft}" stroke-width="0.7" stroke-dasharray="4 3"/>
  <circle cx="100" cy="100" r="56" fill="none" stroke="${c}" stroke-width="1" opacity="0.65"/>
  <circle cx="100" cy="100" r="32" fill="none" stroke="${c}" stroke-width="1.2"/>
  ${spokes}
  <polygon points="100,22 114,72 155,45 128,86 178,100 128,114 155,155 114,128 100,178 86,128 45,155 72,114 22,100 72,86 45,45 86,72" fill="none" stroke="${c}" stroke-width="1.35"/>
  <polygon points="100,66 134,100 100,134 66,100" fill="none" stroke="${c}" stroke-width="1.4"/>
  <circle cx="100" cy="100" r="7" fill="${c}"/>
</svg>`.trim();
}
