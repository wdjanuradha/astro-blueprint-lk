/**
 * Main Application Controller — index.html
 * Handles Starfield Canvas, i18n SI/EN toggle, 3-step Wizard (Mode A),
 * Photo Attach & Manual Kotu Entry (Mode B), Live Dashboard, Saved Drawer & JSON Backup.
 */
import { CONFIG } from "../config.js";
import { checkReportAccess } from "./report-access.js";
import {
  RASHIS,
  PLANETS,
  PLANET_ORDER,
  CHAPTER_LIST,
  t,
  rashiName,
  planetName,
  nakshatraName
} from "./i18n-si-en.js";
import {
  computeModeAChart,
  computeModeBChart,
  resolveSriLankaTimezone,
  formatDeg,
  formatDateYMD
} from "./astro-engine.js";
import { analyzeChart } from "./astro-analysis.js";
import { renderKotuChartSVG, renderStrengthBarChartSVG } from "./chart-svg.js";
import {
  getSavedLanguage,
  setSavedLanguage,
  listSavedReports,
  saveReportRecord,
  setActiveReport,
  deleteSavedReport,
  saveTempPhoto,
  compressImageFile,
  exportReportJSON,
  importReportJSON
} from "./storage.js";

const state = {
  lang: getSavedLanguage(),
  mode: "A", // "A" | "B"
  step: 1, // 1 | 2 | 3
  cities: [],
  selectedCity: null,
  customCoords: false,
  currentRecord: null,
  tempPhotos: {
    lagnaKey: null,
    navamsaKey: null
  }
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

/* =========================================================================
   1. CELESTIAL STARFIELD CANVAS
   ========================================================================= */
function initStarfield() {
  const canvas = $("#starfield-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let stars = [];
  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const count = Math.min(110, Math.floor((canvas.width * canvas.height) / 16000));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.4 + 0.35,
      a: Math.random() * 0.65 + 0.15,
      d: (Math.random() * 0.008 + 0.003) * (Math.random() > 0.5 ? 1 : -1),
      gold: Math.random() > 0.72
    }));
  };

  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const s of stars) {
      if (!prefersReduced) {
        s.a += s.d;
        if (s.a > 0.85 || s.a < 0.12) s.d *= -1;
      }
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.gold
        ? `rgba(212, 175, 55, ${s.a.toFixed(2)})`
        : `rgba(245, 242, 233, ${(s.a * 0.75).toFixed(2)})`;
      ctx.fill();
    }
    if (!prefersReduced) requestAnimationFrame(draw);
  };

  resize();
  draw();
  window.addEventListener("resize", resize);
}

/* =========================================================================
   2. TOAST & ERROR FEEDBACK
   ========================================================================= */
function showToast(msg, isError = false) {
  const el = $("#toast-banner");
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle("toast-error", isError);
  el.classList.add("visible");
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove("visible"), 4200);
}

/* =========================================================================
   3. INTERNATIONALIZATION (SI / EN)
   ========================================================================= */
function applyLanguage() {
  const lang = state.lang;
  document.documentElement.lang = lang === "si" ? "si" : "en";

  $$("[data-i18n]").forEach((node) => {
    const key = node.getAttribute("data-i18n");
    node.textContent = t(lang, key);
  });

  $$("[data-i18n-placeholder]").forEach((node) => {
    const key = node.getAttribute("data-i18n-placeholder");
    node.placeholder = t(lang, key);
  });

  const btnSi = $("#lang-si-btn");
  const btnEn = $("#lang-en-btn");
  if (btnSi && btnEn) {
    btnSi.classList.toggle("active", lang === "si");
    btnEn.classList.toggle("active", lang === "en");
  }

  renderChaptersShowcase();
  renderCityDropdown($("#city-search")?.value || "");
  updateTimezoneBadge();
  renderManualKotuGrid();
  renderSavedDrawer();
  if (state.currentRecord) {
    renderPreviewDashboard(state.currentRecord);
  }
}

