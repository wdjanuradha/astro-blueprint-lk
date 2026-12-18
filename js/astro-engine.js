/**
 * Authentic Sri Lankan / Vedic Astronomical Engine Wrapper
 * Loads pj-engine@v0.1.0 (Lahiri ayanamsa, whole-sign houses, D9, Vimshottari, Sade Sati)
 * plus historical Sri Lanka (Asia/Colombo) timezone resolution.
 * Never fabricates fake planetary positions on CDN failure.
 */
import { CONFIG } from "../config.js";
import { PLANET_ORDER, karanaFromSlot, TITHIS, YOGAS_27, WEEKDAYS } from "./i18n-si-en.js";

let _pjModulePromise = null;

/**
 * Dynamically load pj-engine@v0.1.0 from jsDelivr CDN with graceful error surfacing.
 */
export async function loadAstroEngine() {
  if (!_pjModulePromise) {
    _pjModulePromise = import(CONFIG.PJ_ENGINE_CDN).catch((err) => {
      _pjModulePromise = null;
      const error = new Error(
        "තාරකා විද්‍යා ගණන එන්ජිම (pj-engine CDN) පූරණය කළ නොහැකි විය. අන්තර්ජාල සම්බන්ධතාවය පරීක්ෂා කර නැවත උත්සාහ කරන්න. / Could not load pj-engine astronomical module from CDN. Please verify your internet connection."
      );
      error.cause = err;
      error.isCdnError = true;
      throw error;
    });
  }
  return _pjModulePromise;
}

/**
 * Compute Navamsa (D9) sign index (0..11) from sidereal longitude (0..360)
 * Defensive fallback in case lagna.d9 is omitted.
 */
export function computeNavamsaSign(lon) {
  const norm = ((Number(lon) % 360) + 360) % 360;
  const sign = Math.floor(norm / 30);
  const degInSign = norm % 30;
  const navPart = Math.min(8, Math.floor(degInSign / (30 / 9)));
  const starts = [0, 9, 6, 3]; // Fire->Aries, Earth->Capricorn, Air->Libra, Water->Cancer
  return (starts[sign % 4] + navPart) % 12;
}

/**
 * Format numeric UTC offset minutes as UTC+05:30 / UTC-04:00
 */
export function formatUtcOffset(offsetMinutes) {
  const mins = Math.round(Number(offsetMinutes));
  if (!Number.isFinite(mins)) return "UTC+05:30";
  const sign = mins >= 0 ? "+" : "-";
  const abs = Math.abs(mins);
  const hh = String(Math.floor(abs / 60)).padStart(2, "0");
  const mm = String(abs % 60).padStart(2, "0");
  return `UTC${sign}${hh}:${mm}`;
}

/**
 * Format degree within sign as 14° 26'
 */
export function formatDeg(degInSign) {
  const d = Number(degInSign);
  if (!Number.isFinite(d)) return "—";
  const whole = Math.floor(d);
  const mins = Math.round((d - whole) * 60);
  if (mins === 60) return `${whole + 1}° 00'`;
  return `${whole}° ${String(mins).padStart(2, "0")}'`;
}

/**
 * Format ISO string or Unix ms cleanly as YYYY MMM DD
 */
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_SI = ["ජන", "පෙබ", "මාර්", "අප්‍රේ", "මැයි", "ජූනි", "ජූලි", "අගෝ", "සැප්", "ඔක්", "නොවැ", "දෙසැ"];

export function formatDateYMD(value, lang = "en") {
  if (value === null || value === undefined) return "—";
  const dt = new Date(value);
  if (!Number.isFinite(dt.getTime())) return "—";
  const y = dt.getUTCFullYear();
  const m = dt.getUTCMonth();
  const d = String(dt.getUTCDate()).padStart(2, "0");
  const mName = lang === "si" ? MONTHS_SI[m] : MONTHS_EN[m];
  return `${y} ${mName} ${d}`;
}

