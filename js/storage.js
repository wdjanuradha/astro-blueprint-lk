/**
 * Client-Side Storage, Photo Compression & JSON Backup Helpers
 * Strictly browser-local (localStorage + sessionStorage) — zero server uploads.
 */
import { CONFIG } from "../config.js";

const K_REPORTS = `${CONFIG.STORAGE_PREFIX}reports`;
const K_ACTIVE_ID = `${CONFIG.STORAGE_PREFIX}active_id`;
const K_ACTIVE_PAYLOAD = `${CONFIG.STORAGE_PREFIX}active_payload`;
const K_LANG = `${CONFIG.STORAGE_PREFIX}lang`;
const K_PRINT_THEME = `${CONFIG.STORAGE_PREFIX}print_theme`;

// In-memory fallback map if sessionStorage hits browser quota
const memoryPhotoCache = new Map();

export function getSavedLanguage() {
  try {
    const val = localStorage.getItem(K_LANG);
    return val === "en" || val === "si" ? val : CONFIG.DEFAULT_LANGUAGE;
  } catch {
    return CONFIG.DEFAULT_LANGUAGE;
  }
}

export function setSavedLanguage(lang) {
  try {
    localStorage.setItem(K_LANG, lang === "en" ? "en" : "si");
  } catch {
    // ignore storage errors
  }
}

export function getSavedPrintTheme() {
  try {
    const val = localStorage.getItem(K_PRINT_THEME);
    return val === "dark" ? "dark" : "print";
  } catch {
    return "print";
  }
}

export function setSavedPrintTheme(theme) {
  try {
    localStorage.setItem(K_PRINT_THEME, theme === "dark" ? "dark" : "print");
  } catch {
    // ignore
  }
}

export function generateReportId() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `DB-${y}${m}${d}-${rand}`;
}

export function listSavedReports() {
  try {
    const raw = localStorage.getItem(K_REPORTS);
    if (!raw) return [];
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function writeSavedReports(list) {
  const trimmed = list.slice(0, CONFIG.MAX_SAVED_REPORTS);
  try {
    localStorage.setItem(K_REPORTS, JSON.stringify(trimmed));
  } catch {
    // If quota exceeded, keep fewer recent reports
    try {
      localStorage.setItem(K_REPORTS, JSON.stringify(trimmed.slice(0, 5)));
    } catch {
      // ignore
    }
  }
}

export function saveReportRecord(chart, analysis) {
  const id = chart.reportId || generateReportId();
  const record = {
    id,
    savedAt: new Date().toISOString(),
    version: CONFIG.VERSION,
    chart: { ...chart, reportId: id },
    analysis
  };

  const existing = listSavedReports().filter((r) => r.id !== id);
  existing.unshift(record);
  writeSavedReports(existing);
  setActiveReport(record);
  return record;
}

export function setActiveReport(record) {
  if (!record) return;
  try {
    localStorage.setItem(K_ACTIVE_ID, record.id);
    sessionStorage.setItem(K_ACTIVE_PAYLOAD, JSON.stringify(record));
  } catch {
    // fallback: rely on localStorage list
  }
  try {
    localStorage.setItem(K_ACTIVE_PAYLOAD, JSON.stringify(record));
  } catch {
    // ignore if full
  }
}

export function getActiveReport() {
  // 1. Check URL query ?id=
  try {
    const params = new URLSearchParams(window.location.search);
    const urlId = params.get("id");
    if (urlId) {
      const found = listSavedReports().find((r) => r.id === urlId);
      if (found) return found;
    }
  } catch {
    // ignore
  }

  // 2. Check sessionStorage
  try {
    const sRaw = sessionStorage.getItem(K_ACTIVE_PAYLOAD);
    if (sRaw) return JSON.parse(sRaw);
  } catch {
    // ignore
  }

  // 3. Check localStorage active id or payload
  try {
    const activeId = localStorage.getItem(K_ACTIVE_ID);
    const all = listSavedReports();
    if (activeId) {
      const found = all.find((r) => r.id === activeId);
      if (found) return found;
    }
    const lRaw = localStorage.getItem(K_ACTIVE_PAYLOAD);
    if (lRaw) return JSON.parse(lRaw);
    if (all.length > 0) return all[0];
  } catch {
    // ignore
  }
  return null;
}

export function deleteSavedReport(id) {
  const next = listSavedReports().filter((r) => r.id !== id);
  writeSavedReports(next);
  return next;
}

/**
 * Store Mode B compressed photo strictly in browser memory / sessionStorage
 */
export function saveTempPhoto(key, dataUrl) {
  if (!key || !dataUrl) return false;
  memoryPhotoCache.set(key, dataUrl);
  try {
    sessionStorage.setItem(`${CONFIG.STORAGE_PREFIX}photo_${key}`, dataUrl);
    return true;
  } catch {
    // Gracefully handle QuotaExceededError — keep in memory cache
    return false;
  }
}

export function getTempPhoto(key) {
  if (!key) return null;
  if (memoryPhotoCache.has(key)) return memoryPhotoCache.get(key);
  try {
    return sessionStorage.getItem(`${CONFIG.STORAGE_PREFIX}photo_${key}`);
  } catch {
    return null;
  }
}

/**
 * Client-side resize & JPEG/WebP compression (max 1200px wide)
 */
export function compressImageFile(file, maxWidth = 1200, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("Invalid image file"));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Could not decode image"));
      img.onload = () => {
        let w = img.width;
        let h = img.height;
        if (w > maxWidth) {
          h = Math.round((h * maxWidth) / w);
          w = maxWidth;
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Export JSON backup using CONFIG.BACKUP_FILENAME_PREFIX
 */
export function exportReportJSON(record) {
  if (!record) return;
  const safeName = (record.chart?.profile?.name || "chart")
    .toLowerCase()
    .replace(/[^a-z0-9\u0D80-\u0DFF]+/gi, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32) || "chart";
  const datePart = new Date().toISOString().slice(0, 10);
  const filename = `${CONFIG.BACKUP_FILENAME_PREFIX}${safeName}-${datePart}.json`;
  const blob = new Blob([JSON.stringify(record, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Import JSON backup file
 */
export function importReportJSON(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read JSON file"));
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed?.chart?.bodies?.Moon || !parsed?.analysis?.dignities) {
          reject(new Error("Invalid Daiva Blueprint backup JSON"));
          return;
        }
        const saved = saveReportRecord(parsed.chart, parsed.analysis);
        resolve(saved);
      } catch (err) {
        reject(err);
      }
    };
    reader.readAsText(file);
  });
}