function renderChaptersShowcase() {
  const grid = $("#chapters-grid");
  if (!grid) return;
  const isSi = state.lang === "si";
  grid.innerHTML = CHAPTER_LIST.map(
    (ch) => `
      <article class="chapter-card">
        <div class="cc-top">
          <span class="cc-num">${String(ch.num).padStart(2, "0")}</span>
          <span class="cc-icon" aria-hidden="true">${ch.icon}</span>
        </div>
        <h3>${isSi ? ch.si : ch.en}</h3>
        <p>${isSi ? ch.descSi : ch.descEn}</p>
      </article>
    `
  ).join("");
}

/* =========================================================================
   4. SRI LANKAN CITIES LOADER & SEARCHABLE SELECTOR
   ========================================================================= */
async function loadCities() {
  try {
    const res = await fetch("./data/sl-cities.json");
    if (!res.ok) throw new Error("City list load failed");
    state.cities = await res.json();
  } catch {
    state.cities = [
      { id: "colombo", nameEn: "Colombo", nameSi: "කොළඹ", district: "Colombo", lat: 6.9271, lon: 79.8612 },
      { id: "kandy", nameEn: "Kandy", nameSi: "මහනුවර", district: "Kandy", lat: 7.2906, lon: 80.6337 },
      { id: "galle", nameEn: "Galle", nameSi: "ගාල්ල", district: "Galle", lat: 6.0535, lon: 80.221 }
    ];
  }
  state.selectedCity = state.cities[0];
  renderCityDropdown("");
  syncCityCoords();
}

function renderCityDropdown(filterText = "") {
  const sel = $("#birth-place-select");
  if (!sel) return;
  const q = filterText.trim().toLowerCase();
  const isSi = state.lang === "si";

  const filtered = state.cities.filter(
    (c) =>
      !q ||
      c.nameEn.toLowerCase().includes(q) ||
      c.nameSi.toLowerCase().includes(q) ||
      c.district.toLowerCase().includes(q)
  );

  const curVal = state.customCoords ? "__custom__" : state.selectedCity?.id || "colombo";
  sel.innerHTML =
    filtered
      .map(
        (c) =>
          `<option value="${c.id}" ${c.id === curVal ? "selected" : ""}>${
            isSi ? `${c.nameSi} (${c.nameEn})` : `${c.nameEn} (${c.nameSi})`
          } — ${c.district}</option>`
      )
      .join("") +
    `<option value="__custom__" ${curVal === "__custom__" ? "selected" : ""}>✦ ${t(state.lang, "customCoordsOption")}</option>`;

  if (filtered.length > 0 && !state.customCoords && !filtered.some((c) => c.id === curVal)) {
    state.selectedCity = filtered[0];
    sel.value = filtered[0].id;
    syncCityCoords();
  }
}

function syncCityCoords() {
  const customBox = $("#custom-coords-box");
  const latEl = $("#input-lat");
  const lonEl = $("#input-lon");
  if (customBox) customBox.hidden = !state.customCoords;
  if (!state.customCoords && state.selectedCity && latEl && lonEl) {
    latEl.value = state.selectedCity.lat;
    lonEl.value = state.selectedCity.lon;
  }
}

/* =========================================================================
   5. HISTORICAL SRI LANKA TIMEZONE BADGE
   ========================================================================= */
function updateTimezoneBadge() {
  const dob = $("#input-dob")?.value;
  const tob = $("#input-unknown-time")?.checked ? "12:00" : $("#input-tob")?.value || "12:00";
  const manualEnabled = $("#toggle-manual-offset")?.checked;
  const manualVal = $("#input-manual-offset")?.value;

  const badgeEl = $("#tz-resolved-label");
  const alertEl = $("#tz-historical-alert");
  if (!dob || !badgeEl || !alertEl) return;

  const [y, m, d] = dob.split("-").map(Number);
  const [h, min] = tob.split(":").map(Number);
  if (!y || !m || !d) return;

  const tz = resolveSriLankaTimezone(y, m, d, h || 12, min || 0, manualEnabled ? manualVal : null);
  badgeEl.textContent = `${tz.offsetLabel} (${tz.isManualOverride ? "Manual" : "Asia/Colombo"})`;

  if (tz.isHistoricalShift || tz.isManualOverride) {
    alertEl.hidden = false;
    alertEl.textContent = state.lang === "si" ? tz.badgeSi : tz.badgeEn;
  } else {
    alertEl.hidden = true;
    alertEl.textContent = "";
  }
}

