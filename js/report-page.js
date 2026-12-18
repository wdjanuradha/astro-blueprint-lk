/**
 * Printable A4 Report Controller — report.html
 * Handles Print-to-PDF trigger, Parchment/Dark theme toggle, SI/EN toggle,
 * JSON export, and Sinhala PDF Save helper modal.
 */
import { CONFIG } from "../config.js";
import { checkReportAccess } from "./report-access.js";
import { t } from "./i18n-si-en.js";
import { computeModeAChart } from "./astro-engine.js";
import { analyzeChart } from "./astro-analysis.js";
import { buildFullReportHTML } from "./report-generator.js";
import {
  getActiveReport,
  saveReportRecord,
  getSavedLanguage,
  setSavedLanguage,
  getSavedPrintTheme,
  setSavedPrintTheme,
  exportReportJSON
} from "./storage.js";

const state = {
  lang: getSavedLanguage(),
  theme: getSavedPrintTheme(), // "print" (Parchment & Gold) | "dark" (Celestial Dark)
  record: null
};

const $ = (sel) => document.querySelector(sel);

function applyToolbarLabels() {
  const lang = state.lang;
  document.documentElement.lang = lang === "si" ? "si" : "en";
  $("#btn-print-pdf").textContent = `🖨 ${t(lang, "reportToolbarPrint")}`;
  $("#btn-theme-toggle").textContent =
    state.theme === "dark"
      ? `☀ ${t(lang, "reportToolbarThemeParchment")}`
      : `☾ ${t(lang, "reportToolbarThemeDark")}`;
  $("#btn-lang-toggle").textContent = lang === "si" ? "EN / English" : "සිංහල (SI)";
  $("#btn-export-json").textContent = `⬇ ${t(lang, "exportJsonBtn")}`;
  $("#btn-back-dash").textContent = `← ${t(lang, "reportToolbarBack")}`;
  $("#btn-pdf-help").textContent = `? ${t(lang, "reportToolbarHelp")}`;

  document.body.classList.toggle("theme-dark-pdf", state.theme === "dark");
  document.body.classList.toggle("theme-parchment-pdf", state.theme !== "dark");
}

function renderReport() {
  const root = $("#report-root");
  if (!root) return;

  applyToolbarLabels();

  if (!state.record) {
    root.innerHTML = `
      <div class="empty-report-card">
        <h2>${CONFIG.APP_NAME_SI} — ${CONFIG.APP_NAME_EN}</h2>
        <p>${t(state.lang, "noReportFound")}</p>
        <div class="empty-actions">
          <button type="button" id="btn-load-sample-inline" class="tb-btn tb-gold">${t(state.lang, "loadSampleOnReport")}</button>
          <a href="./index.html" class="tb-btn">${t(state.lang, "reportToolbarBack")}</a>
        </div>
      </div>
    `;
    $("#btn-load-sample-inline")?.addEventListener("click", loadInlineSample);
    return;
  }

  const access = checkReportAccess(state.record);
  if (!access.unlocked) {
    root.innerHTML = `<div class="empty-report-card"><p>Report locked.</p></div>`;
    return;
  }

  const clientName = state.record.chart?.profile?.name || CONFIG.APP_NAME_EN;
  document.title = `${clientName} — ${CONFIG.APP_NAME_SI} (${CONFIG.APP_NAME_EN}) PDF`;
  root.innerHTML = buildFullReportHTML(state.record, {
    lang: state.lang,
    theme: state.theme
  });
}

async function loadInlineSample() {
  const btn = $("#btn-load-sample-inline");
  if (btn) {
    btn.disabled = true;
    btn.textContent = t(state.lang, "calculatingBtn");
  }
  try {
    const chart = await computeModeAChart({
      name: state.lang === "si" ? "කවිඳු සඳරුවන් පෙරේරා" : "Kavindu Sandaruwan Perera",
      gender: "male",
      dob: "1992-09-18",
      tob: "08:42",
      unknownTime: false,
      placeNameSi: "කොළඹ",
      placeNameEn: "Colombo",
      lat: 6.9271,
      lon: 79.8612,
      useManualOffset: false,
      nodeMode: "mean"
    });
    const analysis = analyzeChart(chart);
    state.record = saveReportRecord(chart, analysis);
    renderReport();
  } catch (err) {
    alert(err.message || "Could not load sample chart");
  }
}

function bindToolbar() {
  $("#btn-print-pdf")?.addEventListener("click", () => {
    window.print();
  });

  $("#btn-theme-toggle")?.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "print" : "dark";
    setSavedPrintTheme(state.theme);
    renderReport();
  });

  $("#btn-lang-toggle")?.addEventListener("click", () => {
    state.lang = state.lang === "si" ? "en" : "si";
    setSavedLanguage(state.lang);
    renderReport();
  });

  $("#btn-export-json")?.addEventListener("click", () => {
    if (state.record) exportReportJSON(state.record);
  });

  $("#btn-back-dash")?.addEventListener("click", () => {
    window.location.href = "./index.html";
  });

  const modal = $("#pdf-help-modal");
  $("#btn-pdf-help")?.addEventListener("click", () => {
    if (modal) modal.hidden = false;
  });
  $("#close-help-modal")?.addEventListener("click", () => {
    if (modal) modal.hidden = true;
  });
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) modal.hidden = true;
  });
}

function init() {
  state.record = getActiveReport();
  bindToolbar();
  renderReport();
}

init();
