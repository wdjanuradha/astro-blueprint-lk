/**
 * Complete 12-Chapter, 24-Page A4 Printable Report HTML & SVG Assembler
 * Generates vector-crisp Sinhala Unicode & English sheets for report.html
 */
import { CONFIG } from "../config.js";
import {
  RASHIS,
  PLANETS,
  PLANET_ORDER,
  NAKSHATRAS,
  HOUSES,
  CHAPTER_LIST,
  rashiName,
  planetName,
  nakshatraName
} from "./i18n-si-en.js";
import { formatDeg, formatDateYMD } from "./astro-engine.js";
import {
  renderKotuChartSVG,
  renderStrengthBarChartSVG,
  renderDashaTimelineSVG,
  renderCoverMandalaSVG
} from "./chart-svg.js";
import {
  LAGNA_SI,
  MOON_RASHI_SI,
  NAKSHATRA_SOUL_SI,
  ATMAKARAKA_SI,
  RAHU_KETU_AXIS_SI,
  PLANET_DEEP_SI
} from "./interpretations-si.js";
import {
  LAGNA_EN,
  MOON_RASHI_EN,
  NAKSHATRA_SOUL_EN,
  ATMAKARAKA_EN,
  RAHU_KETU_AXIS_EN,
  PLANET_DEEP_EN
} from "./interpretations-en.js";
import { getTempPhoto } from "./storage.js";

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderStars(count) {
  const filled = "★".repeat(Math.max(1, Math.min(5, count)));
  const empty = "☆".repeat(Math.max(0, 5 - count));
  return `<span class="star-meter" aria-label="${count} out of 5 stars">${filled}<span class="star-empty">${empty}</span></span>`;
}

const TOC_PAGES = [4, 6, 8, 10, 12, 14, 16, 17, 19, 21, 22, 24];