/* =========================================================================
   6. WIZARD NAVIGATION & MODE SWITCHER
   ========================================================================= */
function setWizardStep(stepNum) {
  state.step = Math.max(1, Math.min(3, stepNum));
  $$(".wizard-step-pane").forEach((pane) => {
    pane.hidden = Number(pane.dataset.step) !== state.step;
  });
  $$(".step-pill").forEach((pill) => {
    const n = Number(pill.dataset.step);
    pill.classList.toggle("active", n === state.step);
    pill.classList.toggle("done", n < state.step);
  });
}

function validateStep(stepNum) {
  const isSi = state.lang === "si";
  if (stepNum === 1) {
    const name = $("#input-name").value.trim();
    if (!name) {
      showToast(isSi ? "කරුණාකර ඔබේ නම ඇතුළත් කරන්න." : "Please enter your full name.", true);
      $("#input-name").focus();
      return false;
    }
  }
  if (stepNum === 2) {
    const dob = $("#input-dob").value;
    if (!dob) {
      showToast(isSi ? "කරුණාකර උපන් දිනය තෝරන්න." : "Please select Date of Birth.", true);
      return false;
    }
    const year = Number(dob.split("-")[0]);
    if (year < 1900 || year > 2099) {
      showToast(isSi ? "උපන් වර්ෂය 1900 සහ 2099 අතර විය යුතුය." : "Birth year must be between 1900 and 2099.", true);
      return false;
    }
    const lat = Number($("#input-lat").value);
    const lon = Number($("#input-lon").value);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lon) || lon < -180 || lon > 180) {
      showToast(isSi ? "වලංගු අක්ෂාංශ / දේශාංශ ඇතුළත් කරන්න." : "Please enter valid latitude and longitude.", true);
      return false;
    }
  }
  return true;
}

function setMode(mode) {
  state.mode = mode === "B" ? "B" : "A";
  $("#mode-a-btn")?.classList.toggle("active", state.mode === "A");
  $("#mode-b-btn")?.classList.toggle("active", state.mode === "B");
  const paneA = $("#mode-a-panel");
  const paneB = $("#mode-b-panel");
  if (paneA) paneA.hidden = state.mode !== "A";
  if (paneB) paneB.hidden = state.mode !== "B";
}

/* =========================================================================
   7. MODE B: PHOTO UPLOAD & MANUAL KOTU GRID
   ========================================================================= */
function renderManualKotuGrid() {
  const container = $("#manual-planets-grid");
  const lagnaSel = $("#manual-lagna-sign");
  const d9LagnaSel = $("#manual-d9-lagna-sign");
  if (!container || !lagnaSel || !d9LagnaSel) return;

  const isSi = state.lang === "si";
  const signOptionsHtml = (selectedIdx) =>
    RASHIS.map(
      (r) => `<option value="${r.id}" ${r.id === selectedIdx ? "selected" : ""}>${isSi ? r.si : r.en}</option>`
    ).join("");

  const curLagna = Number(lagnaSel.value || 0);
  const curD9Lagna = Number(d9LagnaSel.value || 0);
  lagnaSel.innerHTML = signOptionsHtml(curLagna);
  d9LagnaSel.innerHTML = signOptionsHtml(curD9Lagna);

  // Preserve current values if already rendered
  const existingVals = {};
  PLANET_ORDER.forEach((pKey, idx) => {
    const sEl = $(`#mp-d1-${pKey}`);
    const d9El = $(`#mp-d9-${pKey}`);
    const rEl = $(`#mp-retro-${pKey}`);
    existingVals[pKey] = {
      sign: sEl ? Number(sEl.value) : (idx * 2) % 12,
      d9: d9El ? Number(d9El.value) : (idx * 3) % 12,
      retro: rEl ? rEl.checked : pKey === "Rahu" || pKey === "Ketu"
    };
  });

  container.innerHTML = PLANET_ORDER.map((pKey) => {
    const p = PLANETS[pKey];
    const v = existingVals[pKey];
    return `
      <div class="manual-planet-row">
        <div class="mp-name"><strong>${isSi ? `${p.si} (${p.abbrSi})` : `${p.en} (${p.abbrEn})`}</strong></div>
        <select id="mp-d1-${pKey}" aria-label="${p.en} D1 Sign">${signOptionsHtml(v.sign)}</select>
        <select id="mp-d9-${pKey}" aria-label="${p.en} D9 Sign">${signOptionsHtml(v.d9)}</select>
        <label class="mp-retro-chk">
          <input type="checkbox" id="mp-retro-${pKey}" ${v.retro ? "checked" : ""}/>
          <span>${isSi ? "වක්‍ර (ව)" : "Retro"}</span>
        </label>
      </div>
    `;
  }).join("");
}