export function formatTimeLocal(isoStr, offsetMinutes = 330) {
  if (!isoStr) return "—";
  const dt = new Date(isoStr);
  if (!Number.isFinite(dt.getTime())) return "—";
  const shifted = new Date(dt.getTime() + offsetMinutes * 60000);
  const hh = String(shifted.getUTCHours()).padStart(2, "0");
  const mm = String(shifted.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

/**
 * Resolve Asia/Colombo historical timezone offset using Intl.DateTimeFormat,
 * plus Sri Lanka historical shift detection badges.
 */
export function resolveSriLankaTimezone(year, month, day, hour = 12, minute = 0, manualOffsetMinutes = null) {
  const y = Number(year);
  const m = Number(month);
  const d = Number(day);
  const h = Number(hour);
  const min = Number(minute);

  // Explicit numeric offsetMinutes takes precedence over tz
  if (manualOffsetMinutes !== null && manualOffsetMinutes !== "" && Number.isFinite(Number(manualOffsetMinutes))) {
    const off = Math.round(Number(manualOffsetMinutes));
    return {
      offsetMinutes: off,
      offsetLabel: formatUtcOffset(off),
      tz: null,
      isManualOverride: true,
      isHistoricalShift: false,
      badgeSi: `අතින් යොදාගත් වේලා කලාපය (${formatUtcOffset(off)})`,
      badgeEn: `Manual UTC offset applied (${formatUtcOffset(off)})`
    };
  }

  // Probe Intl.DateTimeFormat for Asia/Colombo around this civil date
  let resolvedOffset = 330;
  try {
    const approxUtc = new Date(Date.UTC(y, m - 1, d, h, min) - 330 * 60000);
    const fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Colombo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
    const parts = Object.fromEntries(
      fmt.formatToParts(approxUtc).map((p) => [p.type, p.value])
    );
    const pHour = parts.hour === "24" ? 0 : Number(parts.hour);
    const localAsUtc = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      pHour,
      Number(parts.minute)
    );
    resolvedOffset = Math.round((localAsUtc - approxUtc.getTime()) / 60000);
  } catch {
    resolvedOffset = 330;
  }

  // Check well-documented Sri Lanka historical standard time windows
  const dateNum = y * 10000 + m * 100 + d;
  let isHistoricalShift = false;
  let badgeSi = "";
  let badgeEn = "";

  if (dateNum >= 19960525 && dateNum <= 19961025) {
    isHistoricalShift = true;
    if (resolvedOffset === 330) resolvedOffset = 390; // Guard if old runtime lacks tz rule
    badgeSi = `ඓතිහාසික වේලා සටහන: 1996 මැයි 25 – ඔක් 26 අතර ශ්‍රී ලංකාවේ සම්මත වේලාව ${formatUtcOffset(resolvedOffset)} ලෙස ක්‍රියාත්මක විය.`;
    badgeEn = `Historical SL Offset: Between May 25, 1996 and Oct 26, 1996, Sri Lanka observed ${formatUtcOffset(resolvedOffset)}.`;
  } else if (dateNum >= 19961026 && dateNum <= 20060414) {
    isHistoricalShift = true;
    if (resolvedOffset === 330) resolvedOffset = 360;
    badgeSi = `ඓතිහාසික වේලා සටහන: 1996 ඔක් 26 – 2006 අප්‍රේල් 15 අතර ශ්‍රී ලංකාවේ සම්මත වේලාව ${formatUtcOffset(resolvedOffset)} ලෙස ක්‍රියාත්මක විය.`;
    badgeEn = `Historical SL Offset: Between Oct 26, 1996 and Apr 15, 2006, Sri Lanka observed ${formatUtcOffset(resolvedOffset)}.`;
  } else if (dateNum >= 19420105 && dateNum <= 19451015) {
    isHistoricalShift = true;
    badgeSi = `ඓතිහාසික යුද සමයේ වේලා වෙනස (1942–1945): ${formatUtcOffset(resolvedOffset)} ස්වයංක්‍රීයව යොදාගන්නා ලදී.`;
    badgeEn = `Historical Wartime Shift (1942–1945): Automatically applied ${formatUtcOffset(resolvedOffset)}.`;
  } else if (resolvedOffset !== 330) {
    isHistoricalShift = true;
    badgeSi = `ඓතිහාසික වේලා කලාපය ස්වයංක්‍රීයව හඳුනාගන්නා ලදී (${formatUtcOffset(resolvedOffset)}).`;
    badgeEn = `Historical timezone offset automatically applied (${formatUtcOffset(resolvedOffset)}).`;
  }

  return {
    offsetMinutes: resolvedOffset,
    offsetLabel: formatUtcOffset(resolvedOffset),
    tz: "Asia/Colombo",
    isManualOverride: false,
    isHistoricalShift,
    badgeSi,
    badgeEn
  };
}

/**
 * Compute real planetary transits at 8 quarter midpoints over the next 24 months.
 */
function computeTwoYearTransits(pj, nowDate) {
  const quarters = [];
  const baseYear = nowDate.getUTCFullYear();
  const baseMonth = nowDate.getUTCMonth(); // 0..11

  for (let q = 0; q < 8; q++) {
    const startDt = new Date(Date.UTC(baseYear, baseMonth + q * 3, 1));
    const endDt = new Date(Date.UTC(baseYear, baseMonth + (q + 1) * 3, 0));
    const midDt = new Date(Date.UTC(baseYear, baseMonth + q * 3 + 1, 15));

    const kInput = {
      year: midDt.getUTCFullYear(),
      month: midDt.getUTCMonth() + 1,
      day: midDt.getUTCDate(),
      hour: 12,
      minute: 0,
      lat: 6.9271,
      lon: 79.8612,
      offsetMinutes: 330,
      nodeMode: "mean"
    };
    const tChart = pj.kundli(kInput, midDt.toISOString());
    quarters.push({
      index: q + 1,
      startIso: startDt.toISOString(),
      endIso: endDt.toISOString(),
      midIso: midDt.toISOString(),
      labelEn: `${MONTHS_EN[startDt.getUTCMonth()]} ${startDt.getUTCFullYear()} – ${MONTHS_EN[endDt.getUTCMonth()]} ${endDt.getUTCFullYear()}`,
      labelSi: `${startDt.getUTCFullYear()} ${MONTHS_SI[startDt.getUTCMonth()]} – ${endDt.getUTCFullYear()} ${MONTHS_SI[endDt.getUTCMonth()]}`,
      transits: {
        Saturn: tChart.bodies.Saturn.sign,
        Jupiter: tChart.bodies.Jupiter.sign,
        Rahu: tChart.bodies.Rahu.sign,
        Ketu: tChart.bodies.Ketu.sign,
        Mars: tChart.bodies.Mars.sign,
        Sun: tChart.bodies.Sun.sign
      }
    });
  }
  return quarters;
}

/**
 * Mode A: Full astronomical chart computation via pj-engine@v0.1.0
 */
export async function computeModeAChart(formInput) {
  const pj = await loadAstroEngine();
  const nowDate = new Date();
  const nowIso = nowDate.toISOString();

  const [year, month, day] = String(formInput.dob).split("-").map(Number);
  const timeUnknown = Boolean(formInput.unknownTime);
  const [hour, minute] = timeUnknown
    ? [12, 0]
    : String(formInput.tob || "12:00").split(":").map(Number);

  const tzInfo = resolveSriLankaTimezone(
    year,
    month,
    day,
    hour,
    minute,
    formInput.useManualOffset ? formInput.manualOffsetMinutes : null
  );

  const lat = Number(formInput.lat);
  const lon = Number(formInput.lon);
  const nodeMode = formInput.nodeMode === "true" ? "true" : "mean";

  const birthInput = {
    year,
    month,
    day,
    hour,
    minute,
    lat,
    lon,
    nodeMode
  };

  if (tzInfo.isManualOverride) {
    birthInput.offsetMinutes = tzInfo.offsetMinutes;
  } else {
    birthInput.tz = "Asia/Colombo";
    // Also guard historical shifts if browser Intl lacked rule
    if (tzInfo.isHistoricalShift) {
      birthInput.offsetMinutes = tzInfo.offsetMinutes;
    }
  }

  const rawKundli = pj.kundli(birthInput, nowIso);
  const actualOffset = Number.isFinite(rawKundli.offsetMinutes)
    ? rawKundli.offsetMinutes
    : tzInfo.offsetMinutes;

  const lagnaD9 = Number.isFinite(rawKundli.lagna.d9)
    ? rawKundli.lagna.d9
    : computeNavamsaSign(rawKundli.lagna.lon);

  const normalizedBodies = {};
  for (const pKey of PLANET_ORDER) {
    const b = rawKundli.bodies[pKey];
    normalizedBodies[pKey] = {
      key: pKey,
      lon: Number(b.lon),
      sign: Number(b.sign),
      degInSign: Number(b.degInSign),
      nak: Number(b.nak),
      pada: Number(b.pada),
      d9: Number.isFinite(b.d9) ? Number(b.d9) : computeNavamsaSign(b.lon),
      retro: Boolean(b.retro),
      speed: Number.isFinite(b.speed) ? Number(b.speed) : 0,
      house: Number(b.house)
    };
  }

  // Daily Sunrise Panchang + Birth-instant Panchang
  const dateStr = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  let dailyPanchang = null;
  let birthPanchang = null;
  try {
    dailyPanchang = pj.panchang(dateStr, {
      lat,
      lon,
      tz: "Asia/Colombo",
      name: formInput.placeNameEn || "Colombo"
    });
  } catch {
    dailyPanchang = null;
  }

  try {
    birthPanchang = pj.panchangAt(rawKundli.utc);
  } catch {
    birthPanchang = null;
  }

  // Explicit Vimshottari Dasha evaluated at current instant
  const dasha = pj.vimshottariDasha(normalizedBodies.Moon.lon, rawKundli.utc, nowIso);

  // Sade Sati (1950 - 2100 safe window)
  let sadeSatiData = null;
  let sadeSatiRangeNote = null;
  if (year < 1950 || year > 2100) {
    sadeSatiRangeNote = {
      si: "සෙනසුරු ඒරාෂ්ඨක ස්වයංක්‍රීය ස්කෑන් පරාසය 1950–2100 අතර වන බැවින් වත්මන් ගෝචර තත්ත්වය පමණක් ගණනය කර ඇත.",
      en: "Automatic Sade Sati historical scan spans 1950–2100; displaying current transit alignment."
    };
  }
  try {
    sadeSatiData = pj.sadeSati(normalizedBodies.Moon.sign, nowIso);
  } catch {
    sadeSatiData = null;
  }

  // Compute real 8-quarter transits for next 24 months
  const transitQuarters = computeTwoYearTransits(pj, nowDate);

  // Normalized Panchang summary (zero undefined!)
  const birthWeekdayIdx = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const tithiIdx = birthPanchang?.tithi ?? dailyPanchang?.tithi?.index ?? 0;
  const yogaIdx = birthPanchang?.yoga ?? dailyPanchang?.yoga?.index ?? 0;
  const karanaSlot = birthPanchang?.karana ?? null;
  const karanaInfo =
    karanaSlot !== null
      ? karanaFromSlot(karanaSlot)
      : dailyPanchang?.karana?.index !== undefined
      ? karanaFromSlot(dailyPanchang.karana.index)
      : { si: "—", en: "—" };

  return {
    mode: "A",
    generatedAt: nowIso,
    profile: {
      name: (formInput.name || "").trim(),
      gender: formInput.gender || "male",
      dob: dateStr,
      tob: timeUnknown ? "12:00" : `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
      timeUnknown,
      placeNameSi: formInput.placeNameSi || formInput.placeNameEn || "කොළඹ",
      placeNameEn: formInput.placeNameEn || "Colombo",
      lat,
      lon,
      nodeMode,
      tzInfo: {
        ...tzInfo,
        offsetMinutes: actualOffset,
        offsetLabel: formatUtcOffset(actualOffset)
      }
    },
    utc: rawKundli.utc,
    ayanamsa: Number(rawKundli.ayanamsa),
    lagna: {
      lon: Number(rawKundli.lagna.lon),
      sign: Number(rawKundli.lagna.sign),
      degInSign: Number(rawKundli.lagna.degInSign),
      nak: Number(rawKundli.lagna.nak),
      pada: Number(rawKundli.lagna.pada),
      d9: lagnaD9
    },
    bodies: normalizedBodies,
    rashi: normalizedBodies.Moon.sign,
    nakshatra: normalizedBodies.Moon.nak,
    pada: normalizedBodies.Moon.pada,
    panchang: {
      weekday: WEEKDAYS[dailyPanchang?.weekday ?? birthWeekdayIdx] || WEEKDAYS[birthWeekdayIdx],
      sunrise: dailyPanchang?.sunrise ? formatTimeLocal(dailyPanchang.sunrise, actualOffset) : "—",
      sunset: dailyPanchang?.sunset ? formatTimeLocal(dailyPanchang.sunset, actualOffset) : "—",
      tithi: TITHIS[((tithiIdx % 30) + 30) % 30] || { si: "—", en: "—" },
      tithiIndex: tithiIdx,
      yoga: YOGAS_27[((yogaIdx % 27) + 27) % 27] || { si: "—", en: "—" },
      karana: karanaInfo,
      rahuKaal: dailyPanchang?.rahu
        ? `${formatTimeLocal(dailyPanchang.rahu.start, actualOffset)} – ${formatTimeLocal(dailyPanchang.rahu.end, actualOffset)}`
        : "—"
    },
    dasha,
    dashaUnavailable: false,
    sadeSati: sadeSatiData,
    sadeSatiRangeNote,
    transitQuarters,
    manglikRaw: rawKundli.manglik || null,
    photos: {
      lagnaPhotoKey: null,
      navamsaPhotoKey: null
    }
  };
}

/**
 * Mode B: Manual Kotu Chart + Optional Horoscope Photos
 * Optionally calculates Dasha & Transits via pj-engine if DOB is supplied or transits for today.
 */
export async function computeModeBChart(manualInput) {
  const nowDate = new Date();
  const nowIso = nowDate.toISOString();

  const lagnaSign = Number(manualInput.lagnaSign) || 0;
  const d9LagnaSign =
    manualInput.d9LagnaSign !== undefined && manualInput.d9LagnaSign !== ""
      ? Number(manualInput.d9LagnaSign)
      : lagnaSign;

  const bodies = {};
  for (const pKey of PLANET_ORDER) {
    const entry = manualInput.planets?.[pKey] || {};
    const sign = Number(entry.sign) || 0;
    const d9 = entry.d9 !== undefined && entry.d9 !== "" ? Number(entry.d9) : sign;
    const house = ((sign - lagnaSign + 12) % 12) + 1;
    // Approximate midpoint degree (15°) when entered manually via Kotu boxes
    const approxLon = sign * 30 + 15;
    bodies[pKey] = {
      key: pKey,
      lon: approxLon,
      sign,
      degInSign: 15,
      nak: Math.floor(approxLon / (360 / 27)) % 27,
      pada: 2,
      d9,
      retro: Boolean(entry.retro),
      speed: entry.retro ? -0.1 : 0.5,
      house,
      isManualApprox: true
    };
  }

  let dasha = null;
  let dashaUnavailable = true;
  let sadeSatiData = null;
  let transitQuarters = [];
  let panchangSummary = {
    weekday: { si: "—", en: "—" },
    sunrise: "—",
    sunset: "—",
    tithi: { si: "අතින් ඇතුළත් කළ සටහන", en: "Manual Chart Entry" },
    tithiIndex: 0,
    yoga: { si: "—", en: "—" },
    karana: { si: "—", en: "—" },
    rahuKaal: "—"
  };

  // Attempt to load pj-engine for real future 2-year transits, Sade Sati, and optional DOB dasha
  try {
    const pj = await loadAstroEngine();
    transitQuarters = computeTwoYearTransits(pj, nowDate);
    sadeSatiData = pj.sadeSati(bodies.Moon.sign, nowIso);

    if (manualInput.dob) {
      const [year, month, day] = String(manualInput.dob).split("-").map(Number);
      const [hour, minute] = String(manualInput.tob || "12:00").split(":").map(Number);
      const tzInfo = resolveSriLankaTimezone(year, month, day, hour, minute, null);
      const dobChart = pj.kundli(
        {
          year,
          month,
          day,
          hour,
          minute,
          lat: 6.9271,
          lon: 79.8612,
          offsetMinutes: tzInfo.offsetMinutes,
          nodeMode: "mean"
        },
        nowIso
      );
      // Refine Moon nakshatra & dasha using DOB astronomical Moon
      bodies.Moon.lon = dobChart.bodies.Moon.lon;
      bodies.Moon.degInSign = dobChart.bodies.Moon.degInSign;
      bodies.Moon.nak = dobChart.bodies.Moon.nak;
      bodies.Moon.pada = dobChart.bodies.Moon.pada;
      dasha = pj.vimshottariDasha(dobChart.bodies.Moon.lon, dobChart.utc, nowIso);
      dashaUnavailable = false;
      const wIdx = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
      panchangSummary.weekday = WEEKDAYS[wIdx] || panchangSummary.weekday;
    }
  } catch {
    // Graceful fallback if offline in manual mode
    transitQuarters = [];
  }

  return {
    mode: "B",
    generatedAt: nowIso,
    profile: {
      name: (manualInput.name || "").trim(),
      gender: manualInput.gender || "male",
      dob: manualInput.dob || "",
      tob: manualInput.tob || "",
      timeUnknown: !manualInput.tob,
      placeNameSi: manualInput.placeNameSi || "අතින් ඇතුළත් කළ කේන්දරය",
      placeNameEn: manualInput.placeNameEn || "Manual Horoscope Entry",
      lat: 6.9271,
      lon: 79.8612,
      nodeMode: "mean",
      tzInfo: {
        offsetMinutes: 330,
        offsetLabel: "UTC+05:30",
        tz: "Asia/Colombo",
        isManualOverride: false,
        isHistoricalShift: false,
        badgeSi: "",
        badgeEn: ""
      }
    },
    utc: nowIso,
    ayanamsa: 24.0,
    lagna: {
      lon: lagnaSign * 30 + 15,
      sign: lagnaSign,
      degInSign: 15,
      nak: Math.floor((lagnaSign * 30 + 15) / (360 / 27)) % 27,
      pada: 2,
      d9: d9LagnaSign
    },
    bodies,
    rashi: bodies.Moon.sign,
    nakshatra: bodies.Moon.nak,
    pada: bodies.Moon.pada,
    panchang: panchangSummary,
    dasha,
    dashaUnavailable,
    sadeSati: sadeSatiData,
    sadeSatiRangeNote: null,
    transitQuarters,
    manglikRaw: null,
    photos: {
      lagnaPhotoKey: manualInput.lagnaPhotoKey || null,
      navamsaPhotoKey: manualInput.navamsaPhotoKey || null
    }
  };
}