export function buildFullReportHTML(record, options = {}) {
  const lang = options.lang === "en" ? "en" : "si";
  const svgTheme = options.theme === "dark" ? "dark" : "print";
  const { chart, analysis, id } = record;
  const P = chart.profile;
  const B = chart.bodies;
  const D = analysis.dignities;
  const K = analysis.karakas;

  const isSi = lang === "si";
  const lagnaLib = isSi ? LAGNA_SI : LAGNA_EN;
  const moonLib = isSi ? MOON_RASHI_SI : MOON_RASHI_EN;
  const nakLib = isSi ? NAKSHATRA_SOUL_SI : NAKSHATRA_SOUL_EN;
  const akLib = isSi ? ATMAKARAKA_SI : ATMAKARAKA_EN;
  const rkLib = isSi ? RAHU_KETU_AXIS_SI : RAHU_KETU_AXIS_EN;
  const plLib = isSi ? PLANET_DEEP_SI : PLANET_DEEP_EN;

  const lagnaInfo = lagnaLib[chart.lagna.sign];
  const d9LagnaInfo = lagnaLib[chart.lagna.d9];
  const nakMeta = NAKSHATRAS[chart.nakshatra];
  const akInfo = akLib[K.atmakaraka.key] || akLib.Sun;
  const rkKey = `${K.rahuHouse}-${K.ketuHouse}`;
  const rkText = rkLib[rkKey] || rkLib["1-7"];

  const clientName = P.name || (isSi ? "ජන්ම හිමිකරු" : "Valued Native");
  const placeName = isSi ? P.placeNameSi : P.placeNameEn;
  const genDateStr = formatDateYMD(chart.generatedAt, lang);
  const totalPages = 24;

  const sheetHeader = (sectionTitle) => `
    <header class="sheet-header">
      <span class="sh-brand">${esc(CONFIG.APP_NAME_SI)} • ${esc(CONFIG.APP_NAME_EN)}</span>
      <span class="sh-client">${esc(clientName)} — ${esc(sectionTitle)}</span>
    </header>
  `;

  const sheetFooter = (pageNum, label) => `
    <footer class="sheet-footer">
      <span>${esc(label)}</span>
      <span class="sf-page">${isSi ? `පිටුව ${pageNum} / ${totalPages}` : `Page ${pageNum} of ${totalPages}`}</span>
      <span>${esc(CONFIG.APP_NAME_EN)} • ${esc(id || "")}</span>
    </footer>
  `;

  const wrapSheet = (pageNum, sectionLabel, bodyHtml, extraClass = "") => `
    <section class="report-sheet ${pageNum > 1 ? "page-break" : ""} ${extraClass}" data-page="${pageNum}">
      <div class="sheet-frame">
        ${pageNum > 1 ? sheetHeader(sectionLabel) : ""}
        <div class="sheet-body">${bodyHtml}</div>
        ${pageNum > 1 ? sheetFooter(pageNum, sectionLabel) : ""}
      </div>
    </section>
  `;

  // SVGs
  const d1Svg = renderKotuChartSVG(chart, { type: "D1", lang, theme: svgTheme });
  const d9Svg = renderKotuChartSVG(chart, { type: "D9", lang, theme: svgTheme });
  const strengthSvg = renderStrengthBarChartSVG(D, { lang, theme: svgTheme });
  const dashaSvg = !chart.dashaUnavailable
    ? renderDashaTimelineSVG(chart.dasha, analysis.activeDasha, { lang, theme: svgTheme })
    : "";
  const coverMandala = renderCoverMandalaSVG(svgTheme);

  const pages = [];

  // =========================================================================
  // PAGE 1: LUXURY COVER PAGE
  // =========================================================================
  const tzBadgeHtml = P.tzInfo?.isHistoricalShift
    ? `<div class="notice-pill notice-info">${esc(isSi ? P.tzInfo.badgeSi : P.tzInfo.badgeEn)}</div>`
    : "";
  const unknownTimeBadge = P.timeUnknown
    ? `<div class="notice-pill notice-warn">${esc(isSi ? "සැලකිය යුතුයි: නිවැරදි උපන් වේලාව නොදන්නා බැවින් දහවල් 12:00 පදනම් කර ගණනය කර ඇත." : "Accuracy Notice: Exact birth time unknown — computed with 12:00 noon fallback.")}</div>`
    : "";

  const coverHtml = `
    <div class="cover-layout">
      <div class="cover-ornament-top">✦ ◈ ✦</div>
      <div class="cover-kicker">${isSi ? "විශ්වීය වෛදික ජ්‍යෝතිෂ ජීවන සැලැස්ම" : "SACRED SRI LANKAN VEDIC ASTROLOGY REPORT"}</div>
      <h1 class="cover-title-si">${esc(CONFIG.APP_NAME_SI)}</h1>
      <div class="cover-title-en">${esc(CONFIG.APP_NAME_EN)}</div>
      <p class="cover-tagline">${esc(isSi ? CONFIG.TAGLINE_SI : CONFIG.TAGLINE_EN)}</p>

      <div class="cover-mandala-wrap">${coverMandala}</div>

      <div class="cover-client-card no-break">
        <div class="cover-for-label">${isSi ? "විශේෂයෙන් සකස් කරන ලද්දේ" : "PREPARED EXCLUSIVELY FOR"}</div>
        <div class="cover-client-name">${esc(clientName)}</div>
        <div class="cover-meta-grid">
          <div><strong>${isSi ? "උපන් දිනය" : "Birth Date"}:</strong> ${esc(P.dob || "—")}</div>
          <div><strong>${isSi ? "උපන් වේලාව" : "Birth Time"}:</strong> ${esc(P.timeUnknown ? (isSi ? "12:00 (නොදනී)" : "12:00 (Unknown)") : (P.tob || "—"))}</div>
          <div><strong>${isSi ? "උපන් ස්ථානය" : "Birth Place"}:</strong> ${esc(placeName)}</div>
          <div><strong>${isSi ? "වේලා කලාපය" : "Timezone"}:</strong> ${esc(P.tzInfo?.offsetLabel || "UTC+05:30")}</div>
        </div>
        ${tzBadgeHtml}
        ${unknownTimeBadge}
      </div>

      <div class="cover-kpi-row">
        <div class="cover-kpi">
          <span>${isSi ? "ලග්නය" : "Lagna"}</span>
          <strong>${esc(rashiName(chart.lagna.sign, lang))}</strong>
        </div>
        <div class="cover-kpi">
          <span>${isSi ? "චන්ද්‍ර රාශිය" : "Moon Rashi"}</span>
          <strong>${esc(rashiName(chart.rashi, lang))}</strong>
        </div>
        <div class="cover-kpi">
          <span>${isSi ? "ජන්ම නැකත" : "Nakshatra"}</span>
          <strong>${esc(nakshatraName(chart.nakshatra, lang))} (${isSi ? `පාද ${chart.pada}` : `Pada ${chart.pada}`})</strong>
        </div>
      </div>

      <div class="cover-footer-meta">
        <span>${isSi ? "වාර්තා අංකය" : "Report ID"}: ${esc(id || "DB-001")}</span>
        <span>•</span>
        <span>${isSi ? "සකස් කළ දිනය" : "Generated"}: ${esc(genDateStr)}</span>
        <span>•</span>
        <span>${isSi ? "ලාහිරි අයනාංශය" : "Lahiri Sidereal"}</span>
      </div>
    </div>
  `;
  pages.push(wrapSheet(1, isSi ? "පිටකවරය" : "Cover", coverHtml, "cover-sheet"));

  // =========================================================================
  // PAGE 2: TABLE OF CONTENTS & BIRTH PANCHANG + OPTIONAL MODE B PHOTOS
  // =========================================================================
  const lagnaPhotoUrl = getTempPhoto(chart.photos?.lagnaPhotoKey);
  const navamsaPhotoUrl = getTempPhoto(chart.photos?.navamsaPhotoKey);

  const tocRows = CHAPTER_LIST.map(
    (ch, idx) => `
      <div class="toc-item">
        <span class="toc-num">${String(ch.num).padStart(2, "0")}</span>
        <span class="toc-title">${esc(isSi ? ch.si : ch.en)}</span>
        <span class="toc-dots"></span>
        <span class="toc-pg">${isSi ? `පිටුව ${TOC_PAGES[idx]}` : `p. ${TOC_PAGES[idx]}`}</span>
      </div>
    `
  ).join("");

  const photosBlock =
    lagnaPhotoUrl || navamsaPhotoUrl
      ? `
      <div class="report-card no-break">
        <h3>${isSi ? "අමුණන ලද කේන්දර පිටපත් ඡායාරූප" : "Attached Original Horoscope Photos"}</h3>
        <div class="photo-embed-grid">
          ${lagnaPhotoUrl ? `<figure><img src="${lagnaPhotoUrl}" alt="Lagna Chart Photo"/><figcaption>${isSi ? "ලග්න කේන්දර පිටපත" : "Lagna Chart Copy"}</figcaption></figure>` : ""}
          ${navamsaPhotoUrl ? `<figure><img src="${navamsaPhotoUrl}" alt="Navamsha Chart Photo"/><figcaption>${isSi ? "නවාංශක කේන්දර පිටපත" : "Navamsha Chart Copy"}</figcaption></figure>` : ""}
        </div>
      </div>`
      : "";

  const page2Html = `
    <div class="chapter-banner">
      <div class="cb-kicker">${isSi ? "වාර්තා අන්තර්ගතය සහ පංචාංගය" : "CONTENTS & BIRTH PANCHANG"}</div>
      <h2>${isSi ? "පටුන සහ ජන්ම පංචාංග සාරාංශය" : "Table of Contents & Birth Panchang"}</h2>
    </div>

    <div class="report-card no-break">
      <h3>${isSi ? "සම්පූර්ණ පරිච්ඡේද 12 පටුන" : "12 Sacred Chapters Overview"}</h3>
      <div class="toc-list">${tocRows}</div>
    </div>

    <div class="report-card no-break">
      <h3>${isSi ? "උපන් දින පංචාංග විස්තරය" : "Birth Day Panchang Details"}</h3>
      <div class="kv-grid-3">
        <div class="kv-box"><span>${isSi ? "දිනය / වර" : "Weekday"}</span><strong>${esc(isSi ? chart.panchang.weekday.si : chart.panchang.weekday.en)}</strong></div>
        <div class="kv-box"><span>${isSi ? "තිථිය" : "Tithi"}</span><strong>${esc(isSi ? chart.panchang.tithi.si : chart.panchang.tithi.en)}</strong></div>
        <div class="kv-box"><span>${isSi ? "නැකත / පාදය" : "Nakshatra / Pada"}</span><strong>${esc(nakshatraName(chart.nakshatra, lang))} — ${chart.pada}</strong></div>
        <div class="kv-box"><span>${isSi ? "නිත්‍ය යෝගය" : "Yoga"}</span><strong>${esc(isSi ? chart.panchang.yoga.si : chart.panchang.yoga.en)}</strong></div>
        <div class="kv-box"><span>${isSi ? "කරණය" : "Karana"}</span><strong>${esc(isSi ? chart.panchang.karana.si : chart.panchang.karana.en)}</strong></div>
        <div class="kv-box"><span>${isSi ? "ගණ / නැකැත් වෘක්ෂය" : "Gana / Sacred Tree"}</span><strong>${esc(isSi ? `${nakMeta.ganaSi} • ${nakMeta.treeSi}` : `${nakMeta.ganaEn} • ${nakMeta.treeEn}`)}</strong></div>
        <div class="kv-box"><span>${isSi ? "සූර්ය උදාව" : "Sunrise"}</span><strong>${esc(chart.panchang.sunrise)}</strong></div>
        <div class="kv-box"><span>${isSi ? "සූර්ය බැසීම" : "Sunset"}</span><strong>${esc(chart.panchang.sunset)}</strong></div>
        <div class="kv-box"><span>${isSi ? "ලාහිරි අයනාංශය" : "Lahiri Ayanamsa"}</span><strong>${chart.ayanamsa.toFixed(2)}° (${P.nodeMode === "true" ? "True" : "Mean"})</strong></div>
      </div>
    </div>

    ${photosBlock}
  `;
  pages.push(wrapSheet(2, isSi ? "පටුන & පංචාංගය" : "Contents & Panchang", page2Html));

  // =========================================================================
  // PAGE 3: D1 & D9 KOTU CHARTS + PLANETARY EPHEMERIS TABLE
  // =========================================================================
  const ephemerisRows = [
    `<tr>
      <td><strong>${isSi ? "ලග්නය (ල)" : "Lagna (Asc)"}</strong></td>
      <td>${esc(rashiName(chart.lagna.sign, lang))}</td>
      <td>1</td>
      <td>${B.Sun.isManualApprox ? "—" : esc(formatDeg(chart.lagna.degInSign))}</td>
      <td>${esc(nakshatraName(chart.lagna.nak, lang))} (${chart.lagna.pada})</td>
      <td>${esc(rashiName(chart.lagna.d9, lang))}</td>
      <td>—</td>
    </tr>`,
    ...PLANET_ORDER.map((k) => {
      const b = B[k];
      const d = D[k];
      const statusTags = [];
      if (d.isRetroActive) statusTags.push(isSi ? "වක්‍ර" : "Retro");
      if (d.isCombust) statusTags.push(isSi ? "අස්ත" : "Combust");
      if (d.isVargottama) statusTags.push(isSi ? "වර්ගෝත්තම" : "Vargottama");
      return `<tr>
        <td><strong>${esc(planetName(k, lang))}</strong> (${esc(isSi ? PLANETS[k].abbrSi : PLANETS[k].abbrEn)})</td>
        <td>${esc(rashiName(b.sign, lang))}</td>
        <td>${b.house}</td>
        <td>${b.isManualApprox ? "—" : esc(formatDeg(b.degInSign))}</td>
        <td>${esc(nakshatraName(b.nak, lang))} (${b.pada})</td>
        <td>${esc(rashiName(b.d9, lang))}</td>
        <td><span class="dig-pill dig-${d.dignity}">${esc(isSi ? d.dignitySi : d.dignityEn)}</span>${statusTags.length ? ` <small class="tag-inline">${esc(statusTags.join(", "))}</small>` : ""}</td>
      </tr>`;
    })
  ].join("");

  const page3Html = `
    <div class="chapter-banner">
      <div class="cb-kicker">${isSi ? "කොටු කේන්දර සහ ග්‍රහ ස්ඵුට" : "KOTU CHARTS & SIDEREAL EPHEMERIS"}</div>
      <h2>${isSi ? "ලග්න හා නවාංශක කේන්දර සටහන්" : "Lagna (D1) & Navamsha (D9) Charts"}</h2>
    </div>

    <div class="charts-duo no-break">
      <div class="chart-box">${d1Svg}</div>
      <div class="chart-box">${d9Svg}</div>
    </div>

    <div class="report-card no-break">
      <h3>${isSi ? "සම්පූර්ණ ග්‍රහ පිහිටීම් වගුව (Lahiri Ayanamsa)" : "Complete Planetary Position Table"}</h3>
      <table class="data-table">
        <thead>
          <tr>
            <th>${isSi ? "ග්‍රහයා" : "Planet"}</th>
            <th>${isSi ? "රාශිය (D1)" : "Sign (D1)"}</th>
            <th>${isSi ? "භාවය" : "House"}</th>
            <th>${isSi ? "අංශක" : "Degree"}</th>
            <th>${isSi ? "නැකත (පාද)" : "Nakshatra"}</th>
            <th>${isSi ? "නවාංශක (D9)" : "Navamsha"}</th>
            <th>${isSi ? "තත්ත්වය / බලය" : "Dignity & Status"}</th>
          </tr>
        </thead>
        <tbody>${ephemerisRows}</tbody>
      </table>
    </div>
  `;
  pages.push(wrapSheet(3, isSi ? "කේන්දර සටහන්" : "Charts & Ephemeris", page3Html));

  // =========================================================================
  // PAGES 4–5: CHAPTER 1 — SOUL PURPOSE & ATMAKARAKA
  // =========================================================================
  const ch1Page4 = `
    <div class="chapter-banner">
      <div class="cb-kicker">${isSi ? "පරිච්ඡේදය 01" : "CHAPTER 01"}</div>
      <h2>${esc(isSi ? CHAPTER_LIST[0].si : CHAPTER_LIST[0].en)}</h2>
    </div>

    <div class="callout-gold no-break">
      <div class="callout-label">${isSi ? "ඔබේ ආත්මකාරක ග්‍රහයා (Atmakaraka)" : "Your Soul Significator (Atmakaraka)"}</div>
      <h3>${esc(akInfo.title)}</h3>
      <p>${esc(akInfo.meaning)}</p>
      <div class="meta-strip">
        <span><strong>${isSi ? "ග්‍රහයා" : "Planet"}:</strong> ${esc(planetName(K.atmakaraka.key, lang))}</span>
        <span><strong>${isSi ? "අංශකය" : "Degree"}:</strong> ${K.isApprox ? "—" : esc(formatDeg(K.atmakaraka.degInSign))}</span>
        <span><strong>${isSi ? "භාවය" : "House"}:</strong> ${K.atmakaraka.house} (${esc(rashiName(K.atmakaraka.sign, lang))})</span>
        <span><strong>${isSi ? "කාරකාංශ (D9)" : "Karakamsha (D9)"}:</strong> ${esc(rashiName(K.atmakaraka.d9, lang))}</span>
      </div>
    </div>

    <div class="report-card no-break">
      <h3>${isSi ? `අමාත්‍යකාරක ග්‍රහයා — ${planetName(K.amatyakaraka.key, lang)} (වෘත්තීය හා මගපෙන්වන ශක්තිය)` : `Amatyakaraka — ${K.amatyakaraka.key} (Career & Mind Counselor)`}</h3>
      <p>${isSi
        ? `ඔබේ ජන්ම පත්‍රයේ දෙවැනි වැඩිම අංශක හිමි අමාත්‍යකාරක ග්‍රහයා වන්නේ <strong>${planetName(K.amatyakaraka.key, "si")}</strong> (${K.amatyakaraka.house} වැනි භාවයේ — ${rashiName(K.amatyakaraka.sign, "si")} රාශියේ) ය. ආත්මකාරක ග්‍රහයා ඔබේ ආත්මීය අරමුණ පෙන්වන අතර, අමාත්‍යකාරක ග්‍රහයා එම අරමුණ ලෞකික වෘත්තිය සහ ජීවන ක්‍රියාකාරකම් හරහා සාක්ෂාත් කරගන්නා ආකාරය මෙහෙයවයි. ${plLib[K.amatyakaraka.key].role} වන මෙම ග්‍රහයාගේ ගුණාංග ඔබේ වෘත්තීය තේරීම්වලට එක්කර ගැනීමෙන් ඉහළ තෘප්තියක් ලැබේ.`
        : `Your Amatyakaraka (second-highest degree planet) is <strong>${K.amatyakaraka.key}</strong> in House ${K.amatyakaraka.house} (${rashiName(K.amatyakaraka.sign, "en")}). While your Atmakaraka defines your soul's overarching evolution, your Amatyakaraka serves as the prime minister guiding your vocation, skills, and daily craft (${plLib[K.amatyakaraka.key].role}).`
      }</p>
    </div>

    <div class="report-card no-break">
      <h3>${isSi ? `ජන්ම නැකැත් ආත්ම සැලැස්ම — ${nakMeta.si} නැකත (පාදය ${chart.pada})` : `Birth Nakshatra Soul Blueprint — ${nakMeta.en} (Pada ${chart.pada})`}</h3>
      <p>${esc(nakLib[chart.nakshatra])}</p>
      <div class="kv-grid-3 mt-sm">
        <div class="kv-box"><span>${isSi ? "නැකැත් අධිපති" : "Nakshatra Lord"}</span><strong>${esc(planetName(nakMeta.lord, lang))}</strong></div>
        <div class="kv-box"><span>${isSi ? "සංකේතය" : "Symbol"}</span><strong>${esc(isSi ? nakMeta.symbolSi : nakMeta.symbolEn)}</strong></div>
        <div class="kv-box"><span>${isSi ? "ගණය" : "Gana"}</span><strong>${esc(isSi ? nakMeta.ganaSi : nakMeta.ganaEn)}</strong></div>
      </div>
    </div>
  `;
  pages.push(wrapSheet(4, isSi ? "පරිච්ඡේදය 1: ආත්මයේ අරමුණ" : "Ch 1: Soul Purpose", ch1Page4));

  const ch1Page5 = `
    <div class="chapter-sub-header">
      <span>${isSi ? "පරිච්ඡේදය 01 (ඉතිරි කොටස)" : "CHAPTER 01 (CONTINUED)"}</span>
      <h3>${isSi ? "රාහු – කේතු කර්ම අක්ෂය සහ ආධ්‍යාත්මික වර්ධනය" : "Rahu–Ketu Karmic Axis & Spiritual Evolution"}</h3>
    </div>

    <div class="report-card no-break">
      <h3>${isSi ? `රාහු ${K.rahuHouse} වැනි භාවයේ ↔ කේතු ${K.ketuHouse} වැනි භාවයේ` : `Rahu in House ${K.rahuHouse} ↔ Ketu in House ${K.ketuHouse}`}</h3>
      <p>${esc(rkText)}</p>
      <div class="two-col-mini mt-sm">
        <div class="mini-box">
          <h4>${isSi ? "රාහු — මෙම ජීවිතයේ වර්ධන දිශාව" : "Rahu — Growth Frontier"}</h4>
          <p>${isSi
            ? `${HOUSES[K.rahuHouse - 1].si} තුළ (${rashiName(B.Rahu.sign, "si")} රාශියේ) පිහිටි රාහු ඔබව <strong>${HOUSES[K.rahuHouse - 1].themeSi}</strong> යන ක්ෂේත්‍රයන්හි නව අත්දැකීම්, ධෛර්යවන්ත අත්හදාබැලීම් සහ ලෞකික වර්ධනය වෙත යොමු කරයි.`
            : `Positioned in ${HOUSES[K.rahuHouse - 1].en} (${rashiName(B.Rahu.sign, "en")}), Rahu invites bold expansion in <strong>${HOUSES[K.rahuHouse - 1].themeEn}</strong>.`
          }</p>
        </div>
        <div class="mini-box">
          <h4>${isSi ? "කේතු — පෙර පින හා නිසග හැකියාව" : "Ketu — Innate Past Mastery"}</h4>
          <p>${isSi
            ? `${HOUSES[K.ketuHouse - 1].si} තුළ (${rashiName(B.Ketu.sign, "si")} රාශියේ) පිහිටි කේතු ඔබට <strong>${HOUSES[K.ketuHouse - 1].themeSi}</strong> පිළිබඳ නිසග ප්‍රඥාවක් ලබා දෙන අතර අනවශ්‍ය ඇලීම්වලින් නිදහස් වීමට උගන්වයි.`
            : `Positioned in ${HOUSES[K.ketuHouse - 1].en} (${rashiName(B.Ketu.sign, "en")}), Ketu holds innate instincts around <strong>${HOUSES[K.ketuHouse - 1].themeEn}</strong> and teaches wise detachment.`
          }</p>
        </div>
      </div>
    </div>

    <div class="report-card no-break">
      <h3>${isSi ? "කාරකාංශ (D9 ආත්මකාරක) රහස සහ ජීවිත සාරාංශය" : "Karakamsha (D9 Atmakaraka) & Soul Guidance"}</h3>
      <p>${isSi
        ? `ඔබේ ආත්මකාරක ග්‍රහයා නවාංශකයේ <strong>${rashiName(K.atmakaraka.d9, "si")}</strong> රාශියේ පිහිටීම (කාරකාංශය) ඔබේ හදවතේ සැබෑම අභ්‍යන්තර අභිලාෂය හෙළි කරයි. ${lagnaLib[K.atmakaraka.d9].d9Note}`
        : `Your Atmakaraka sits in <strong>${rashiName(K.atmakaraka.d9, "en")}</strong> in the D9 Navamsha (your Karakamsha), revealing your deepest inner compass: ${lagnaLib[K.atmakaraka.d9].d9Note}`
      }</p>
      <ul class="bullet-gold mt-sm">
        <li>${isSi ? "ඔබේ ආත්මීය ශක්තිය වැඩිම වන්නේ බාහිර තරඟයට වඩා ඔබේ සත්‍ය ප්‍රතිපත්ති අනුව ජීවත් වන විටය." : "Your highest alignment emerges when daily action honors personal integrity over external comparison."}</li>
        <li>${isSi ? `නැකැත් වෘක්ෂය (${nakMeta.treeSi}) සුරැකීම හා සොබාදහම සමඟ සම්බන්ධ වීම සාම්ප්‍රදායිකව ජීව ශක්තිය වර්ධනය කරයි.` : `Connecting with nature and honoring your Nakshatra sacred tree (${nakMeta.treeEn}) traditionally nurtures inner vitality.`}</li>
        <li>${isSi ? `වත්මන් ජීවන අදියරේදී රාහුගේ අභිලාෂය සහ කේතුගේ ප්‍රඥාව සමබර කරගැනීම සැබෑ සැනසීම ගෙන එයි.` : "Balancing Rahu's worldly ambition with Ketu's quiet discernment creates durable peace."}</li>
      </ul>
    </div>
  `;
  pages.push(wrapSheet(5, isSi ? "පරිච්ඡේදය 1: කර්ම අක්ෂය" : "Ch 1: Karmic Axis", ch1Page5));

  // =========================================================================
  // PAGES 6–7: CHAPTER 2 — LAGNA PERSONALITY & LIFE TRAJECTORY
  // =========================================================================
  const l1Key = analysis.houseLords.h1;
  const l1Body = B[l1Key];
  const l1Dig = D[l1Key];

  const ch2Page6 = `
    <div class="chapter-banner">
      <div class="cb-kicker">${isSi ? "පරිච්ඡේදය 02" : "CHAPTER 02"}</div>
      <h2>${esc(isSi ? CHAPTER_LIST[1].si : CHAPTER_LIST[1].en)}</h2>
    </div>

    <div class="callout-gold no-break">
      <h3>${esc(lagnaInfo.title)}</h3>
      <p>${esc(lagnaInfo.personality)}</p>
    </div>

    <div class="report-card no-break">
      <h3>${isSi ? `ලග්නාධිපති පිහිටීම — ${planetName(l1Key, "si")} (${l1Body.house} වැනි භාවයේ)` : `Lagna Lord Placement — ${l1Key} in House ${l1Body.house}`}</h3>
      <p>${isSi
        ? `ඔබේ ලග්නාධිපති <strong>${planetName(l1Key, "si")}</strong> ග්‍රහයා ${rashiName(l1Body.sign, "si")} රාශියේ <strong>${HOUSES[l1Body.house - 1].si}</strong> තුළ <strong>${l1Dig.dignitySi}</strong> (${l1Dig.score}/100) තත්ත්වයෙන් පිහිටා ඇත. මෙයින් පෙන්නුම් කරන්නේ ඔබේ ජීවිතයේ ප්‍රධාන ශක්තිය සහ අවධානය ස්වභාවිකවම <strong>${HOUSES[l1Body.house - 1].themeSi}</strong> යන අංශ වෙත යොමු වන බවයි. ${l1Dig.score >= 65 ? "ලග්නාධිපති බලවත් වීම ජීවිතය පුරාම ආරක්ෂාව, ආත්ම ශක්තිය සහ අභියෝග ජයගැනීමේ හැකියාව තහවුරු කරයි." : "ලග්නාධිපති ශක්තිය වර්ධනය කරගැනීමට ක්‍රමවත් දිනචර්යාව, අධිෂ්ඨානය සහ පරිච්ඡේදය 11 හි දක්වා ඇති ශාන්තිකර්ම අනුගමනය කිරීම ඉතා ප්‍රයෝජනවත් වේ."}`
        : `Your Lagna Lord <strong>${l1Key}</strong> occupies <strong>${HOUSES[l1Body.house - 1].en}</strong> (${rashiName(l1Body.sign, "en")}) in <strong>${l1Dig.dignityEn}</strong> dignity (${l1Dig.score}/100). This channels your primary life energy toward <strong>${HOUSES[l1Body.house - 1].themeEn}</strong>. ${l1Dig.score >= 65 ? "A well-fortified Ascendant ruler protects resilience, vitality, and steady self-actualization." : "Cultivating steady daily habits and applying the Lagna-lord remedies in Chapter 11 significantly strengthens life momentum."}`
      }</p>
    </div>

    <div class="two-col-cards no-break">
      <div class="report-card">
        <h3>${isSi ? "ඔබේ ප්‍රධාන ශක්තීන්" : "Core Strengths"}</h3>
        <p>${esc(lagnaInfo.strengths)}</p>
      </div>
      <div class="report-card">
        <h3>${isSi ? "අවධානය යොමු කළ යුතු දුර්වලතා" : "Blind Spots to Watch"}</h3>
        <p>${esc(lagnaInfo.blindSpots)}</p>
      </div>
    </div>
  `;
  pages.push(wrapSheet(6, isSi ? "පරිච්ඡේදය 2: ලග්න පෞරුෂය" : "Ch 2: Lagna Personality", ch2Page6));

  const ch2Page7 = `
    <div class="chapter-sub-header">
      <span>${isSi ? "පරිච්ඡේදය 02 (ඉතිරි කොටස)" : "CHAPTER 02 (CONTINUED)"}</span>
      <h3>${isSi ? "චන්ද්‍ර මනස, රවි අනන්‍යතාව සහ තීරණ ගැනීමේ රටාව" : "Moon Emotional Core, Sun Identity & Decision Style"}</h3>
    </div>

    <div class="report-card no-break">
      <h3>${isSi ? `චන්ද්‍ර රාශිය — ${rashiName(chart.rashi, "si")} (${B.Moon.house} වැනි භාවය)` : `Moon Emotional Core — ${rashiName(chart.rashi, "en")} (House ${B.Moon.house})`}</h3>
      <p>${esc(moonLib[chart.rashi])}</p>
      <p class="mt-xs">${isSi
        ? `චන්ද්‍රයා ${B.Moon.house} වැනි භාවයේ (${D.Moon.dignitySi}, බලය ${D.Moon.score}/100) සිටීම නිසා ඔබේ මානසික තෘප්තිය <strong>${HOUSES[B.Moon.house - 1].themeSi}</strong> සමඟ සෘජුව බැඳී පවතී.`
        : `With the Moon in House ${B.Moon.house} (${D.Moon.dignityEn}, strength ${D.Moon.score}/100), emotional fulfillment closely tracks <strong>${HOUSES[B.Moon.house - 1].themeEn}</strong>.`
      }</p>
    </div>

    <div class="report-card no-break">
      <h3>${isSi ? `රවි අනන්‍යතාව — ${rashiName(B.Sun.sign, "si")} (${B.Sun.house} වැනි භාවය)` : `Sun Core Identity — ${rashiName(B.Sun.sign, "en")} (House ${B.Sun.house})`}</h3>
      <p>${esc(D.Sun.score >= 68 ? plLib.Sun.strong : D.Sun.score >= 46 ? plLib.Sun.moderate : plLib.Sun.weak)}</p>
      <p class="mt-xs">${isSi
        ? `රවි ${B.Sun.house} වැනි භාවයේ පිහිටීම ඔබට <strong>${HOUSES[B.Sun.house - 1].themeSi}</strong> තුළින් ආත්ම අභිමානය හා සමාජ පිළිගැනීම ගොඩනගා ගැනීමට මග පාදයි.`
        : `Sun in House ${B.Sun.house} directs your pride, visibility, and authority toward <strong>${HOUSES[B.Sun.house - 1].themeEn}</strong>.`
      }</p>
    </div>

    <div class="callout-soft no-break">
      <h3>${isSi ? "තීරණ ගැනීමේ රටාව සහ ජීවන උපදේශය" : "Decision-Making Style & Practical Guidance"}</h3>
      <p>${esc(lagnaInfo.decisionStyle)}</p>
    </div>
  `;
  pages.push(wrapSheet(7, isSi ? "පරිච්ඡේදය 2: මනස හා අනන්‍යතාව" : "Ch 2: Mind & Identity", ch2Page7));

  // =========================================================================
  // PAGES 8–9: CHAPTER 3 — PLANETARY DIGNITIES & STRENGTH MATRIX
  // =========================================================================
  const renderPlanetCard = (k) => {
    const b = B[k];
    const d = D[k];
    const pl = plLib[k];
    const tierText = d.score >= 68 ? pl.strong : d.score >= 46 ? pl.moderate : pl.weak;
    const ruledStr = d.ruledHouses.length
      ? (isSi ? `අධිපති භාව: ${d.ruledHouses.join(", ")}` : `Rules Houses: ${d.ruledHouses.join(", ")}`)
      : (isSi ? "ඡායා ග්‍රහයා" : "Lunar Node");
    return `
      <div class="planet-detail-card no-break">
        <div class="pdc-top">
          <strong>${esc(planetName(k, lang))} (${esc(rashiName(b.sign, lang))} • ${isSi ? `${b.house} වැන්න` : `H${b.house}`})</strong>
          <span class="dig-pill dig-${d.dignity}">${esc(isSi ? d.dignitySi : d.dignityEn)} • ${d.score}%</span>
        </div>
        <div class="pdc-meta">${esc(pl.role)} • ${esc(ruledStr)}${d.isVargottama ? (isSi ? " • ★ වර්ගෝත්තම" : " • ★ Vargottama") : ""}${d.isRetroActive ? (isSi ? " • වක්‍ර" : " • Retrograde") : ""}</div>
        <p>${esc(tierText)}</p>
      </div>
    `;
  };

  const ch3Page8 = `
    <div class="chapter-banner">
      <div class="cb-kicker">${isSi ? "පරිච්ඡේදය 03" : "CHAPTER 03"}</div>
      <h2>${esc(isSi ? CHAPTER_LIST[2].si : CHAPTER_LIST[2].en)}</h2>
    </div>

    <div class="svg-panel no-break">${strengthSvg}</div>

    <div class="planet-grid-stack">
      ${["Sun", "Moon", "Mars", "Mercury"].map(renderPlanetCard).join("")}
    </div>
  `;
  pages.push(wrapSheet(8, isSi ? "පරිච්ඡේදය 3: ග්‍රහ බල විග්‍රහය" : "Ch 3: Planetary Strengths", ch3Page8));

  const ch3Page9 = `
    <div class="chapter-sub-header">
      <span>${isSi ? "පරිච්ඡේදය 03 (ඉතිරි කොටස)" : "CHAPTER 03 (CONTINUED)"}</span>
      <h3>${isSi ? "ගුරු, ශුක්‍ර, ශනි, රාහු සහ කේතු සවිස්තර ඵලය" : "Jupiter, Venus, Saturn, Rahu & Ketu Breakdown"}</h3>
    </div>

    <div class="planet-grid-stack">
      ${["Jupiter", "Venus", "Saturn", "Rahu", "Ketu"].map(renderPlanetCard).join("")}
    </div>
  `;
  pages.push(wrapSheet(9, isSi ? "පරිච්ඡේදය 3: නවග්‍රහ ඵලය" : "Ch 3: Outer Grahas", ch3Page9));

  // =========================================================================
  // PAGES 10–11: CHAPTER 4 — RAJA YOGAS, DHANA YOGAS & SPECIAL COMBINATIONS
  // =========================================================================
  const majorYogas = analysis.yogas.filter((y) => y.strength !== "caution");
  const firstBatchYogas = majorYogas.slice(0, 4);
  const secondBatchYogas = analysis.yogas.filter((y) => !firstBatchYogas.includes(y)).slice(0, 3);

  const renderYogaCard = (y) => {
    const pNames = y.planets.map((k) => planetName(k, lang)).join(", ");
    const hStr = y.houses.join(", ");
    return `
      <div class="yoga-card no-break">
        <div class="yoga-top">
          <h4>✦ ${esc(isSi ? y.nameSi : y.nameEn)}</h4>
          <span class="yoga-badge yoga-${y.strength}">${esc(
            y.strength === "strong"
              ? isSi ? "ප්‍රබල යෝගය" : "Strong Yoga"
              : y.strength === "caution"
              ? isSi ? "සැලකිලිමත් වන්න" : "Mindfulness Note"
              : isSi ? "ක්‍රියාත්මක යෝගය" : "Active Yoga"
          )}</span>
        </div>
        <div class="yoga-rule"><strong>${isSi ? "යෝග නියමය" : "Rule Met"}:</strong> ${esc(isSi ? y.ruleSi : y.ruleEn)}</div>
        <div class="yoga-meta">${isSi ? `සම්බන්ධ ග්‍රහයන්: ${pNames} • භාව: ${hStr} • ක්‍රියාත්මක වන කාලය: මෙම ග්‍රහයන්ගේ මහා/අන්තර් දශා` : `Planets: ${pNames} • Houses: ${hStr} • Peak Activation: During ${pNames} Mahadasha/Antardasha`}</div>
        <p>${esc(isSi ? y.impactSi : y.impactEn)}</p>
      </div>
    `;
  };

  const ch4Page10 = `
    <div class="chapter-banner">
      <div class="cb-kicker">${isSi ? "පරිච්ඡේදය 04" : "CHAPTER 04"}</div>
      <h2>${esc(isSi ? CHAPTER_LIST[3].si : CHAPTER_LIST[3].en)}</h2>
    </div>

    <p class="lead-para">${isSi
      ? "වෛදික ජ්‍යෝතිෂ්‍යයේ යෝග යනු ග්‍රහයන් දෙදෙනෙකු හෝ වැඩි ගණනක් විශේෂ කෝණවලින් සම්බන්ධ වී ජීවිතයට අතිරේක බලයක්, ධනයක් හෝ කීර්තියක් එක් කරන පිහිටීම්ය. පහත දැක්වෙන්නේ ඔබේ සැබෑ ග්‍රහ ස්ඵුට පරීක්ෂාවෙන් තහවුරු වූ යෝගයන්ය."
      : "In Vedic astrology, Yogas are verified astronomical alignments that amplify wisdom, wealth, and status. Every Yoga below has been checked directly against your natal planetary longitudes and house rulerships."
    }</p>

    ${
      firstBatchYogas.length > 0
        ? firstBatchYogas.map(renderYogaCard).join("")
        : `<div class="report-card no-break">
            <h3>${isSi ? "සමබර ස්වයං-උත්සාහ ජන්ම පත්‍රය" : "Balanced Self-Made Chart Pattern"}</h3>
            <p>${isSi
              ? "ඔබේ ජන්ම පත්‍රයේ විරල පංචමහා පුරුෂ හෝ සෘජු රාජ යෝග කැපී නොපෙනුණද, එය දුර්වලතාවක් නොවේ. ග්‍රහ බල සමබරව විසිරී ඇති මෙවැනි කේන්දර හිමියන් අවංක කැපවීම, අධ්‍යාපනය සහ නිවැරදි දශා කාල කළමනාකරණය තුළින් ස්ථිර හා කල්පවතින දියුණුවක් ගොඩනඟයි."
              : "While rare classical headline Raja Yogas are not concentrated in one cluster, balanced charts thrive remarkably through consistent skill-building, steady effort, and aligning key launches with supportive Dasha windows."
            }</p>
          </div>`
    }
  `;
  pages.push(wrapSheet(10, isSi ? "පරිච්ඡේදය 4: රාජ යෝග" : "Ch 4: Raja & Dhana Yogas", ch4Page10));

  const strongestPlanetKey = PLANET_ORDER.slice().sort((a, b) => D[b].score - D[a].score)[0];
  const ch4Page11 = `
    <div class="chapter-sub-header">
      <span>${isSi ? "පරිච්ඡේදය 04 (ඉතිරි කොටස)" : "CHAPTER 04 (CONTINUED)"}</span>
      <h3>${isSi ? "අතිරේක යෝග සහ ජන්ම පත්‍රයේ ශක්තිය අවදි කිරීම" : "Additional Yogas & Unlocking Your Highest Potential"}</h3>
    </div>

    ${secondBatchYogas.length > 0 ? secondBatchYogas.map(renderYogaCard).join("") : ""}

    <div class="callout-gold no-break">
      <h3>${isSi ? `ඔබේ බලවත්ම ග්‍රහ ශක්තිය — ${planetName(strongestPlanetKey, "si")} (${D[strongestPlanetKey].score}/100)` : `Your Highest-Powered Planet — ${strongestPlanetKey} (${D[strongestPlanetKey].score}/100)`}</h3>
      <p>${isSi
        ? `ඔබේ කේන්දරයේ ඉහළම ශක්ති ලකුණු ලබා ඇති <strong>${planetName(strongestPlanetKey, "si")}</strong> (${D[strongestPlanetKey].dignitySi}, ${B[strongestPlanetKey].house} වැනි භාවය) ඔබේ ජීවිතයේ ප්‍රධාන ආශිර්වාද ග්‍රහයා ලෙස ක්‍රියා කරයි. ${plLib[strongestPlanetKey].strong} මෙම ග්‍රහයා නියෝජනය කරන ක්ෂේත්‍රයන්ට ප්‍රමුඛත්වය දීමෙන් ඔබේ යෝග ශක්තිය උපරිමයෙන් ක්‍රියාත්මක වේ.`
        : `Scoring ${D[strongestPlanetKey].score}/100 (${D[strongestPlanetKey].dignityEn} in House ${B[strongestPlanetKey].house}), <strong>${strongestPlanetKey}</strong> is your chart's anchor of strength. ${plLib[strongestPlanetKey].strong}`
      }</p>
    </div>

    <div class="report-card no-break">
      <h3>${isSi ? "යෝග බලය ප්‍රායෝගිකව උපරිම කරගන්නා ආකාරය" : "How to Activate Your Natal Yogas Practically"}</h3>
      <ul class="bullet-gold">
        <li>${isSi ? "යෝගයට සම්බන්ධ ග්‍රහයන්ගේ මහා දශා හෝ අන්තර් දශා කාලවලදී විශාල වෘත්තීය හෝ ආයෝජන පියවර සැලසුම් කරන්න." : "Schedule major launches, investments, and certifications during the Mahadasha/Antardasha of your Yoga-forming planets."}</li>
        <li>${isSi ? "සදාචාරාත්මක අවංකභාවය සහ කෘතඥතාව රැකගැනීමෙන් රාජ යෝගවල සුභ ප්‍රතිඵල දිගුකාලීනව ආරක්ෂා වේ." : "Ethical conduct and gratitude preserve the longevity of Raja and Dhana Yoga gains."}</li>
        <li>${isSi ? "දින 30 ක්‍රියාකාරී සැලැස්මේ (පරිච්ඡේදය 12) කුඩා පුරුදු අඛණ්ඩව පවත්වා ගැනීමෙන් ග්‍රහ ශක්තිය ප්‍රතිඵල බවට පත්වේ." : "Consistent daily habits (Chapter 12) convert natal planetary potential into real-world outcomes."}</li>
      </ul>
    </div>
  `;
  pages.push(wrapSheet(11, isSi ? "පරිච්ඡේදය 4: යෝග විශ්ලේෂණය" : "Ch 4: Yoga Activation", ch4Page11));

  // =========================================================================
  // PAGES 12–13: CHAPTER 5 — CAREER, INCOME & WEALTH
  // =========================================================================
  const l10 = analysis.houseLords.h10;
  const l2 = analysis.houseLords.h2;
  const l11 = analysis.houseLords.h11;
  const planetsIn10 = PLANET_ORDER.filter((k) => B[k].house === 10);

  const ch5Page12 = `
    <div class="chapter-banner">
      <div class="cb-kicker">${isSi ? "පරිච්ඡේදය 05" : "CHAPTER 05"}</div>
      <h2>${esc(isSi ? CHAPTER_LIST[4].si : CHAPTER_LIST[4].en)}</h2>
    </div>

    <div class="report-card no-break">
      <h3>${isSi ? "10 වැනි කර්ම භාවය සහ වෘත්තීය ගමන" : "10th House of Career, Reputation & Authority"}</h3>
      <p>${isSi
        ? `ඔබේ 10 වැනි කර්ම භාවය <strong>${rashiName((chart.lagna.sign + 9) % 12, "si")}</strong> රාශිය වන අතර එහි අධිපති <strong>${planetName(l10, "si")}</strong> ග්‍රහයා <strong>${B[l10].house} වැනි භාවයේ</strong> (${rashiName(B[l10].sign, "si")} — ${D[l10].dignitySi}, බලය ${D[l10].score}/100) පිහිටා ඇත. ${planetsIn10.length ? `10 වැනි භාවය තුළ <strong>${planetsIn10.map((k) => planetName(k, "si")).join(", ")}</strong> සිටීම ඔබේ වෘත්තීය කීර්තියට සෘජු බලපෑමක් එක් කරයි.` : "10 වැනි භාවය හිස්ව තිබුණද 10 අධිපතිගේ පිහිටීම මත පැහැදිලි වෘත්තීය ගමනක් සැකසේ."} 10 අධිපති ${B[l10].house} වැන්නේ සිටීමෙන් ඔබේ රැකියාව හෝ ව්‍යාපාරය <strong>${HOUSES[B[l10].house - 1].themeSi}</strong> යන අංශ සමඟ බැඳී සාර්ථක වීමේ ප්‍රවණතාවක් පෙන්වයි.`
        : `Your 10th house falls in <strong>${rashiName((chart.lagna.sign + 9) % 12, "en")}</strong>, ruled by <strong>${l10}</strong> placed in House <strong>${B[l10].house}</strong> (${rashiName(B[l10].sign, "en")} — ${D[l10].dignityEn}, ${D[l10].score}/100). ${planetsIn10.length ? `Planets inside the 10th house (${planetsIn10.join(", ")}) directly energize your public standing.` : ""} Your career flourishes when aligned with <strong>${HOUSES[B[l10].house - 1].themeEn}</strong>.`
      }</p>
    </div>

    <div class="callout-gold no-break">
      <h3>${isSi ? "ඔබට වඩාත්ම ගැළපෙන වෘත්තීය සහ ව්‍යාපාර ක්ෂේත්‍ර" : "Best-Aligned Careers & Business Domains"}</h3>
      <p>${esc(lagnaInfo.careerPaths)}</p>
    </div>

    <div class="report-card no-break">
      <h3>${isSi ? `ශනි (කර්ම කාරක) — ${B.Saturn.house} වැනි භාවයේ වෘත්තීය විනය` : `Saturn (Karma Karaka) in House ${B.Saturn.house} — Work Style`}</h3>
      <p>${isSi
        ? `වෘත්තීය ස්ථාවරත්වයේ ප්‍රධාන කාරක ශනි ග්‍රහයා ${B.Saturn.house} වැනි භාවයේ (${rashiName(B.Saturn.sign, "si")}, ${D.Saturn.dignitySi}) පිහිටා ඇත. ${D.Saturn.score >= 65 ? plLib.Saturn.strong : plLib.Saturn.moderate} වයස අවුරුදු 30–36 අතර ශනි පරිණත වීමත් සමඟ වෘත්තීය ස්ථාවරත්වය තවත් ශක්තිමත් වේ.`
        : `Career significator Saturn sits in House ${B.Saturn.house} (${rashiName(B.Saturn.sign, "en")}, ${D.Saturn.dignityEn}). ${D.Saturn.score >= 65 ? plLib.Saturn.strong : plLib.Saturn.moderate} Professional stature matures powerfully in your thirties and beyond.`
      }</p>
    </div>
  `;
  pages.push(wrapSheet(12, isSi ? "පරිච්ඡේදය 5: වෘත්තීය ගමන" : "Ch 5: Career Path", ch5Page12));

  const ch5Page13 = `
    <div class="chapter-sub-header">
      <span>${isSi ? "පරිච්ඡේදය 05 (ඉතිරි කොටස)" : "CHAPTER 05 (CONTINUED)"}</span>
      <h3>${isSi ? "2 සහ 11 ධන භාව, ආදායම් මාර්ග සහ මූල්‍ය සැලසුම" : "2nd & 11th Wealth Houses, Income & Prosperity Strategy"}</h3>
    </div>

    <div class="two-col-cards no-break">
      <div class="report-card">
        <h3>${isSi ? `2 වැනි ධන භාවය (ඉතිරිය) — අධිපති ${planetName(l2, "si")}` : `2nd House (Savings) — Lord ${l2}`}</h3>
        <p>${isSi
          ? `2 අධිපති ${planetName(l2, "si")} ග්‍රහයා ${B[l2].house} වැනි භාවයේ (${D[l2].dignitySi}, ${D[l2].score}%) පිහිටයි. මෙය පවුලේ වත්කම්, ඉතිරිකිරීමේ පුරුදු සහ කථන හැකියාව හරහා ධනය රැස්වන ආකාරය පෙන්වයි.`
          : `2nd lord ${l2} sits in House ${B[l2].house} (${D[l2].dignityEn}, ${D[l2].score}%), governing savings accumulation, family resources, and monetizable speech.`
        }</p>
      </div>
      <div class="report-card">
        <h3>${isSi ? `11 වැනි ලාභ භාවය (ආදායම) — අධිපති ${planetName(l11, "si")}` : `11th House (Gains) — Lord ${l11}`}</h3>
        <p>${isSi
          ? `11 අධිපති ${planetName(l11, "si")} ග්‍රහයා ${B[l11].house} වැනි භාවයේ (${D[l11].dignitySi}, ${D[l11].score}%) පිහිටයි. බහු ආදායම් මාර්ග, මිතුරු ජාල සහ දිගුකාලීන ආයෝජන ලාභ මෙමගින් පාලනය වේ.`
          : `11th lord ${l11} sits in House ${B[l11].house} (${D[l11].dignityEn}, ${D[l11].score}%), shaping income streams, networks, and goal fulfillment.`
        }</p>
      </div>
    </div>

    <div class="report-card no-break">
      <h3>${isSi ? "ධන වර්ධන චක්‍ර සහ ව්‍යාපාරික හැකියාව" : "Wealth Cycles & Financial Stewardship"}</h3>
      <ul class="bullet-gold">
        <li>${isSi ? `<strong>ප්‍රධාන ධන කාරක ගුරු (${D.Jupiter.dignitySi}, ${B.Jupiter.house} වැන්න):</strong> ${D.Jupiter.score >= 60 ? "දිගුකාලීන සුරක්ෂිත ආයෝජන, දේපළ සහ ධාර්මික ව්‍යාපාර හරහා ස්ථිර ධනයක් ගොඩනැගේ." : "හදිසි ලාභ පොරොන්දු වන අවදානම් ක්‍රමවලින් වැළකී ක්‍රමානුකූල ඉතිරිකිරීම් හා ලිඛිත අයවැයක් පවත්වා ගන්න."}` : `<strong>Wealth Karaka Jupiter (${D.Jupiter.dignityEn}, H${B.Jupiter.house}):</strong> ${D.Jupiter.score >= 60 ? "Favors steady long-term investments, property, and ethical business growth." : "Avoid speculative shortcuts; structured budgeting and diversified savings build durable prosperity."}`}</li>
        <li>${isSi ? `<strong>ව්‍යාපාරික සුදුසුකම:</strong> බුධ (${D.Mercury.score}%) සහ 7/10 අධිපතීන්ගේ බලය අනුව ${D.Mercury.score >= 60 ? "ස්වාධීන ව්‍යාපාර හෝ උපදේශන ආදායම් මාර්ගයක් ආරම්භ කිරීමට ඉහළ හැකියාවක් ඇත." : "ස්ථිර රැකියාවක් සමඟ අමතර පැති ආදායමක් (side venture) ලෙස ක්‍රමයෙන් ව්‍යාපාරයක් ගොඩනැගීම වඩාත් සුරක්ෂිත වේ."}` : `<strong>Entrepreneurship Profile:</strong> Based on Mercury (${D.Mercury.score}%) and career lords, ${D.Mercury.score >= 60 ? "you possess strong aptitude for independent ventures or advisory businesses." : "building a scalable side venture alongside a stable primary income minimizes risk."}`}</li>
        <li>${isSi ? "සෑම මසකම ආදායමෙන් අවම 15%–20%ක් හදිසි අරමුදලකට හෝ ස්ථිර ආයෝජනයකට වෙන් කිරීම ඔබේ ධන භාව ශක්තිමත් කරයි." : "Automating 15%–20% monthly savings into stable reserves strengthens your 2nd and 11th house prosperity."}</li>
      </ul>
    </div>
  `;
  pages.push(wrapSheet(13, isSi ? "පරිච්ඡේදය 5: ධන වාසනාව" : "Ch 5: Wealth & Income", ch5Page13));

  // =========================================================================
  // PAGES 14–15: CHAPTER 6 — NAVAMSHA SECRETS, MARRIAGE & PARTNERSHIP
  // =========================================================================
  const l7 = analysis.houseLords.h7;
  const planetsIn7 = PLANET_ORDER.filter((k) => B[k].house === 7);
  const d9Sign7 = (chart.lagna.d9 + 6) % 12;

  const ch6Page14 = `
    <div class="chapter-banner">
      <div class="cb-kicker">${isSi ? "පරිච්ඡේදය 06" : "CHAPTER 06"}</div>
      <h2>${esc(isSi ? CHAPTER_LIST[5].si : CHAPTER_LIST[5].en)}</h2>
    </div>

    <div class="callout-gold no-break">
      <h3>${isSi ? `නවාංශක ලග්නය (D9) — ${rashiName(chart.lagna.d9, "si")}` : `Navamsha Lagna (D9) — ${rashiName(chart.lagna.d9, "en")}`}</h3>
      <p>${esc(d9LagnaInfo.d9Note)}</p>
      <p class="mt-xs">${isSi
        ? `වෛදික ජ්‍යෝතිෂ්‍යයේ නවාංශකය (D9) යනු ජන්ම පත්‍රයේ "ඵලය" හෙවත් විවාහයෙන් පසු ජීවිතයේ සැබෑ සාර්ථකත්වය, සහකරුගේ අභ්‍යන්තර ගුණාංග සහ පරිණත ධර්මය පෙන්වන රහස් සටහනයි. ඔබේ D9 7 වැනි භාවය <strong>${rashiName(d9Sign7, "si")}</strong> රාශියට අයත් වේ.`
        : `The D9 Navamsha reveals the deeper fruit of your chart — marriage harmony, inner maturity, and post-marriage destiny. Your D9 7th house falls in <strong>${rashiName(d9Sign7, "en")}</strong>.`
      }</p>
    </div>

    <div class="report-card no-break">
      <h3>${isSi ? "D1 7 වැනි කලත්‍ර භාවය සහ 7 අධිපති විග්‍රහය" : "D1 7th House & 7th Lord Analysis"}</h3>
      <p>${isSi
        ? `ඔබේ ලග්න කේන්දරයේ 7 වැනි භාවය <strong>${rashiName((chart.lagna.sign + 6) % 12, "si")}</strong> රාශිය වන අතර 7 අධිපති <strong>${planetName(l7, "si")}</strong> ග්‍රහයා ${B[l7].house} වැනි භාවයේ (${D[l7].dignitySi}, නවාංශකයේ ${rashiName(B[l7].d9, "si")} රාශියේ) පිහිටා ඇත. ${planetsIn7.length ? `7 වැන්නේ සිටින <strong>${planetsIn7.map((k) => planetName(k, "si")).join(", ")}</strong> ග්‍රහයන් සබඳතා ගතිකත්වය කෙරෙහි සෘජු බලපෑමක් ඇති කරයි.` : ""} ${lagnaInfo.marriageOutlook}`
        : `Your 7th house is <strong>${rashiName((chart.lagna.sign + 6) % 12, "en")}</strong>, ruled by <strong>${l7}</strong> in House ${B[l7].house} (${D[l7].dignityEn}, D9 ${rashiName(B[l7].d9, "en")}). ${planetsIn7.length ? `Planets in the 7th (${planetsIn7.join(", ")}) directly color partnership dynamics.` : ""} ${lagnaInfo.marriageOutlook}`
      }</p>
    </div>

    <div class="two-col-cards no-break">
      <div class="report-card">
        <h3>${isSi ? `ශුක්‍ර (ආදර කාරක) — ${D.Venus.dignitySi} (${D.Venus.score}%)` : `Venus (Love Karaka) — ${D.Venus.dignityEn} (${D.Venus.score}%)`}</h3>
        <p>${esc(D.Venus.score >= 68 ? plLib.Venus.strong : D.Venus.score >= 46 ? plLib.Venus.moderate : plLib.Venus.weak)}</p>
      </div>
      <div class="report-card">
        <h3>${isSi ? `ගුරු (ධර්ම හා පවුල් ආශිර්වාද) — ${D.Jupiter.dignitySi} (${D.Jupiter.score}%)` : `Jupiter (Blessing Karaka) — ${D.Jupiter.dignityEn} (${D.Jupiter.score}%)`}</h3>
        <p>${esc(D.Jupiter.score >= 68 ? plLib.Jupiter.strong : D.Jupiter.score >= 46 ? plLib.Jupiter.moderate : plLib.Jupiter.weak)}</p>
      </div>
    </div>
  `;
  pages.push(wrapSheet(14, isSi ? "පරිච්ඡේදය 6: නවාංශක හා විවාහය" : "Ch 6: Navamsha & Marriage", ch6Page14));

  const ch6Page15 = `
    <div class="chapter-sub-header">
      <span>${isSi ? "පරිච්ඡේදය 06 (ඉතිරි කොටස)" : "CHAPTER 06 (CONTINUED)"}</span>
      <h3>${isSi ? "සහකරුගේ ස්වභාවය, සමගිය සහ සුබ විවාහ/සබඳතා කාල" : "Partner Traits, Relationship Harmony & Favorable Windows"}</h3>
    </div>

    <div class="report-card no-break">
      <h3>${isSi ? "යුගදිවියේ සමගිය සුරකින රන් නීති" : "Keys to Lasting Relationship Harmony"}</h3>
      <ul class="bullet-gold">
        <li>${isSi ? `<strong>අන්‍යොන්‍ය අවබෝධය:</strong> 7 අධිපති ${planetName(l7, "si")} ගේ ස්වභාවය අනුව විවෘත සංවාදය, ගෞරවය සහ කුඩා දේවල් අගය කිරීම ඔබේ සබඳතාව ශක්තිමත් කරයි.` : `<strong>Mutual Understanding:</strong> Guided by 7th lord ${l7}, honest dialogue, mutual respect, and warm appreciation anchor your partnership.`}</li>
        <li>${isSi ? `<strong>කුජ දෝෂ සටහන:</strong> ${analysis.doshas.kujaDosha.present ? `මෙම කේන්දරයේ ${analysis.doshas.kujaDosha.level === "mild" ? "මෘදු" : "සැලකිය යුතු"} භෞම (කුජ) පිහිටීමක් ඇත (සවිස්තර භංගවීම් පරිච්ඡේදය 10 හි බලන්න).` : "භෞම දෝෂයෙන් නිදහස් හෝ භංග වී ඇති බැවින් විවාහ ගැළපීම සුමට වේ."}` : `<strong>Kuja Dosha Note:</strong> ${analysis.doshas.kujaDosha.present ? `Chart indicates ${analysis.doshas.kujaDosha.level} Kuja placement (see cancellations in Chapter 10).` : "Free of strong Kuja Dosha or protected by classical cancellations."}`}</li>
        <li>${isSi ? "විවාහ පොරොන්දම් පරීක්ෂාවේදී නැකැත් ලකුණුවලට අමතරව දෙදෙනාගේම නවාංශකය (D9), චන්ද්‍ර-ශුක්‍ර සමගිය සහ දශා ගැළපීම සලකා බැලීම ඉතා වැදගත් වේ." : "When assessing compatibility, examine both partners' D9 Navamsha, Moon-Venus harmony, and overlapping Dasha timelines alongside Porondam scores."}</li>
      </ul>
    </div>

    <div class="callout-soft no-break">
      <h3>${isSi ? "විවාහය හා සබඳතා සඳහා වඩාත්ම සුබ දශා හා ගෝචර කාල" : "Favorable Relationship & Partnership Windows"}</h3>
      <p>${isSi
        ? `සාම්ප්‍රදායිකව <strong>${planetName(l7, "si")}</strong> (7 අධිපති), <strong>ශුක්‍ර</strong> හෝ <strong>ගුරු</strong> ග්‍රහයන්ගේ මහා/අන්තර් දශා කාලයන්හිදී සහ ගෝචර ගුරු ඔබේ ලග්නයට හෝ චන්ද්‍ර රාශියට 1, 5, 7, 9, 11 ස්ථානවල ගමන් කරන කාලවලදී විවාහ යෝජනා, සබඳතා ස්ථිර වීම් සහ පවුල් සතුට ප්‍රබලව උදා වේ.`
        : `Traditionally, Mahadasha/Antardasha periods of <strong>${l7}</strong> (7th lord), <strong>Venus</strong>, or <strong>Jupiter</strong> — reinforced when transit Jupiter aspects your 1st, 5th, 7th, 9th, or 11th house — bring peak harmony, marriage milestones, and joyful family expansion.`
      }</p>
    </div>
  `;
  pages.push(wrapSheet(15, isSi ? "පරිච්ඡේදය 6: යුගදිවියේ සමගිය" : "Ch 6: Relationship Harmony", ch6Page15));

  // =========================================================================
  // PAGE 16: CHAPTER 7 — HEALTH, VITALITY & MENTAL BALANCE
  // =========================================================================
  const l6 = analysis.houseLords.h6;
  const ch7Page16 = `
    <div class="chapter-banner">
      <div class="cb-kicker">${isSi ? "පරිච්ඡේදය 07" : "CHAPTER 07"}</div>
      <h2>${esc(isSi ? CHAPTER_LIST[6].si : CHAPTER_LIST[6].en)}</h2>
    </div>

    <div class="report-card no-break">
      <h3>${isSi ? "සාම්ප්‍රදායික ශාරීරික ප්‍රකෘතිය සහ ජීව ශක්තිය" : "Traditional Constitutional Vitality (Lagna & 6th House)"}</h3>
      <p>${esc(lagnaInfo.wellness)}</p>
      <p class="mt-xs">${isSi
        ? `ඔබේ 6 වැනි භාවයේ අධිපති <strong>${planetName(l6, "si")}</strong> ග්‍රහයා ${B[l6].house} වැන්නේ (${D[l6].dignitySi}) පිහිටීම දෛනික ජීවන රටාව සහ ආහාර-නින්ද විනයේ වැදගත්කම පෙන්වයි. රවි (${D.Sun.score}%) ශාරීරික ප්‍රතිශක්තියටත්, චන්ද්‍රයා (${D.Moon.score}%) මානසික සුවයටත් මූලික වේ.`
        : `Your 6th lord <strong>${l6}</strong> in House ${B[l6].house} (${D[l6].dignityEn}) highlights how daily routines shape long-term vitality. Sun (${D.Sun.score}%) reflects physical stamina while Moon (${D.Moon.score}%) governs emotional restoration.`
      }</p>
    </div>

    <div class="report-card no-break">
      <h3>${isSi ? "මානසික සමබරතාව සහ සුවතා පුරුදු 4ක්" : "4 Holistic Wellness & Mental Balance Habits"}</h3>
      <ul class="bullet-gold">
        <li>${isSi ? "<strong>උදෑසන සූර්ය ශක්තිය:</strong> පෙ.ව. 7:30ට පෙර විනාඩි 10–15ක් මෘදු හිරු එළියේ ඇවිදීම ජීව ශක්තිය හා නින්දේ රිද්මය සමබර කරයි." : "<strong>Morning Sunlight:</strong> 10–15 minutes of gentle early sunlight resets circadian rhythm and vitality."}</li>
        <li>${isSi ? "<strong>ආනාපානසති / මෛත්‍රී භාවනාව:</strong> දිනකට විනාඩි 10ක් හුස්ම කෙරෙහි අවධානය යොමු කිරීම චන්ද්‍ර හා බුධ ස්නායු පීඩනය සමනය කරයි." : "<strong>Daily Breath Mindfulness:</strong> 10 minutes of calm breath meditation settles Lunar and Mercurial mental fatigue."}</li>
        <li>${isSi ? "<strong>සමබර දේශීය ආහාර:</strong> සැහැල්ලු රාත්‍රී ආහාර, ප්‍රමාණවත් ජලය සහ අධික සීනි/තෙල් පාලනය දිගුකාලීන ශක්තිය රකී." : "<strong>Wholesome Rhythm:</strong> Regular meal times, clean hydration, and lighter evening meals sustain digestive ease."}</li>
        <li>${isSi ? "<strong>ඩිජිටල් විවේකය:</strong> නින්දට පැයකට පෙර දුරකථන තිරයෙන් ඈත් වීම ගැඹුරු සුව නින්දක් ලබා දෙයි." : "<strong>Evening Digital Sunset:</strong> Unplugging from screens 60 minutes before sleep deepens restorative rest."}</li>
      </ul>
    </div>

    <div class="disclaimer-box no-break">
      <strong>${isSi ? "සුවතා දැනුම්දීම" : "Holistic Wellness Notice"}:</strong>
      ${isSi
        ? "මෙම පරිච්ඡේදයේ අන්තර්ගතය සාම්ප්‍රදායික ජ්‍යෝතිෂ හා ආයුර්වේද ජීවන රටා උපදෙස් පමණි. මෙය කිසිදු වෛද්‍ය රෝග විනිශ්චයක් හෝ ප්‍රතිකාරයක් නොවන අතර ඕනෑම ශාරීරික/මානසික සෞඛ්‍ය ගැටලුවක් සඳහා සුදුසුකම් ලත් වෛද්‍යවරයෙකු හමුවන්න."
        : "This chapter shares traditional astrological wellness habits only — never medical diagnosis or treatment. Always consult a qualified healthcare professional for medical or psychological concerns."
      }
    </div>
  `;
  pages.push(wrapSheet(16, isSi ? "පරිච්ඡේදය 7: සෞඛ්‍යය හා මනස" : "Ch 7: Vitality & Wellness", ch7Page16));

  // =========================================================================
  // PAGES 17–18: CHAPTER 8 — VIMSHOTTARI MAHADASHA & ANTARDASHA
  // =========================================================================
  const mahaRows = !chart.dashaUnavailable && chart.dasha?.periods
    ? chart.dasha.periods.map((p) => {
        const isAct = analysis.activeDasha?.maha?.lord === p.lord && analysis.activeDasha?.maha?.start === p.start;
        return `<tr class="${isAct ? "row-active" : ""}">
          <td><strong>${esc(planetName(p.lord, lang))}</strong>${isAct ? (isSi ? " ★ (වත්මන්)" : " ★ (Active)") : ""}</td>
          <td>${PLANETS[p.lord].dashaYears} ${isSi ? "වසර" : "yrs"}</td>
          <td>${esc(formatDateYMD(p.start, lang))}</td>
          <td>${esc(formatDateYMD(p.end, lang))}</td>
          <td>${esc(isSi ? D[p.lord].dignitySi : D[p.lord].dignityEn)} (${D[p.lord].score}%)</td>
        </tr>`;
      }).join("")
    : "";

  const ch8Page17 = `
    <div class="chapter-banner">
      <div class="cb-kicker">${isSi ? "පරිච්ඡේදය 08" : "CHAPTER 08"}</div>
      <h2>${esc(isSi ? CHAPTER_LIST[7].si : CHAPTER_LIST[7].en)}</h2>
    </div>

    ${
      chart.dashaUnavailable
        ? `<div class="notice-pill notice-warn">${esc(isSi
            ? "ඔබ අතින් කේන්දරය ඇතුළත් කරන විට උපන් දිනය සහ වේලාව ලබා නොදුන් බැවින් නිශ්චිත විංශෝත්තරී දශා දින වකවානු ගණනය කළ නොහැක. උපන් දිනය ඇතුළත් කර නැවත ගණනය කිරීමෙන් සම්පූර්ණ දශා වගුව ලබාගත හැක."
            : "Exact Vimshottari Dasha calendar dates require Date of Birth and Moon longitude/time. Add your DOB in Mode A or Mode B to unlock exact Dasha dates."
          )}</div>`
        : `
          <div class="svg-panel no-break">${dashaSvg}</div>
          <div class="report-card no-break">
            <h3>${isSi ? "විංශෝත්තරී මහා දශා චක්‍ර වගුව (120 වසර)" : "Complete 120-Year Vimshottari Mahadasha Schedule"}</h3>
            <table class="data-table">
              <thead>
                <tr>
                  <th>${isSi ? "මහා දශා අධිපති" : "Mahadasha Lord"}</th>
                  <th>${isSi ? "කාලය" : "Duration"}</th>
                  <th>${isSi ? "ආරම්භය" : "Start Date"}</th>
                  <th>${isSi ? "අවසානය" : "End Date"}</th>
                  <th>${isSi ? "ජන්ම බලය" : "Natal Strength"}</th>
                </tr>
              </thead>
              <tbody>${mahaRows}</tbody>
            </table>
          </div>
        `
    }
  `;
  pages.push(wrapSheet(17, isSi ? "පරිච්ඡේදය 8: මහා දශා කාලරේඛාව" : "Ch 8: Mahadasha Timeline", ch8Page17));

  const actMaha = analysis.activeDasha?.maha;
  const actAntar = analysis.activeDasha?.antar;
  const antarRows = actMaha?.sub
    ? actMaha.sub.map((q) => {
        const isAct = actAntar && actAntar.lord === q.lord && actAntar.start === q.start;
        return `<tr class="${isAct ? "row-active" : ""}">
          <td><strong>${esc(planetName(actMaha.lord, lang))} / ${esc(planetName(q.lord, lang))}</strong>${isAct ? (isSi ? " ★" : " ★") : ""}</td>
          <td>${esc(formatDateYMD(q.start, lang))}</td>
          <td>${esc(formatDateYMD(q.end, lang))}</td>
          <td>${esc(plLib[q.lord].antarCue)}</td>
        </tr>`;
      }).join("")
    : "";

  const ch8Page18 = `
    <div class="chapter-sub-header">
      <span>${isSi ? "පරිච්ඡේදය 08 (ඉතිරි කොටස)" : "CHAPTER 08 (CONTINUED)"}</span>
      <h3>${isSi ? "වත්මන් මහා දශා සහ අන්තර් දශා ගැඹුරු විශ්ලේෂණය" : "Active Mahadasha & Antardasha Deep Reading"}</h3>
    </div>

    ${
      actMaha
        ? `
          <div class="callout-gold no-break">
            <h3>${isSi
              ? `වත්මන් මහා දශාව: ${planetName(actMaha.lord, "si")} (${formatDateYMD(actMaha.start, "si")} – ${formatDateYMD(actMaha.end, "si")})`
              : `Active Mahadasha: ${actMaha.lord} (${formatDateYMD(actMaha.start, "en")} – ${formatDateYMD(actMaha.end, "en")})`
            }</h3>
            <p>${esc(plLib[actMaha.lord].dashaReading)}</p>
            ${
              actAntar
                ? `<p class="mt-xs"><strong>${isSi
                    ? `වත්මන් අන්තර් දශාව — ${planetName(actAntar.lord, "si")} (${formatDateYMD(actAntar.start, "si")} – ${formatDateYMD(actAntar.end, "si")}):`
                    : `Active Antardasha — ${actAntar.lord} (${formatDateYMD(actAntar.start, "en")} – ${formatDateYMD(actAntar.end, "en")}):`
                  }</strong> ${esc(plLib[actAntar.lord].antarCue)}</p>`
                : ""
            }
          </div>

          <div class="report-card no-break">
            <h3>${isSi ? `${planetName(actMaha.lord, "si")} මහා දශාවේ සියලුම අන්තර් දශා වගුව` : `All Antardashas inside ${actMaha.lord} Mahadasha`}</h3>
            <table class="data-table">
              <thead>
                <tr>
                  <th>${isSi ? "දශාව / අන්තර් දශාව" : "Maha / Antar"}</th>
                  <th>${isSi ? "ආරම්භය" : "Start"}</th>
                  <th>${isSi ? "අවසානය" : "End"}</th>
                  <th>${isSi ? "ප්‍රධාන තේමාව" : "Key Focus"}</th>
                </tr>
              </thead>
              <tbody>${antarRows}</tbody>
            </table>
          </div>
        `
        : `<div class="report-card no-break">
            <h3>${isSi ? "දශා මගපෙන්වීම" : "Dasha Guidance"}</h3>
            <p>${isSi
              ? "නිවැරදි උපන් දිනය හා වේලාව ලබා දීමෙන් ඔබේ වත්මන් මහා දශාව හා අන්තර් දශාව නිශ්චිත දින සහිතව මෙහි සටහන් වේ. දැනට ඔබේ බලවත්ම ග්‍රහයන්ගේ දින හා ගුණාංග අනුව කටයුතු සැලසුම් කරන්න."
              : "Provide your Date of Birth to unlock exact Mahadasha and Antardasha schedules. Meanwhile, align decisions with your strongest natal planets."
            }</p>
          </div>`
    }
  `;
  pages.push(wrapSheet(18, isSi ? "පරිච්ඡේදය 8: වත්මන් අන්තර් දශාව" : "Ch 8: Active Antardasha", ch8Page18));

  // =========================================================================
  // PAGES 19–20: CHAPTER 9 — NEXT 2-YEAR (8-QUARTER) FORECAST
  // =========================================================================
  const renderQuarterCard = (q) => {
    const dashaTag = q.mahaLord
      ? `${planetName(q.mahaLord, lang)}${q.antarLord ? ` / ${planetName(q.antarLord, lang)}` : ""}`
      : isSi ? "ගෝචර පදනම" : "Transit Basis";
    return `
      <div class="quarter-card no-break">
        <div class="qc-head">
          <div>
            <span class="qc-badge">Q${q.index}</span>
            <strong>${esc(isSi ? q.labelSi : q.labelEn)}</strong>
          </div>
          ${renderStars(q.stars)}
        </div>
        <div class="qc-transits">
          ${isSi
            ? `ගුරු: සඳුගෙන් ${q.jupFromMoon} වැන්න (${rashiName(q.jupSign, "si")}) • ශනි: ${q.satFromMoon} වැන්න (${rashiName(q.satSign, "si")}) • දශාව: ${dashaTag}`
            : `Jupiter: H${q.jupFromMoon} from Moon (${rashiName(q.jupSign, "en")}) • Saturn: H${q.satFromMoon} (${rashiName(q.satSign, "en")}) • Dasha: ${dashaTag}`
          }
        </div>
        <div class="qc-grid">
          <div><strong>${isSi ? "වෘත්තිය" : "Career"}:</strong> ${
            q.careerGood
              ? (isSi ? "නව වගකීම්, උසස්වීම් සහ කාර්ය සාධනය කැපී පෙනෙන සුබ කාලයකි." : "Supportive momentum for visibility, promotions, and strategic milestones.")
              : (isSi ? "වැඩ පිළිවෙළ ශක්තිමත් කිරීමට හා ඉවසීමෙන් පදනම සෑදීමට සුදුසුය." : "Focus on consolidating systems, skill depth, and patient execution.")
          }</div>
          <div><strong>${isSi ? "මූල්‍ය" : "Finance"}:</strong> ${
            q.financeGood
              ? (isSi ? "ආදායම් වර්ධනය, ලාභ සහ සැලසුම් කළ ආයෝජනවලට හිතකරයි." : "Favorable window for income gains, savings growth, and wise investments.")
              : (isSi ? "අනවශ්‍ය වියදම් පාලනය කරමින් ණය/ගිවිසුම් පරීක්ෂාකාරී වන්න." : "Guard cash flow, trim discretionary expenses, and review contracts carefully.")
          }</div>
          <div><strong>${isSi ? "සබඳතා" : "Relationships"}:</strong> ${
            q.loveGood
              ? (isSi ? "පවුල් සමගිය, ආදර අවබෝධය සහ සුහද සබඳතා වර්ධනය වේ." : "Warm harmony in family bonds, romance, and meaningful collaborations.")
              : (isSi ? "ඉවසීමෙන් ඇහුම්කන් දීමෙන් අනවශ්‍ය අමනාපකම් වළක්වා ගත හැකිය." : "Calm listening and gentle boundaries keep emotional interactions peaceful.")
          }</div>
          <div><strong>${isSi ? "ගමන් / ප්‍රවේශම" : "Travel & Caution"}:</strong> ${
            q.travelCue
              ? (isSi ? "කෙටි හෝ දුර ගමන්, ස්ථාන වෙනස්වීම් හෝ නව ඉගෙනීම් සඳහා අවස්ථා උදා වේ." : "Active cues for meaningful travel, relocation planning, or higher learning.")
              : (isSi ? "සෞඛ්‍යයට හා විවේකයට ප්‍රමුඛතාව දෙමින් හදිසි තීරණවලින් වළකින්න." : "Prioritize rest, avoid rushing major signatures, and keep routines steady.")
          }</div>
        </div>
      </div>
    `;
  };

  const qFirst4 = analysis.forecastQuarters.slice(0, 4);
  const qNext4 = analysis.forecastQuarters.slice(4, 8);

  const ch9Page19 = `
    <div class="chapter-banner">
      <div class="cb-kicker">${isSi ? "පරිච්ඡේදය 09 — පළමු වසර (කාර්තු 1 – 4)" : "CHAPTER 09 — YEAR 1 (QUARTERS 1 – 4)"}</div>
      <h2>${esc(isSi ? CHAPTER_LIST[8].si : CHAPTER_LIST[8].en)}</h2>
    </div>
    <p class="lead-para">${isSi
      ? "පහත අනාවැකිය අද දින සිට ඉදිරි මාස 24 සඳහා සැබෑ තාරකා විද්‍යාත්මක ගුරු, ශනි සහ රාහු ගෝචරය ඔබේ ජන්ම චන්ද්‍ර රාශිය හා වත්මන් දශාව සමඟ සසඳා ගණනය කර ඇත."
      : "This 24-month forecast evaluates actual astronomical Jupiter, Saturn, and Rahu transits against your natal Moon Rashi, Lagna, and active Vimshottari Dasha."
    }</p>
    <div class="quarters-stack">
      ${qFirst4.length ? qFirst4.map(renderQuarterCard).join("") : `<p>${isSi ? "ගෝචර දත්ත පූරණය සඳහා අන්තර්ජාල සම්බන්ධතාවය අවශ්‍ය වේ." : "Online ephemeris module required to compute future transits."}</p>`}
    </div>
  `;
  pages.push(wrapSheet(19, isSi ? "පරිච්ඡේදය 9: ඉදිරි වසර 1 අනාවැකිය" : "Ch 9: Year 1 Forecast", ch9Page19));

  const ch9Page20 = `
    <div class="chapter-sub-header">
      <span>${isSi ? "පරිච්ඡේදය 09 — දෙවැනි වසර (කාර්තු 5 – 8)" : "CHAPTER 09 — YEAR 2 (QUARTERS 5 – 8)"}</span>
      <h3>${isSi ? "ඉදිරි මාස 13 සිට 24 දක්වා ගෝචර සහ දශා අනාවැකිය" : "Months 13 to 24 Transit & Dasha Outlook"}</h3>
    </div>
    <div class="quarters-stack">
      ${qNext4.map(renderQuarterCard).join("")}
    </div>
  `;
  pages.push(wrapSheet(20, isSi ? "පරිච්ඡේදය 9: ඉදිරි වසර 2 අනාවැකිය" : "Ch 9: Year 2 Forecast", ch9Page20));

  // =========================================================================
  // PAGE 21: CHAPTER 10 — APALA, SADE SATI & DOSHAS
  // =========================================================================
  const ss = analysis.doshas.sadeSati;
  const kd = analysis.doshas.kujaDosha;
  const ks = analysis.doshas.kalaSarpa;

  const ssSpans = ss.currentOrNextCycle?.spans || [];
  const ssRows = ssSpans.map((sp) => {
    const pName = sp.phase === 1
      ? (isSi ? "1. ආරම්භක (12 වැන්න)" : "1. Rising (12th)")
      : sp.phase === 2
      ? (isSi ? "2. ජන්ම ඒරාෂ්ඨකය (1 වැන්න)" : "2. Peak Janma (1st)")
      : (isSi ? "3. අවසාන (2 වැන්න)" : "3. Setting (2nd)");
    return `<tr>
      <td>${esc(pName)}</td>
      <td>${esc(rashiName(sp.sign, lang))}</td>
      <td>${esc(isSi ? sp.startSi : sp.startEn)}</td>
      <td>${esc(isSi ? sp.endSi : sp.endEn)}</td>
    </tr>`;
  }).join("");

  const ch10Page21 = `
    <div class="chapter-banner">
      <div class="cb-kicker">${isSi ? "පරිච්ඡේදය 10" : "CHAPTER 10"}</div>
      <h2>${esc(isSi ? CHAPTER_LIST[9].si : CHAPTER_LIST[9].en)}</h2>
    </div>

    <div class="report-card no-break">
      <h3>${isSi ? "සෙනසුරු ඒරාෂ්ඨකය (Sade Sati & Dhaiya)" : "Saturn Sade Sati & Dhaiya Assessment"}</h3>
      <div class="status-banner ${ss.active || ss.isDhaiya ? "sb-warn" : "sb-ok"}">
        <strong>${isSi ? "වත්මන් තත්ත්වය" : "Current Status"}:</strong> ${esc(isSi ? ss.statusLabelSi : ss.statusLabelEn)}
      </div>
      ${ss.rangeNote ? `<p class="mt-xs"><small>${esc(isSi ? ss.rangeNote.si : ss.rangeNote.en)}</small></p>` : ""}
      ${
        ssRows
          ? `<table class="data-table mt-sm">
              <thead><tr><th>${isSi ? "අදියර" : "Phase"}</th><th>${isSi ? "ශනි රාශිය" : "Saturn Sign"}</th><th>${isSi ? "ආරම්භය" : "Start"}</th><th>${isSi ? "අවසානය" : "End"}</th></tr></thead>
              <tbody>${ssRows}</tbody>
            </table>`
          : ""
      }
    </div>

    <div class="two-col-cards no-break">
      <div class="report-card">
        <h3>${isSi ? "භෞම දෝෂය (කුජ දෝෂ පරීක්ෂාව)" : "Kuja Dosha (Manglik Check)"}</h3>
        <p>${isSi
          ? `කුජ ග්‍රහයා ලග්නයෙන් ${kd.mFromLagna} වැන්නේ, සඳුගෙන් ${kd.mFromMoon} වැන්නේ සහ ශුක්‍රගෙන් ${kd.mFromVenus} වැන්නේ පිහිටයි. තත්ත්වය: <strong>${kd.level === "none" ? "භෞම දෝෂය නොමැත" : kd.level === "cancelled" ? "භෞම දෝෂය භංග වී ඇත" : kd.level === "mild" ? "මෘදු භෞම තත්ත්වය" : "සැලකිලිමත් විය යුතු භෞම පිහිටීම"}</strong>.`
          : `Mars sits in H${kd.mFromLagna} from Lagna, H${kd.mFromMoon} from Moon, and H${kd.mFromVenus} from Venus. Level: <strong>${kd.level.toUpperCase()}</strong>.`
        }</p>
        ${
          kd.cancellations.length
            ? `<ul class="bullet-gold mt-xs">${kd.cancellations.map((c) => `<li>${esc(isSi ? c.si : c.en)}</li>`).join("")}</ul>`
            : ""
        }
      </div>

      <div class="report-card">
        <h3>${isSi ? "කාල සර්ප සහ රාහු-කේතු පරීක්ෂාව" : "Kala Sarpa & Rahu-Ketu Check"}</h3>
        <p>${isSi
          ? `<strong>කාල සර්ප පරීක්ෂාව:</strong> ${ks.present ? "සියලුම සප්ත ග්‍රහයන් රාහු-කේතු අක්ෂයේ එක් පසෙක පිහිටයි — විශාල අභිලාෂය හා අධ්‍යාත්මික විනය තුළින් මෙය සාර්ථක ශක්තියක් බවට පත් කළ හැකිය." : "කාල සර්ප යෝගයක් නොමැත (ග්‍රහයන් රාහු-කේතු අක්ෂය දෙපස සමබරව විසිරී ඇත)."}`
          : `<strong>Kala Sarpa Check:</strong> ${ks.present ? "All 7 classical planets lie within one Rahu-Ketu hemisphere — channeled through discipline, this fuels focused life milestones." : "No Kala Sarpa Yoga present; planets are distributed across both sides of the nodal axis."}`
        }</p>
        <p class="mt-xs">${isSi
          ? `රාහු (${B.Rahu.house} වැන්න) සහ කේතු (${B.Ketu.house} වැන්න) අක්ෂය නිසා හදිසි ආවේගශීලී තීරණ වෙනුවට සන්සුන් විමර්ශනය අනුගමනය කිරීම සුබ වේ.`
          : `With Rahu in House ${B.Rahu.house} and Ketu in House ${B.Ketu.house}, calm verification protects against impulsive choices.`
        }</p>
      </div>
    </div>
  `;
  pages.push(wrapSheet(21, isSi ? "පරිච්ඡේදය 10: අපල හා දෝෂ" : "Ch 10: Sade Sati & Doshas", ch10Page21));

  // =========================================================================
  // PAGES 22–23: CHAPTER 11 — TRADITIONAL REMEDIES & MANTRAS
  // =========================================================================
  const prioRemedies = analysis.remedies.priority;
  const lagnaPlanetMeta = PLANETS[analysis.remedies.lagnaLord];

  const ch11Page22 = `
    <div class="chapter-banner">
      <div class="cb-kicker">${isSi ? "පරිච්ඡේදය 11" : "CHAPTER 11"}</div>
      <h2>${esc(isSi ? CHAPTER_LIST[10].si : CHAPTER_LIST[10].en)}</h2>
    </div>

    <p class="lead-para">${isSi
      ? "ඔබේ වත්මන් දශා අධිපතීන්, ඒරාෂ්ඨක තත්ත්වය සහ දුර්වල ග්‍රහ පිහිටීම් අනුව පෞද්ගලිකව තෝරාගත් ශ්‍රී ලාංකික සාම්ප්‍රදායික බෝධි පූජා සහ දානමය පින්කම් පහත දැක්වේ."
      : "Personalized Sri Lankan Bodhi Pooja, charitable Dana, and alignment practices tailored to your active Dashas, transits, and planetary strengths."
    }</p>

    ${prioRemedies.slice(0, 3).map((item) => {
      const pMeta = PLANETS[item.key];
      const pl = plLib[item.key];
      return `
        <div class="remedy-card no-break">
          <div class="rc-head">
            <strong>${esc(planetName(item.key, lang))} (${esc(isSi ? pMeta.daySi : pMeta.dayEn)})</strong>
            <span class="rc-reason">${esc(isSi ? item.reasonSi : item.reasonEn)}</span>
          </div>
          <p><strong>${isSi ? "බෝධි පූජාව" : "Bodhi Pooja"}:</strong> ${esc(pl.bodhiPooja)}</p>
          <p><strong>${isSi ? "දානමය පින්කම" : "Dana / Charity"}:</strong> ${esc(pl.dana)}</p>
        </div>
      `;
    }).join("")}

    <div class="report-card no-break">
      <h3>${isSi ? "ඔබේ සුබ වර්ණ, දින, දිසා සහ වෘක්ෂය" : "Your Auspicious Colors, Days, Directions & Sacred Tree"}</h3>
      <div class="kv-grid-3">
        <div class="kv-box"><span>${isSi ? "සුබ දින" : "Lucky Day"}</span><strong>${esc(isSi ? lagnaPlanetMeta.daySi : lagnaPlanetMeta.dayEn)}</strong></div>
        <div class="kv-box"><span>${isSi ? "සුබ වර්ණ" : "Lucky Colors"}</span><strong>${esc(isSi ? RASHIS[chart.lagna.sign].colorSi : RASHIS[chart.lagna.sign].colorEn)}</strong></div>
        <div class="kv-box"><span>${isSi ? "සුබ දිසාව" : "Lucky Direction"}</span><strong>${esc(isSi ? RASHIS[chart.lagna.sign].dirSi : RASHIS[chart.lagna.sign].dirEn)}</strong></div>
        <div class="kv-box"><span>${isSi ? "නැකැත් වෘක්ෂය" : "Nakshatra Tree"}</span><strong>${esc(isSi ? nakMeta.treeSi : nakMeta.treeEn)}</strong></div>
        <div class="kv-box"><span>${isSi ? "ලග්න වෘක්ෂය" : "Lagna Tree"}</span><strong>${esc(isSi ? lagnaPlanetMeta.treeSi : lagnaPlanetMeta.treeEn)}</strong></div>
        <div class="kv-box"><span>${isSi ? "සුබ අංක" : "Lucky Numbers"}</span><strong>${esc(lagnaInfo.luckyNumbers)}</strong></div>
      </div>
    </div>
  `;
  pages.push(wrapSheet(22, isSi ? "පරිච්ඡේදය 11: බෝධි පූජා හා ප්‍රතිකර්ම" : "Ch 11: Remedies & Bodhi Pooja", ch11Page22));

  const ch11Page23 = `
    <div class="chapter-sub-header">
      <span>${isSi ? "පරිච්ඡේදය 11 (ඉතිරි කොටස)" : "CHAPTER 11 (CONTINUED)"}</span>
      <h3>${isSi ? "නවග්‍රහ ශාන්ති ගාථා සහ මැණික් පැළඳීමේ උපදෙස්" : "Planetary Mantras (Gathas) & Gemstone Guidance"}</h3>
    </div>

    ${prioRemedies.slice(0, 3).map((item) => {
      const pl = plLib[item.key];
      return `
        <div class="mantra-card no-break">
          <h4>☸ ${esc(planetName(item.key, lang))} ${isSi ? "ශාන්ති ගාථාව" : "Peace Mantra"}</h4>
          <pre class="mantra-verse">${esc(pl.gatha)}</pre>
          <p class="mantra-meaning"><em>${esc(pl.gathaMeaning)}</em></p>
        </div>
      `;
    }).join("")}

    <div class="disclaimer-box no-break">
      <h4>${isSi ? "💎 මැණික් පැළඳීම පිළිබඳ විශේෂ උපදෙස (Gemstone Caution)" : "💎 Responsible Gemstone Guidance"}</h4>
      <p>${isSi
        ? `ඔබේ ලග්නාධිපති (${planetName(analysis.remedies.lagnaLord, "si")}) සඳහා සාම්ප්‍රදායිකව <strong>${lagnaPlanetMeta.gemSi}</strong> සඳහන් වුවද, ප්‍රබල මැණික් වර්ග (විශේෂයෙන් කාකනිල්, රතු කොරල්, ගෝමේද හෝ පද්මරාග) පැළඳීමට පෙර සුදුසුකම් ලත් පළපුරුදු ජ්‍යෝතිෂවේදියෙකු ලවා දශා-ගෝචර හා මැණික් ගැළපීම පෞද්ගලිකව පරීක්ෂා කරගැනීම අනිවාර්යයෙන් නිර්දේශ කරමු. බෝධි පූජා, පිරිත් ශ්‍රවණය සහ දානමය පින්කම් සැමට සැමදා සුරක්ෂිත හා අතිප්‍රබල ශාන්තිකර්ම වේ.`
        : `While <strong>${lagnaPlanetMeta.gemEn}</strong> corresponds traditionally to your Lagna Lord (${analysis.remedies.lagnaLord}), we strongly advise consulting a qualified astrologer before wearing high-potency gemstones (especially Blue Sapphire, Red Coral, Hessonite, or Ruby). Spiritual charity, Bodhi Pooja, and Pirith recitation remain universally safe and deeply effective.`
      }</p>
    </div>
  `;
  pages.push(wrapSheet(23, isSi ? "පරිච්ඡේදය 11: මන්ත්‍ර හා මැණික්" : "Ch 11: Mantras & Gemstones", ch11Page23));

  // =========================================================================
  // PAGE 24: CHAPTER 12 — 30-DAY ACTION PLAN & CLOSING BLESSING
  // =========================================================================
  const ch12Page24 = `
    <div class="chapter-banner">
      <div class="cb-kicker">${isSi ? "පරිච්ඡේදය 12" : "CHAPTER 12"}</div>
      <h2>${esc(isSi ? CHAPTER_LIST[11].si : CHAPTER_LIST[11].en)}</h2>
    </div>

    <div class="weeks-grid no-break">
      <div class="week-box">
        <h4>${isSi ? "සතිය 1 — පිරිසිදු ආරම්භය" : "Week 1 — Clear Foundation"}</h4>
        <label class="chk-line">☐ ${isSi ? "ඔබේ සුබ දිනයේ බෝධි පූජාවක් හෝ මල්-පහන් පූජාවක් පවත්වන්න." : "Perform a calm morning prayer or Bodhi Pooja on your lucky day."}</label>
        <label class="chk-line">☐ ${isSi ? "ඉදිරි මාස 3 සඳහා ප්‍රධාන වෘත්තීය/මූල්‍ය ඉලක්ක 3ක් ලියාගන්න." : "Write down your top 3 career & financial priorities for the next 90 days."}</label>
        <label class="chk-line">☐ ${isSi ? "දිනපතා විනාඩි 10ක ආනාපානසති/මෛත්‍රී භාවනාව අරඹන්න." : "Start 10 minutes of daily breath mindfulness."}</label>
      </div>
      <div class="week-box">
        <h4>${isSi ? "සතිය 2 — ආර්ථික හා වෘත්තීය විනය" : "Week 2 — Career & Wealth Discipline"}</h4>
        <label class="chk-line">☐ ${isSi ? "මාසික අයවැය සමාලෝචනය කර ඉතිරි කිරීමේ ප්‍රතිශතය ස්ථිර කරන්න." : "Audit monthly budget and lock in a steady savings allocation."}</label>
        <label class="chk-line">☐ ${isSi ? "වෘත්තීය කුසලතාවක් දියුණු කිරීමට පැය 3ක් වෙන් කරන්න." : "Dedicate 3 focused hours to upgrading a high-value skill."}</label>
        <label class="chk-line">☐ ${isSi ? "ප්‍රමුඛ ග්‍රහයාට අදාළ කුඩා දානමය පින්කමක් සිදු කරන්න." : "Complete one quiet charitable Dana aligned with your priority planet."}</label>
      </div>
      <div class="week-box">
        <h4>${isSi ? "සතිය 3 — සබඳතා සහ සුවතාව" : "Week 3 — Relationships & Vitality"}</h4>
        <label class="chk-line">☐ ${isSi ? "දෙමාපියන්, සහකරු හෝ වැඩිහිටියන් සමඟ ගුණාත්මක කාලයක් ගත කරන්න." : "Spend unhurried, appreciative time with family or your partner."}</label>
        <label class="chk-line">☐ ${isSi ? "නින්දට පෙර පැයක් තිරවලින් ඈත්ව සුව නින්දක් පුරුදු කරන්න." : "Practice a 60-minute pre-sleep digital sunset."}</label>
        <label class="chk-line">☐ ${isSi ? "ඔබේ ප්‍රමුඛ ග්‍රහ ගාථාව හෝ පිරිත සතිය පුරා ශ්‍රවණය/සජ්ඣායනය කරන්න." : "Recite or listen to your recommended peace mantra / Pirith."}</label>
      </div>
      <div class="week-box">
        <h4>${isSi ? "සතිය 4 — සමාලෝචනය සහ ඉදිරි පියවර" : "Week 4 — Review & Momentum"}</h4>
        <label class="chk-line">☐ ${isSi ? "පසුගිය දින 21 තුළ ලැබුණු මානසික හා ප්‍රායෝගික ප්‍රගතිය සටහන් කරන්න." : "Journal the tangible and inner shifts achieved over the past 21 days."}</label>
        <label class="chk-line">☐ ${isSi ? "පරිච්ඡේදය 9 හි ඊළඟ කාර්තුවට අදාළ සුබ අවස්ථා සැලසුම් කරන්න." : "Align next month's plans with your upcoming quarter forecast in Ch. 9."}</label>
        <label class="chk-line">☐ ${isSi ? "ලද සියලු ආශිර්වාද වෙනුවෙන් කෘතඥතා සටහනක් තබන්න." : "Write a closing gratitude note for every blessing in your life."}</label>
      </div>
    </div>

    <div class="notes-box no-break">
      <h4>${isSi ? "පෞද්ගලික සටහන් සහ අධිෂ්ඨාන (Personal Notes)" : "Personal Reflections & Intentions"}</h4>
      <div class="note-line"></div>
      <div class="note-line"></div>
      <div class="note-line"></div>
      <div class="note-line"></div>
    </div>

    <div class="closing-blessing no-break">
      <div class="blessing-pali">“භවතු සබ්බ මංගලං — රක්ඛන්තු සබ්බ දේවතා”</div>
      <p>${isSi
        ? "ත්‍රිවිධ රත්නයේ ආශිර්වාදයෙන් සහ සියලු සුභ ග්‍රහ කිරණවල සෙත ශාන්තියෙන් ඔබට නිදුක් නිරෝගී, සෞභාග්‍යමත් සහ ප්‍රඥාවන්ත අනාගතයක් උදා වේවා!"
        : "May all auspicious blessings illuminate your path with clarity, health, harmony, and enduring prosperity!"
      }</p>
      <div class="closing-disclaimer">${isSi
        ? "සැලකිය යුතුයි: මෙම වාර්තාව සාම්ප්‍රදායික ශ්‍රී ලාංකික/වෛදික ජ්‍යෝතිෂ්‍ය දැනුම මත පදනම් වූ සංස්කෘතික හා ආධ්‍යාත්මික මගපෙන්වීමකි — වෛද්‍ය, නීතිමය හෝ සහතික කළ මූල්‍ය උපදෙසක් නොවේ."
        : "Disclaimer: Traditional Sri Lankan & Vedic astrological guide for cultural, spiritual, and personal reflection — not medical, legal, or guaranteed financial advice."
      }</div>
      ${CONFIG.WHATSAPP_SHARE_FOOTER ? `<div class="closing-contact">${esc(CONFIG.WHATSAPP_SHARE_FOOTER)}</div>` : ""}
      ${CONFIG.CONTACT_EMAIL ? `<div class="closing-contact">${esc(CONFIG.CONTACT_EMAIL)}</div>` : ""}
    </div>
  `;
  pages.push(wrapSheet(24, isSi ? "පරිච්ඡේදය 12: දින 30 සැලැස්ම" : "Ch 12: 30-Day Plan", ch12Page24));

  return pages.join("\n");
}