async function handlePhotoUpload(inputEl, which) {
  const file = inputEl.files?.[0];
  if (!file) return;
  try {
    const dataUrl = await compressImageFile(file, 1200, 0.82);
    const key = `${which}_${Date.now()}`;
    saveTempPhoto(key, dataUrl);
    if (which === "lagna") {
      state.tempPhotos.lagnaKey = key;
      const prev = $("#lagna-photo-preview");
      if (prev) {
        prev.src = dataUrl;
        prev.hidden = false;
      }
    } else {
      state.tempPhotos.navamsaKey = key;
      const prev = $("#navamsa-photo-preview");
      if (prev) {
        prev.src = dataUrl;
        prev.hidden = false;
      }
    }
    showToast(state.lang === "si" ? "ඡායාරූපය සුරක්ෂිතව සකස් විය (PDF පිටු 2 ට එක් වේ)." : "Photo compressed locally for Page 2 of PDF.");
  } catch {
    showToast(state.lang === "si" ? "ඡායාරූපය පූරණය කිරීමේ දෝෂයකි." : "Could not process image file.", true);
  }
}

/* =========================================================================
   8. GENERATE CHART & INSTANT PREVIEW DASHBOARD
   ========================================================================= */
async function handleGenerateModeA(e) {
  if (e) e.preventDefault();
  if (!validateStep(1) || !validateStep(2)) return;

  const btn = $("#generate-mode-a-btn");
  const origText = btn?.textContent;
  if (btn) {
    btn.disabled = true;
    btn.textContent = t(state.lang, "calculatingBtn");
  }

  try {
    const placeNameSi = state.customCoords
      ? `අක්ෂාංශ ${$("#input-lat").value}°, දේශාංශ ${$("#input-lon").value}°`
      : state.selectedCity?.nameSi || "කොළඹ";
    const placeNameEn = state.customCoords
      ? `${$("#input-lat").value}°N, ${$("#input-lon").value}°E`
      : state.selectedCity?.nameEn || "Colombo";

    const chart = await computeModeAChart({
      name: $("#input-name").value.trim(),
      gender: document.querySelector('input[name="gender"]:checked')?.value || "male",
      dob: $("#input-dob").value,
      tob: $("#input-tob").value,
      unknownTime: $("#input-unknown-time").checked,
      placeNameSi,
      placeNameEn,
      lat: $("#input-lat").value,
      lon: $("#input-lon").value,
      useManualOffset: $("#toggle-manual-offset").checked,
      manualOffsetMinutes: $("#input-manual-offset").value,
      nodeMode: $("#input-node-mode").value
    });

    const analysis = analyzeChart(chart);
    const saved = saveReportRecord(chart, analysis);
    state.currentRecord = saved;
    renderPreviewDashboard(saved);
    renderSavedDrawer();
    $("#preview-dashboard")?.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (err) {
    console.error(err);
    showToast(err.message || "Calculation error", true);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = origText;
    }
  }
}

async function handleGenerateModeB(e) {
  if (e) e.preventDefault();
  const name = $("#manual-name").value.trim();
  if (!name) {
    showToast(state.lang === "si" ? "කරුණාකර සම්පූර්ණ නම ඇතුළත් කරන්න." : "Please enter your full name.", true);
    $("#manual-name").focus();
    return;
  }

  const btn = $("#generate-mode-b-btn");
  const origText = btn?.textContent;
  if (btn) {
    btn.disabled = true;
    btn.textContent = t(state.lang, "calculatingBtn");
  }

  try {
    const planets = {};
    for (const pKey of PLANET_ORDER) {
      planets[pKey] = {
        sign: Number($(`#mp-d1-${pKey}`).value),
        d9: Number($(`#mp-d9-${pKey}`).value),
        retro: Boolean($(`#mp-retro-${pKey}`).checked)
      };
    }

    const chart = await computeModeBChart({
      name,
      gender: document.querySelector('input[name="manual-gender"]:checked')?.value || "male",
      dob: $("#manual-dob")?.value || "",
      tob: $("#manual-tob")?.value || "",
      lagnaSign: Number($("#manual-lagna-sign").value),
      d9LagnaSign: Number($("#manual-d9-lagna-sign").value),
      planets,
      lagnaPhotoKey: state.tempPhotos.lagnaKey,
      navamsaPhotoKey: state.tempPhotos.navamsaKey
    });

    const analysis = analyzeChart(chart);
    const saved = saveReportRecord(chart, analysis);
    state.currentRecord = saved;
    renderPreviewDashboard(saved);
    renderSavedDrawer();
    $("#preview-dashboard")?.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (err) {
    console.error(err);
    showToast(err.message || "Manual chart error", true);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = origText;
    }
  }
}

async function loadSampleColomboChart() {
  setMode("A");
  $("#input-name").value = state.lang === "si" ? "කවිඳු සඳරුවන් පෙරේරා" : "Kavindu Sandaruwan Perera";
  $("#input-dob").value = "1992-09-18";
  $("#input-tob").value = "08:42";
  $("#input-unknown-time").checked = false;
  $("#input-tob").disabled = false;
  $("#unknown-time-notice").hidden = true;
  state.customCoords = false;
  state.selectedCity = state.cities.find((c) => c.id === "colombo") || state.cities[0];
  renderCityDropdown("");
  syncCityCoords();
  updateTimezoneBadge();
  setWizardStep(3);
  await handleGenerateModeA();
}

function renderPreviewDashboard(record) {
  const dash = $("#preview-dashboard");
  if (!dash || !record) return;
  dash.hidden = false;

  const { chart, analysis } = record;
  const lang = state.lang;
  const isSi = lang === "si";
  const P = chart.profile;

  // Notices
  const noticesEl = $("#dash-notices");
  if (noticesEl) {
    const items = [];
    if (P.tzInfo?.isHistoricalShift) {
      items.push(`<div class="dash-alert info">${isSi ? P.tzInfo.badgeSi : P.tzInfo.badgeEn}</div>`);
    }
    if (P.timeUnknown) {
      items.push(`<div class="dash-alert warn">${t(lang, "unknownTimeNotice")}</div>`);
    }
    if (chart.dashaUnavailable) {
      items.push(`<div class="dash-alert warn">${t(lang, "manualDashaNote")}</div>`);
    }
    noticesEl.innerHTML = items.join("");
  }

  // KPI Pills
  const maha = analysis.activeDasha?.maha;
  const antar = analysis.activeDasha?.antar;
  const dashaVal = maha
    ? `${planetName(maha.lord, lang)} / ${antar ? planetName(antar.lord, lang) : "—"}`
    : isSi ? "උපන් දිනය අවශ්‍යයි" : "DOB Required";

  const kpis = [
    { label: t(lang, "kpiLagna"), value: rashiName(chart.lagna.sign, lang) },
    { label: t(lang, "kpiRashi"), value: rashiName(chart.rashi, lang) },
    { label: t(lang, "kpiNakshatra"), value: `${nakshatraName(chart.nakshatra, lang)} (${chart.pada})` },
    {
      label: t(lang, "kpiPanchang"),
      value: `${isSi ? chart.panchang.tithi.si : chart.panchang.tithi.en} • ${isSi ? chart.panchang.yoga.si : chart.panchang.yoga.en}`
    },
    { label: t(lang, "kpiDasha"), value: dashaVal },
    {
      label: t(lang, "kpiSadeSati"),
      value: isSi ? analysis.doshas.sadeSati.statusLabelSi : analysis.doshas.sadeSati.statusLabelEn
    }
  ];

  $("#kpi-grid").innerHTML = kpis
    .map(
      (k) => `
      <div class="kpi-pill">
        <span class="kpi-lbl">${k.label}</span>
        <strong class="kpi-val">${k.value}</strong>
      </div>
    `
    )
    .join("");

  // SVG Charts (Dark Obsidian & Gold theme)
  $("#dash-d1-chart").innerHTML = renderKotuChartSVG(chart, { type: "D1", lang, theme: "dark" });
  $("#dash-d9-chart").innerHTML = renderKotuChartSVG(chart, { type: "D9", lang, theme: "dark" });
  $("#dash-strength-chart").innerHTML = renderStrengthBarChartSVG(analysis.dignities, { lang, theme: "dark" });

  // Planetary Degree Table
  const tbody = $("#dash-planet-tbody");
  if (tbody) {
    tbody.innerHTML = PLANET_ORDER.map((k) => {
      const b = chart.bodies[k];
      const d = analysis.dignities[k];
      return `<tr>
        <td><strong>${planetName(k, lang)}</strong>${d.isRetroActive ? (isSi ? " (ව)" : " (R)") : ""}</td>
        <td>${rashiName(b.sign, lang)}</td>
        <td>${b.house}</td>
        <td>${b.isManualApprox ? "—" : formatDeg(b.degInSign)}</td>
        <td>${nakshatraName(b.nak, lang)} (${b.pada})</td>
        <td>${rashiName(b.d9, lang)}</td>
        <td><span class="badge-dig dig-${d.dignity}">${isSi ? d.dignitySi : d.dignityEn} (${d.score}%)</span></td>
      </tr>`;
    }).join("");
  }
}

function buildWhatsAppSummaryText(record) {
  const { chart, analysis } = record;
  const lang = state.lang;
  const isSi = lang === "si";
  const maha = analysis.activeDasha?.maha;
  const antar = analysis.activeDasha?.antar;
  const yogasStr = analysis.yogas
    .filter((y) => y.strength !== "caution")
    .map((y) => (isSi ? y.nameSi : y.nameEn))
    .slice(0, 4)
    .join(", ");

  const lines = isSi
    ? [
        `✦ ${CONFIG.APP_NAME_SI} (${CONFIG.APP_NAME_EN}) ✦`,
        `නම: ${chart.profile.name}`,
        `උපන් විස්තර: ${chart.profile.dob || "—"} ${chart.profile.tob || ""} (${chart.profile.placeNameSi})`,
        `ලග්නය: ${rashiName(chart.lagna.sign, "si")} | චන්ද්‍ර රාශිය: ${rashiName(chart.rashi, "si")}`,
        `නැකත: ${nakshatraName(chart.nakshatra, "si")} (පාද ${chart.pada})`,
        maha ? `වත්මන් දශාව: ${planetName(maha.lord, "si")} / ${antar ? planetName(antar.lord, "si") : "—"}` : "",
        `සෙනසුරු ඒරාෂ්ඨකය: ${analysis.doshas.sadeSati.statusLabelSi}`,
        yogasStr ? `විශේෂ යෝග: ${yogasStr}` : "",
        `සම්පූර්ණ පිටු 24 වාර්තාව: ${CONFIG.SITE_URL}`
      ]
    : [
        `✦ ${CONFIG.APP_NAME_EN} (${CONFIG.APP_NAME_SI}) ✦`,
        `Name: ${chart.profile.name}`,
        `Birth: ${chart.profile.dob || "—"} ${chart.profile.tob || ""} (${chart.profile.placeNameEn})`,
        `Lagna: ${rashiName(chart.lagna.sign, "en")} | Moon Rashi: ${rashiName(chart.rashi, "en")}`,
        `Nakshatra: ${nakshatraName(chart.nakshatra, "en")} (Pada ${chart.pada})`,
        maha ? `Active Dasha: ${maha.lord} / ${antar ? antar.lord : "—"}` : "",
        `Sade Sati: ${analysis.doshas.sadeSati.statusLabelEn}`,
        yogasStr ? `Key Yogas: ${yogasStr}` : "",
        `Full 24-Page Report: ${CONFIG.SITE_URL}`
      ];

  return lines.filter(Boolean).join("\n");
}

/* =========================================================================
   9. SAVED REPORTS DRAWER
   ========================================================================= */
function renderSavedDrawer() {
  const listEl = $("#saved-reports-list");
  const countBadge = $("#saved-count-badge");
  const records = listSavedReports();
  if (countBadge) countBadge.textContent = String(records.length);
  if (!listEl) return;

  const lang = state.lang;
  if (records.length === 0) {
    listEl.innerHTML = `<p class="drawer-empty">${t(lang, "drawerEmpty")}</p>`;
    return;
  }

  listEl.innerHTML = records
    .map(
      (r) => `
      <div class="saved-item">
        <div class="si-info">
          <strong>${r.chart?.profile?.name || "—"}</strong>
          <small>${r.chart?.profile?.dob || "Manual"} • ${rashiName(r.chart?.lagna?.sign || 0, lang)} • ${formatDateYMD(r.savedAt, lang)}</small>
        </div>
        <div class="si-actions">
          <button type="button" class="btn-mini btn-gold" data-act="pdf" data-id="${r.id}">${t(lang, "openPdfShort")}</button>
          <button type="button" class="btn-mini" data-act="load" data-id="${r.id}">${t(lang, "loadDashShort")}</button>
          <button type="button" class="btn-mini btn-danger" data-act="del" data-id="${r.id}">${t(lang, "deleteShort")}</button>
        </div>
      </div>
    `
    )
    .join("");
}

function toggleDrawer(open) {
  const drawer = $("#saved-drawer");
  const backdrop = $("#drawer-backdrop");
  if (!drawer || !backdrop) return;
  drawer.classList.toggle("open", open);
  backdrop.hidden = !open;
}

/* =========================================================================
   10. BOOTSTRAP & EVENT WIRING
   ========================================================================= */
function renderOptionalFooterContacts() {
  const box = $("#footer-optional-contact");
  if (!box) return;
  const parts = [];
  if (CONFIG.WHATSAPP_SHARE_FOOTER) parts.push(`<span>${CONFIG.WHATSAPP_SHARE_FOOTER}</span>`);
  if (CONFIG.CONTACT_EMAIL) parts.push(`<span>${CONFIG.CONTACT_EMAIL}</span>`);
  if (parts.length) {
    box.innerHTML = parts.join(" • ");
    box.hidden = false;
  } else {
    box.hidden = true;
  }
}

function bindEvents() {
  // Language toggles
  $("#lang-si-btn")?.addEventListener("click", () => {
    state.lang = "si";
    setSavedLanguage("si");
    applyLanguage();
  });
  $("#lang-en-btn")?.addEventListener("click", () => {
    state.lang = "en";
    setSavedLanguage("en");
    applyLanguage();
  });

  // Hero buttons
  $("#hero-start-btn")?.addEventListener("click", () => {
    $("#wizard-section")?.scrollIntoView({ behavior: "smooth" });
  });
  $("#hero-sample-btn")?.addEventListener("click", loadSampleColomboChart);

  // Mode tabs
  $("#mode-a-btn")?.addEventListener("click", () => setMode("A"));
  $("#mode-b-btn")?.addEventListener("click", () => setMode("B"));

  // Wizard step navigation
  $$(".step-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      const target = Number(pill.dataset.step);
      if (target <= state.step || validateStep(state.step)) setWizardStep(target);
    });
  });
  $("#step1-next")?.addEventListener("click", () => {
    if (validateStep(1)) setWizardStep(2);
  });
  $("#step2-prev")?.addEventListener("click", () => setWizardStep(1));
  $("#step2-next")?.addEventListener("click", () => {
    if (validateStep(2)) setWizardStep(3);
  });
  $("#step3-prev")?.addEventListener("click", () => setWizardStep(2));

  // Unknown time checkbox
  $("#input-unknown-time")?.addEventListener("change", (e) => {
    const unk = e.target.checked;
    $("#input-tob").disabled = unk;
    $("#unknown-time-notice").hidden = !unk;
    updateTimezoneBadge();
  });

  // City search & selection
  $("#city-search")?.addEventListener("input", (e) => renderCityDropdown(e.target.value));
  $("#birth-place-select")?.addEventListener("change", (e) => {
    const val = e.target.value;
    if (val === "__custom__") {
      state.customCoords = true;
    } else {
      state.customCoords = false;
      state.selectedCity = state.cities.find((c) => c.id === val) || state.cities[0];
    }
    syncCityCoords();
  });

  // Historical timezone live resolution
  $("#input-dob")?.addEventListener("change", updateTimezoneBadge);
  $("#input-tob")?.addEventListener("change", updateTimezoneBadge);
  $("#toggle-manual-offset")?.addEventListener("change", (e) => {
    $("#manual-offset-wrap").hidden = !e.target.checked;
    updateTimezoneBadge();
  });
  $("#input-manual-offset")?.addEventListener("input", updateTimezoneBadge);

  // Form submissions
  $("#mode-a-form")?.addEventListener("submit", handleGenerateModeA);
  $("#mode-b-form")?.addEventListener("submit", handleGenerateModeB);

  // Mode B photo uploads
  $("#lagna-photo-input")?.addEventListener("change", (e) => handlePhotoUpload(e.target, "lagna"));
  $("#navamsa-photo-input")?.addEventListener("change", (e) => handlePhotoUpload(e.target, "navamsa"));

  // Dashboard Action Bar
  $("#open-pdf-btn")?.addEventListener("click", () => {
    if (!state.currentRecord) return;
    const access = checkReportAccess(state.currentRecord);
    if (!access.unlocked) return;
    setActiveReport(state.currentRecord);
    window.location.href = `./report.html?id=${encodeURIComponent(state.currentRecord.id)}`;
  });

  $("#export-json-btn")?.addEventListener("click", () => {
    if (state.currentRecord) exportReportJSON(state.currentRecord);
  });

  $("#import-json-btn")?.addEventListener("click", () => $("#import-json-input")?.click());
  $("#import-json-input")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const restored = await importReportJSON(file);
      state.currentRecord = restored;
      renderPreviewDashboard(restored);
      renderSavedDrawer();
      showToast(state.lang === "si" ? "වාර්තාව සාර්ථකව ප්‍රතිසාධනය විය!" : "Report restored from JSON!");
      $("#preview-dashboard")?.scrollIntoView({ behavior: "smooth" });
    } catch {
      showToast(state.lang === "si" ? "වලංගු JSON ගොනුවක් තෝරන්න." : "Invalid backup JSON file.", true);
    } finally {
      e.target.value = "";
    }
  });

  $("#copy-summary-btn")?.addEventListener("click", async () => {
    if (!state.currentRecord) return;
    const text = buildWhatsAppSummaryText(state.currentRecord);
    try {
      await navigator.clipboard.writeText(text);
      showToast(t(state.lang, "copiedToast"));
    } catch {
      showToast(state.lang === "si" ? "පිටපත් කිරීමට නොහැකි විය." : "Clipboard permission unavailable.", true);
    }
  });

  // Saved Reports Drawer
  $("#open-drawer-btn")?.addEventListener("click", () => {
    renderSavedDrawer();
    toggleDrawer(true);
  });
  $("#close-drawer-btn")?.addEventListener("click", () => toggleDrawer(false));
  $("#drawer-backdrop")?.addEventListener("click", () => toggleDrawer(false));

  $("#saved-reports-list")?.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-act]");
    if (!btn) return;
    const id = btn.dataset.id;
    const act = btn.dataset.act;
    const rec = listSavedReports().find((r) => r.id === id);

    if (act === "del") {
      deleteSavedReport(id);
      renderSavedDrawer();
      return;
    }
    if (!rec) return;

    if (act === "pdf") {
      setActiveReport(rec);
      window.location.href = `./report.html?id=${encodeURIComponent(rec.id)}`;
    } else if (act === "load") {
      state.currentRecord = rec;
      setActiveReport(rec);
      renderPreviewDashboard(rec);
      toggleDrawer(false);
      $("#preview-dashboard")?.scrollIntoView({ behavior: "smooth" });
    }
  });
}

async function init() {
  initStarfield();
  renderOptionalFooterContacts();
  bindEvents();
  await loadCities();
  setWizardStep(1);
  applyLanguage();

  // Check if a report already exists in storage so count badge is accurate
  const existing = listSavedReports();
  if (existing.length > 0 && $("#saved-count-badge")) {
    $("#saved-count-badge").textContent = String(existing.length);
  }
}

init();
