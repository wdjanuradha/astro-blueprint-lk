/**
 * Vedic / Sri Lankan Astrology Derived Analysis Engine
 * Evaluates Dignities, Strengths, Atmakaraka, Real Yogas, Doshas, Active Dasha,
 * 8-Quarter Astronomical Transit Forecast, and Personalized Remedies.
 */
import { RASHIS, PLANETS, PLANET_ORDER, DIGNITIES } from "./i18n-si-en.js";
import { formatDateYMD } from "./astro-engine.js";

// Authentic Parashari sign rulerships, exaltation, debilitation, moolatrikona & natural friendships
const EXALT_SIGN = {
  Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6, Rahu: 1, Ketu: 7
};
const DEBIL_SIGN = {
  Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0, Rahu: 7, Ketu: 1
};
const OWN_SIGNS = {
  Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5],
  Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10], Rahu: [10], Ketu: [7]
};
const MOOLA_SIGN = {
  Sun: { sign: 4, min: 0, max: 20 },
  Moon: { sign: 1, min: 3, max: 30 },
  Mars: { sign: 0, min: 0, max: 12 },
  Mercury: { sign: 5, min: 15, max: 20 },
  Jupiter: { sign: 8, min: 0, max: 10 },
  Venus: { sign: 6, min: 0, max: 15 },
  Saturn: { sign: 10, min: 0, max: 20 }
};

const NATURAL_FRIENDS = {
  Sun: ["Moon", "Mars", "Jupiter"],
  Moon: ["Sun", "Mercury"],
  Mars: ["Sun", "Moon", "Jupiter"],
  Mercury: ["Sun", "Venus"],
  Jupiter: ["Sun", "Moon", "Mars"],
  Venus: ["Mercury", "Saturn"],
  Saturn: ["Mercury", "Venus"],
  Rahu: ["Venus", "Saturn", "Mercury"],
  Ketu: ["Mars", "Jupiter", "Venus"]
};

const NATURAL_ENEMIES = {
  Sun: ["Venus", "Saturn"],
  Moon: [],
  Mars: ["Mercury"],
  Mercury: ["Moon"],
  Jupiter: ["Mercury", "Venus"],
  Venus: ["Sun", "Moon"],
  Saturn: ["Sun", "Moon", "Mars"],
  Rahu: ["Sun", "Moon", "Mars"],
  Ketu: ["Sun", "Moon"]
};

const COMBUST_ORB = {
  Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15
};

const CLASSICAL_7 = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];

export function houseDist(fromSign, toSign) {
  return ((toSign - fromSign + 12) % 12) + 1;
}

export function signLord(signIdx) {
  return RASHIS[((signIdx % 12) + 12) % 12].lord;
}

export function houseLord(lagnaSign, houseNum) {
  return signLord((lagnaSign + houseNum - 1) % 12);
}

function angularDiff(lonA, lonB) {
  let d = Math.abs(lonA - lonB) % 360;
  if (d > 180) d = 360 - d;
  return d;
}

/**
 * Evaluate planetary dignity & numeric strength (0..100)
 */
export function evaluatePlanetaryDignities(chart) {
  const results = {};
  const sunLon = chart.bodies.Sun.lon;
  const lagnaSign = chart.lagna.sign;

  for (const pKey of PLANET_ORDER) {
    const body = chart.bodies[pKey];
    const sign = body.sign;
    const deg = body.degInSign;
    const ruler = signLord(sign);

    let dignity = "neutral";
    let baseScore = 55;

    if (EXALT_SIGN[pKey] === sign) {
      dignity = "exalted";
      baseScore = 92;
    } else if (DEBIL_SIGN[pKey] === sign) {
      dignity = "debilitated";
      baseScore = 24;
    } else if (
      MOOLA_SIGN[pKey] &&
      MOOLA_SIGN[pKey].sign === sign &&
      deg >= MOOLA_SIGN[pKey].min &&
      deg <= MOOLA_SIGN[pKey].max
    ) {
      dignity = "moolatrikona";
      baseScore = 85;
    } else if (OWN_SIGNS[pKey].includes(sign)) {
      dignity = "own";
      baseScore = 80;
    } else if (NATURAL_FRIENDS[pKey].includes(ruler)) {
      dignity = "friendly";
      baseScore = 68;
    } else if (NATURAL_ENEMIES[pKey].includes(ruler)) {
      dignity = "enemy";
      baseScore = 40;
    }

    // D9 Navamsha dignity & Vargottama check
    const isVargottama = body.d9 === body.sign;
    let d9Bonus = 0;
    if (isVargottama) d9Bonus += 8;
    if (EXALT_SIGN[pKey] === body.d9 || OWN_SIGNS[pKey].includes(body.d9)) d9Bonus += 5;
    if (DEBIL_SIGN[pKey] === body.d9) d9Bonus -= 6;

    // House strength adjustment
    const h = body.house;
    let houseBonus = 0;
    if ([1, 4, 7, 10, 5, 9].includes(h)) houseBonus += 5;
    else if ([11, 2].includes(h)) houseBonus += 3;
    else if ([6, 8, 12].includes(h)) houseBonus -= 6;

    // Combustion check (Mode A accurate longitudes)
    let isCombust = false;
    if (!body.isManualApprox && COMBUST_ORB[pKey]) {
      const diff = angularDiff(body.lon, sunLon);
      if (diff <= COMBUST_ORB[pKey]) {
        isCombust = true;
        houseBonus -= 7;
      }
    }

    // Retrograde intensity note (for non-nodes)
    const isRetroActive = body.retro && pKey !== "Rahu" && pKey !== "Ketu";
    if (isRetroActive && dignity === "debilitated") {
      houseBonus += 6; // Traditional cheshta bala resilience
    }

    const score = Math.max(12, Math.min(98, Math.round(baseScore + d9Bonus + houseBonus)));
    const ruledHouses = [];
    for (let hn = 1; hn <= 12; hn++) {
      if (houseLord(lagnaSign, hn) === pKey) ruledHouses.push(hn);
    }

    results[pKey] = {
      key: pKey,
      dignity,
      dignitySi: DIGNITIES[dignity].si,
      dignityEn: DIGNITIES[dignity].en,
      score,
      isVargottama,
      isCombust,
      isRetroActive,
      ruledHouses,
      house: h,
      sign,
      d9: body.d9
    };
  }
  return results;
}

/**
 * Jaimini Atmakaraka & Amatyakaraka (highest degrees in sign among 7 classical grahas)
 */
export function evaluateKarakas(chart) {
  const ranked = CLASSICAL_7.map((k) => ({
    key: k,
    degInSign: chart.bodies[k].degInSign,
    sign: chart.bodies[k].sign,
    house: chart.bodies[k].house,
    d9: chart.bodies[k].d9
  })).sort((a, b) => b.degInSign - a.degInSign);

  return {
    atmakaraka: ranked[0],
    amatyakaraka: ranked[1],
    rahuHouse: chart.bodies.Rahu.house,
    ketuHouse: chart.bodies.Ketu.house,
    isApprox: Boolean(chart.bodies.Sun.isManualApprox)
  };
}

/**
 * Helper: Check whether two planets are related (conjunct, mutual 7th aspect, or sign exchange)
 */
function planetsRelated(bodies, p1, p2) {
  if (p1 === p2) return { linked: true, type: "same_lord" };
  const s1 = bodies[p1].sign;
  const s2 = bodies[p2].sign;
  if (s1 === s2) return { linked: true, type: "conjunction" };
  if (houseDist(s1, s2) === 7) return { linked: true, type: "mutual_aspect" };
  if (signLord(s1) === p2 && signLord(s2) === p1) return { linked: true, type: "parivartana" };
  return { linked: false, type: null };
}

/**
 * Real Classical Yoga Detector
 */
export function detectYogas(chart, dignities) {
  const yogas = [];
  const B = chart.bodies;
  const lagna = chart.lagna.sign;
  const moonSign = B.Moon.sign;

  // 1. Gaja Kesari Yoga (Jupiter in Kendra 1,4,7,10 from Moon)
  const jupFromMoon = houseDist(moonSign, B.Jupiter.sign);
  if ([1, 4, 7, 10].includes(jupFromMoon)) {
    const strong = dignities.Jupiter.score >= 55 && dignities.Moon.score >= 50;
    yogas.push({
      id: "gaja_kesari",
      category: "raja",
      strength: strong ? "strong" : "moderate",
      planets: ["Jupiter", "Moon"],
      houses: [B.Jupiter.house, B.Moon.house],
      nameSi: "ගජ කේශරී යෝගය",
      nameEn: "Gaja Kesari Yoga",
      ruleSi: `ගුරු ග්‍රහයා චන්ද්‍රයාගෙන් ${jupFromMoon} වැනි කේන්ද්‍ර ස්ථානයේ පිහිටීමෙන් මෙම යෝගය උදා වී ඇත.`,
      ruleEn: `Formed because Jupiter sits in the ${jupFromMoon}th Kendra (angle) from the natal Moon.`,
      impactSi: "උසස් ප්‍රඥාව, සමාජ ගෞරවය, දිගුකාලීන කීර්තිය, උගත්කම සහ දුෂ්කර අවස්ථාවලදී පවා ආරක්ෂාව සලසන බලවත් යෝගයකි. ගුරු හා චන්ද්‍ර දශා කාලවලදී විශේෂ ප්‍රතිඵල ගෙන දෙයි.",
      impactEn: "Bestows enduring wisdom, social respect, sound judgment, and protection during adversity. Activates most strongly during Jupiter and Moon Dasha periods."
    });
  }

  // 2. Budhaditya Yoga (Sun + Mercury in same sign)
  if (B.Sun.sign === B.Mercury.sign) {
    const combustNote = dignities.Mercury.isCombust;
    yogas.push({
      id: "budhaditya",
      category: "intellect",
      strength: combustNote ? "moderate" : "strong",
      planets: ["Sun", "Mercury"],
      houses: [B.Sun.house],
      nameSi: "බුධාදිත්‍ය යෝගය",
      nameEn: "Budhaditya Yoga",
      ruleSi: `රවි සහ බුධ ${B.Sun.house} වැනි භාවයේ (${RASHIS[B.Sun.sign].si} රාශියේ) එක්ව සිටීමෙන් මෙම බුද්ධි යෝගය සැකසී ඇත.${combustNote ? " (බුධ අස්ත සමීප බැවින් මධ්‍යම බලයෙන් ක්‍රියාත්මක වේ.)" : ""}`,
      ruleEn: `Sun and Mercury conjoin in the ${B.Sun.house}th house (${RASHIS[B.Sun.sign].en}).${combustNote ? " (Mercury is close to the Sun, yielding moderate refined expression.)" : ""}`,
      impactSi: "තියුණු බුද්ධිය, කථිකත්වය, විශ්ලේෂණාත්මක චින්තනය, පරිපාලන හැකියාව සහ දැනුම මගින් දියුණුව ලැබීමේ වාසනාව උදා කරයි.",
      impactEn: "Confers sharp intellect, eloquence, analytical mastery, and advancement through strategy, learning, and administration."
    });
  }

  // 3. Pancha Mahapurusha Yogas
  const mahapurushaDefs = [
    { key: "Mars", id: "ruchaka", signs: [0, 7, 9], nameSi: "රුචක පංචමහා පුරුෂ යෝගය", nameEn: "Ruchaka Mahapurusha Yoga", impactSi: "අසාමාන්‍ය ධෛර්යය, නායකත්ව ශක්තිය, ඉඩකඩම්/දේපළ ලාභ සහ අභියෝග ජයගැනීමේ හැකියාව ලබා දෙයි.", impactEn: "Grants bold leadership, physical vitality, property gains, and command in competitive fields." },
    { key: "Mercury", id: "bhadra", signs: [2, 5], nameSi: "භද්‍ර පංචමහා පුරුෂ යෝගය", nameEn: "Bhadra Mahapurusha Yoga", impactSi: "ඉහළ ව්‍යාපාරික ඥානය, ප්‍රබල සන්නිවේදන කුසලතා, උගත්කම සහ ධනවත් වීමේ හැකියාව ලබා දෙයි.", impactEn: "Bestows superior business acumen, eloquence, scholarship, and versatility." },
    { key: "Jupiter", id: "hamsa", signs: [3, 8, 11], nameSi: "හංස පංචමහා පුරුෂ යෝගය", nameEn: "Hamsa Mahapurusha Yoga", impactSi: "ධාර්මික බව, ඉහළ සමාජ ගෞරවය, ගුරු-උපදේශක හැකියාව සහ සෞභාග්‍යමත් ජීවිතයක් උරුම කර දෙයි.", impactEn: "Brings grace, ethical authority, spiritual wisdom, mentorship status, and enduring prosperity." },
    { key: "Venus", id: "malavya", signs: [1, 6, 11], nameSi: "මාලව්‍ය පංචමහා පුරුෂ යෝගය", nameEn: "Malavya Mahapurusha Yoga", impactSi: "කලාත්මක රසඥතාව, සුවපහසු ජීවිතය, වාහන-නිවාස සැපත, ආකර්ෂණීය පෞරුෂය සහ යහපත් විවාහ වාසනාව ගෙන දෙයි.", impactEn: "Confers elegance, material comforts, artistic magnetism, vehicles, and affectionate partnerships." },
    { key: "Saturn", id: "sasa", signs: [6, 9, 10], nameSi: "ශශ පංචමහා පුරුෂ යෝගය", nameEn: "Sasa Mahapurusha Yoga", impactSi: "දැඩි විනය, සංවිධාන ශක්තිය, ජනතා නායකත්වය සහ වයසින් මුහුකුරා යත්ම ස්ථිර බලයක් හා ධනයක් ගොඩනගයි.", impactEn: "Creates disciplined authority, organizational mastery, public influence, and lasting wealth built over time." }
  ];

  for (const mp of mahapurushaDefs) {
    const b = B[mp.key];
    if ([1, 4, 7, 10].includes(b.house) && mp.signs.includes(b.sign)) {
      yogas.push({
        id: mp.id,
        category: "mahapurusha",
        strength: "strong",
        planets: [mp.key],
        houses: [b.house],
        nameSi: mp.nameSi,
        nameEn: mp.nameEn,
        ruleSi: `${PLANETS[mp.key].si} ග්‍රහයා ලග්නයෙන් ${b.house} වැනි කේන්ද්‍රයේ ${RASHIS[b.sign].si} රාශියේ බලවත්ව (${dignities[mp.key].dignitySi}) පිහිටීමෙන් මෙම උසස් යෝගය යෙදේ.`,
        ruleEn: `${mp.key} sits in the ${b.house}th Kendra from Lagna in ${RASHIS[b.sign].en} (${dignities[mp.key].dignityEn}).`,
        impactSi: mp.impactSi,
        impactEn: mp.impactEn
      });
    }
  }

  // 4. Dharma-Karmadhipati Raja Yoga (9th lord & 10th lord)
  const lord9 = houseLord(lagna, 9);
  const lord10 = houseLord(lagna, 10);
  const dkRel = planetsRelated(B, lord9, lord10);
  if (dkRel.linked) {
    yogas.push({
      id: "dharma_karmadhipati",
      category: "raja",
      strength: "strong",
      planets: lord9 === lord10 ? [lord9] : [lord9, lord10],
      houses: [B[lord9].house, B[lord10].house],
      nameSi: "ධර්ම-කර්මාධිපති රාජ යෝගය",
      nameEn: "Dharma-Karmadhipati Raja Yoga",
      ruleSi: lord9 === lord10
        ? `9 සහ 10 අධිපති (${PLANETS[lord9].si}) එකම යෝගකාරක ග්‍රහයා වී ${B[lord9].house} වැනි භාවයේ පිහිටීමෙන් යෙදේ.`
        : `9 අධිපති (${PLANETS[lord9].si}) සහ 10 අධිපති (${PLANETS[lord10].si}) අතර සෘජු සම්බන්ධයෙන් (${dkRel.type === "conjunction" ? "යෝග වීමෙන්" : dkRel.type === "parivartana" ? "පරිවර්තනයෙන්" : "සප්තම දෘෂ්ටියෙන්"}) යෙදේ.`,
      ruleEn: lord9 === lord10
        ? `${lord9} serves as Yogakaraka ruling both 9th & 10th houses from house ${B[lord9].house}.`
        : `9th lord (${lord9}) and 10th lord (${lord10}) connect via ${dkRel.type.replace("_", " ")}.`,
      impactSi: "වෘත්තීය ඉහළ නැඟීම, නායකත්ව තනතුරු, රාජ්‍ය හෝ ආයතනික ගෞරවය සහ පින හා කැපවීම එක්වී ජීවිතයේ විශාල ජයග්‍රහණ ලබා දෙන රාජ යෝගයකි.",
      impactEn: "A premier Raja Yoga uniting fortune (9th) and career action (10th), elevating status, authority, and meaningful professional success."
    });
  }

  // 5. Dhana Yogas (1, 2, 5, 9, 11 lords connecting)
  const wealthHouses = [1, 2, 5, 9, 11];
  const wealthPairsFound = [];
  for (let i = 0; i < wealthHouses.length; i++) {
    for (let j = i + 1; j < wealthHouses.length; j++) {
      const hA = wealthHouses[i];
      const hB = wealthHouses[j];
      const lA = houseLord(lagna, hA);
      const lB = houseLord(lagna, hB);
      if (lA !== lB) {
        const rel = planetsRelated(B, lA, lB);
        if (rel.linked && (rel.type === "conjunction" || rel.type === "parivartana")) {
          wealthPairsFound.push({ hA, hB, lA, lB, type: rel.type });
        }
      }
    }
  }
  if (wealthPairsFound.length > 0) {
    const top = wealthPairsFound[0];
    const involved = [...new Set(wealthPairsFound.flatMap((x) => [x.lA, x.lB]))];
    yogas.push({
      id: "dhana_yoga",
      category: "wealth",
      strength: wealthPairsFound.length >= 2 ? "strong" : "moderate",
      planets: involved,
      houses: [B[top.lA].house, B[top.lB].house],
      nameSi: "ධන යෝගය (ආර්ථික සමෘද්ධි යෝගය)",
      nameEn: "Dhana Yoga (Wealth Combination)",
      ruleSi: `${top.hA} අධිපති (${PLANETS[top.lA].si}) සහ ${top.hB} අධිපති (${PLANETS[top.lB].si}) අතර ධන-ත්‍රිකෝණ සම්බන්ධයෙන් මෙම යෝගය උදා වී ඇත.`,
      ruleEn: `Wealth & trine lords — ${top.hA}th lord (${top.lA}) and ${top.hB}th lord (${top.lB}) — unite via ${top.type}.`,
      impactSi: "ක්‍රමිකව වත්කම් රැස්කිරීම, ආයෝජන සාර්ථකත්වය, ව්‍යාපාරික හෝ වෘත්තීය ආදායම් වර්ධනය සහ ආර්ථික ස්ථාවරත්වය ගොඩනැගීමට උපකාරී වේ.",
      impactEn: "Supports wealth accumulation, multiplying income streams, financial resilience, and rewarding investments during involved Dasha cycles."
    });
  }

  // 6. Vipareeta Raja Yoga (6th, 8th, or 12th lord in 6th, 8th, or 12th house)
  const dusthanas = [6, 8, 12];
  const vryHits = [];
  for (const dh of dusthanas) {
    const dl = houseLord(lagna, dh);
    if (dusthanas.includes(B[dl].house)) {
      vryHits.push({ lord: dl, rulesHouse: dh, inHouse: B[dl].house });
    }
  }
  if (vryHits.length > 0) {
    const first = vryHits[0];
    yogas.push({
      id: "vipareeta_raja",
      category: "raja",
      strength: "moderate",
      planets: [...new Set(vryHits.map((x) => x.lord))],
      houses: [...new Set(vryHits.map((x) => x.inHouse))],
      nameSi: "විපරීත රාජ යෝගය",
      nameEn: "Vipareeta Raja Yoga",
      ruleSi: `${first.rulesHouse} වැනි භාවාධිපති (${PLANETS[first.lord].si}) ${first.inHouse} වැනි දුෂ්ට ස්ථානයේ පිහිටීමෙන් අභියෝග මැදින් නැගී සිටින විපරීත රාජ යෝගය යෙදේ.`,
      ruleEn: `${first.rulesHouse}th lord (${first.lord}) placed in the ${first.inHouse}th Dusthana creates a resilience-driven Vipareeta Raja Yoga.`,
      impactSi: "බාධක, ප්‍රතිවාදීන් හෝ අනපේක්ෂිත අර්බුද මැදින් හදිසි ජයග්‍රහණ සහ උසස්වීම් ලබා දෙන විශේෂ යෝගයකි. අන් අය පසුබසින තැනදී ඔබට නව අවස්ථා උදා වේ.",
      impactEn: "Turns setbacks and competitive pressure into unexpected breakthroughs, granting sudden gains after periods of perseverance."
    });
  }

  // 7. Neecha Bhanga Raja Yoga
  for (const pKey of CLASSICAL_7) {
    if (dignities[pKey].dignity === "debilitated") {
      const debSign = B[pKey].sign;
      const debLord = signLord(debSign);
      const exaltOwner = Object.keys(EXALT_SIGN).find((k) => EXALT_SIGN[k] === debSign);
      const debLordInKendra =
        [1, 4, 7, 10].includes(B[debLord].house) ||
        [1, 4, 7, 10].includes(houseDist(moonSign, B[debLord].sign));
      const exaltOwnerInKendra =
        exaltOwner &&
        ([1, 4, 7, 10].includes(B[exaltOwner].house) ||
          [1, 4, 7, 10].includes(houseDist(moonSign, B[exaltOwner].sign)));
      const vargottama = dignities[pKey].isVargottama;

      if (debLordInKendra || exaltOwnerInKendra || vargottama) {
        yogas.push({
          id: `neecha_bhanga_${pKey}`,
          category: "raja",
          strength: "strong",
          planets: [pKey, debLord],
          houses: [B[pKey].house, B[debLord].house],
          nameSi: `නීච භංග රාජ යෝගය (${PLANETS[pKey].si})`,
          nameEn: `Neecha Bhanga Raja Yoga (${pKey})`,
          ruleSi: `නීච වූ ${PLANETS[pKey].si} ග්‍රහයාගේ රාශි අධිපති (${PLANETS[debLord].si}) හෝ උච්චාධිපති කේන්ද්‍රගත වීමෙන් නීච දෝෂය භංග වී රාජ යෝගයක් බවට පත්ව ඇත.`,
          ruleEn: `Debilitated ${pKey} receives cancellation because its dispositor (${debLord}) or exaltation ruler occupies a Kendra from Lagna/Moon.`,
          impactSi: "මුල් කාලයේ දුෂ්කරතා පසුකර, ජීවිතයේ මැද හා පසු කාලයේදී අතිශය ශක්තිමත් ජයග්‍රහණ හා නායකත්වයක් ගොඩනඟන යෝගයකි.",
          impactEn: "Transforms initial struggle into extraordinary mastery and elevated success later in life through hard-won resilience."
        });
      }
    }
  }

  // 8. Chandra-Mangala Yoga
  if (B.Moon.sign === B.Mars.sign || houseDist(B.Moon.sign, B.Mars.sign) === 7) {
    yogas.push({
      id: "chandra_mangala",
      category: "wealth",
      strength: "moderate",
      planets: ["Moon", "Mars"],
      houses: [B.Moon.house, B.Mars.house],
      nameSi: "චන්ද්‍ර-මංගල යෝගය",
      nameEn: "Chandra-Mangala Yoga",
      ruleSi: `චන්ද්‍රයා සහ කුජ ${B.Moon.sign === B.Mars.sign ? "එකම රාශියේ යෝග වීමෙන්" : "සප්තම දෘෂ්ටියෙන් බැඳීමෙන්"} මෙම යෝගය උදා වේ.`,
      ruleEn: `Moon and Mars connect via ${B.Moon.sign === B.Mars.sign ? "conjunction" : "mutual 7th aspect"}.`,
      impactSi: "ව්‍යාපාරික ජවය, ක්‍රියාශීලී මුදල් උපයීම, ඉඩකඩම්/දේපළ ගනුදෙනු හැකියාව සහ ඍජු තීරණ ගැනීමේ ශක්තිය ලබා දෙයි. ඉවසීම පුහුණු කිරීමෙන් උපරිම ඵල ලැබේ.",
      impactEn: "Energizes entrepreneurial drive, active earnings, and decisive ambition. Channeling emotional intensity with patience maximizes rewards."
    });
  }

  // 9. Lunar Flanking Yogas: Sunapha, Anapha, Durudhara, or Kemadruma check
  const nonLuminaryPlanets = ["Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
  const in2FromMoon = nonLuminaryPlanets.filter((p) => houseDist(moonSign, B[p].sign) === 2);
  const in12FromMoon = nonLuminaryPlanets.filter((p) => houseDist(moonSign, B[p].sign) === 12);

  if (in2FromMoon.length > 0 && in12FromMoon.length > 0) {
    yogas.push({
      id: "durudhara",
      category: "lunar",
      strength: "strong",
      planets: ["Moon", ...in2FromMoon, ...in12FromMoon],
      houses: [B.Moon.house],
      nameSi: "දුරුධරා යෝගය",
      nameEn: "Durudhara Yoga",
      ruleSi: `චන්ද්‍රයාගේ දෙපස (2 හා 12 භාවයන්හි) ග්‍රහයන් පිහිටීමෙන් චන්ද්‍රයාට දෙපසින් ආරක්ෂාව ලැබේ.`,
      ruleEn: `Planets flank both the 2nd (${in2FromMoon.join(", ")}) and 12th (${in12FromMoon.join(", ")}) houses from the Moon.`,
      impactSi: "මානසික ස්ථාවරත්වය, පවුලේ සහ සමාජයේ සහයෝගය, දේපළ සැපත සහ සමබර ජීවන ගමනක් ලබා දෙයි.",
      impactEn: "Provides emotional buffering, dependable support networks, material ease, and balanced decision-making."
    });
  } else if (in2FromMoon.length > 0) {
    yogas.push({
      id: "sunapha",
      category: "lunar",
      strength: "moderate",
      planets: ["Moon", ...in2FromMoon],
      houses: [B.Moon.house],
      nameSi: "සුනඵා යෝගය",
      nameEn: "Sunapha Yoga",
      ruleSi: `චන්ද්‍රයාගෙන් 2 වැනි ස්ථානයේ ${in2FromMoon.map((p) => PLANETS[p].si).join(", ")} පිහිටීමෙන් යෙදේ.`,
      ruleEn: `${in2FromMoon.join(", ")} occupies the 2nd sign from the natal Moon.`,
      impactSi: "ස්වයං උත්සාහයෙන් ධනය උපයා ගැනීම, ඥානවන්ත මූල්‍ය කළමනාකරණය සහ ගෞරවනීය පැවැත්ම තහවුරු කරයි.",
      impactEn: "Encourages self-earned prosperity, sound financial stewardship, and personal dignity."
    });
  } else if (in12FromMoon.length > 0) {
    yogas.push({
      id: "anapha",
      category: "lunar",
      strength: "moderate",
      planets: ["Moon", ...in12FromMoon],
      houses: [B.Moon.house],
      nameSi: "අනඵා යෝගය",
      nameEn: "Anapha Yoga",
      ruleSi: `චන්ද්‍රයාගෙන් 12 වැනි ස්ථානයේ ${in12FromMoon.map((p) => PLANETS[p].si).join(", ")} පිහිටීමෙන් යෙදේ.`,
      ruleEn: `${in12FromMoon.join(", ")} occupies the 12th sign from the natal Moon.`,
      impactSi: "ප්‍රසන්න පෞරුෂය, අධ්‍යාත්මික සංසුන් බව, ප්‍රතිපත්තිගරුක ජීවිතය සහ කීර්තිය ලබා දෙයි.",
      impactEn: "Cultivates composure, ethical reputation, inner calm, and graceful personal presence."
    });
  } else {
    // Check Kemadruma & cancellation (planet with Moon or in Kendra from Lagna/Moon)
    const withMoon = nonLuminaryPlanets.filter((p) => B[p].sign === moonSign);
    const inKendraFromLagna = nonLuminaryPlanets.filter((p) => [1, 4, 7, 10].includes(B[p].house));
    const cancelled = withMoon.length > 0 || inKendraFromLagna.length > 0;
    yogas.push({
      id: "kemadruma_check",
      category: "lunar",
      strength: cancelled ? "cancelled" : "caution",
      planets: ["Moon"],
      houses: [B.Moon.house],
      nameSi: cancelled ? "කේමද්‍රැම භංග යෝගය (ආරක්ෂිතයි)" : "කේමද්‍රැම පරීක්ෂාව (මනස සවිමත් කළ යුතුයි)",
      nameEn: cancelled ? "Kemadruma Cancelled (Protected)" : "Kemadruma Note (Emotional Self-Reliance)",
      ruleSi: cancelled
        ? "චන්ද්‍රයා දෙපස ග්‍රහයන් නොසිටියද, කේන්ද්‍රස්ථානවල/චන්ද්‍රයා සමඟ ග්‍රහයන් සිටීමෙන් කේමද්‍රැම දෝෂය භංග වී ඇත."
        : "චන්ද්‍රයාගේ 2 හා 12 ස්ථානවල සුභ ග්‍රහයන් නොමැති බැවින් ස්වාධීන මානසික ශක්තිය වර්ධනය කරගත යුතුය.",
      ruleEn: cancelled
        ? "Although 2nd/12th from Moon are unoccupied, planetary support in Kendras cancels Kemadruma."
        : "With 2nd and 12th from Moon unoccupied, cultivating supportive friendships and mindfulness strengthens emotional steadiness.",
      impactSi: cancelled
        ? "මුල් අභියෝග පසුකර ස්වයං ශක්තියෙන් සාර්ථක වීමේ හැකියාව ඇත."
        : "හුදෙකලා හැඟීම් පාලනය කරමින් ධනාත්මක මිතුරු ඇසුර සහ භාවනාව පුහුණු කිරීම ඉතා සුබදායක වේ.",
      impactEn: cancelled
        ? "Indicates self-made resilience and ability to thrive independently."
        : "Regular mindfulness, community grounding, and steady routine keep emotional waves calm."
    });
  }

  return yogas;
}

/**
 * Dosha & Apala Evaluator (Kuja Dosha + cancellations, Sade Sati, Kala Sarpa, Rahu-Ketu)
 */
export function evaluateDoshas(chart, dignities) {
  const B = chart.bodies;
  const lagna = chart.lagna.sign;
  const moonSign = B.Moon.sign;
  const venusSign = B.Venus.sign;
  const marsSign = B.Mars.sign;

  // 1. Kuja Dosha from Lagna, Moon, Venus
  const kujaHouses = [1, 2, 4, 7, 8, 12];
  const mFromLagna = houseDist(lagna, marsSign);
  const mFromMoon = houseDist(moonSign, marsSign);
  const mFromVenus = houseDist(venusSign, marsSign);

  const fromLagna = kujaHouses.includes(mFromLagna);
  const fromMoon = kujaHouses.includes(mFromMoon);
  const fromVenus = kujaHouses.includes(mFromVenus);
  const hitCount = [fromLagna, fromMoon, fromVenus].filter(Boolean).length;

  const cancellations = [];
  if ([0, 7, 9].includes(marsSign)) {
    cancellations.push({
      si: "කුජ ස්වක්ෂේත්‍ර හෝ උච්ච රාශියේ සිටීම නිසා දෝෂය ප්‍රබලව අඩු වේ.",
      en: "Mars is in its own or exalted sign, strongly mitigating Kuja Dosha."
    });
  }
  if ([4, 10].includes(marsSign)) {
    cancellations.push({
      si: "සිංහ හෝ කුම්භ රාශිගත කුජ සාම්ප්‍රදායිකව භෞම දෝෂය භංග කරයි.",
      en: "Mars in Leo or Aquarius traditionally cancels Kuja Dosha."
    });
  }
  const jupAspectMars =
    B.Jupiter.sign === marsSign ||
    [5, 7, 9].includes(houseDist(B.Jupiter.sign, marsSign));
  if (jupAspectMars) {
    cancellations.push({
      si: "සුභ ගුරු ග්‍රහයාගේ යෝගය හෝ දෘෂ්ටිය කුජට ලැබීමෙන් දෝෂය සමනය වේ.",
      en: "Benefic Jupiter conjoins or aspects Mars, softening Kuja Dosha."
    });
  }

  let kujaLevel = "none";
  if (hitCount > 0) {
    if (cancellations.length >= 2) kujaLevel = "cancelled";
    else if (cancellations.length === 1 || hitCount === 1) kujaLevel = "mild";
    else if (hitCount === 2) kujaLevel = "moderate";
    else kujaLevel = "high";
  }

  const kujaDosha = {
    present: hitCount > 0 && kujaLevel !== "cancelled",
    level: kujaLevel,
    mFromLagna,
    mFromMoon,
    mFromVenus,
    fromLagna,
    fromMoon,
    fromVenus,
    cancellations
  };

  // 2. Sade Sati / Erashtaka summary from pj-engine
  const ss = chart.sadeSati;
  const phaseNamesSi = {
    0: "ඒරාෂ්ඨකයක් නොමැත (නිදහස් කාලය)",
    1: "ආරම්භක ඒරාෂ්ඨකය (සඳුගෙන් 12 වැන්නේ ශනි)",
    2: "ජන්ම ඒරාෂ්ඨකය (සඳු මත ශනි — ප්‍රධාන අදියර)",
    3: "අවසාන ඒරාෂ්ඨකය (සඳුගෙන් 2 වැන්නේ ශනි)"
  };
  const phaseNamesEn = {
    0: "No Active Sade Sati (Clear Period)",
    1: "Rising Phase (Saturn 12th from Moon)",
    2: "Peak Janma Sade Sati (Saturn over Moon)",
    3: "Setting Phase (Saturn 2nd from Moon)"
  };

  const statusPhase = ss?.status?.phase || 0;
  const isDhaiya = Boolean(ss?.status?.dhaiya);
  const dhaiyaHouse = ss?.status?.house || 0;

  let statusLabelSi = phaseNamesSi[statusPhase] || phaseNamesSi[0];
  let statusLabelEn = phaseNamesEn[statusPhase] || phaseNamesEn[0];
  if (statusPhase === 0 && isDhaiya) {
    statusLabelSi = dhaiyaHouse === 8
      ? "අෂ්ටම ඒරාෂ්ඨකය (සඳුගෙන් 8 වැන්නේ ශනි)"
      : "කන්ටක / අර්ධ ඒරාෂ්ඨකය (සඳුගෙන් 4 වැන්නේ ශනි)";
    statusLabelEn = dhaiyaHouse === 8
      ? "Ashtama Shani / Dhaiya (Saturn 8th from Moon)"
      : "Kantaka Shani / Dhaiya (Saturn 4th from Moon)";
  }

  const formatCycle = (cyc) => {
    if (!cyc) return null;
    return {
      startStrEn: formatDateYMD(cyc.start, "en"),
      endStrEn: formatDateYMD(cyc.end, "en"),
      startStrSi: formatDateYMD(cyc.start, "si"),
      endStrSi: formatDateYMD(cyc.end, "si"),
      spans: (cyc.spans || []).map((sp) => ({
        phase: sp.phase || 0,
        sign: sp.sign,
        startEn: formatDateYMD(sp.start, "en"),
        endEn: formatDateYMD(sp.end, "en"),
        startSi: formatDateYMD(sp.start, "si"),
        endSi: formatDateYMD(sp.end, "si")
      }))
    };
  };

  const sadeSati = {
    active: statusPhase > 0,
    phase: statusPhase,
    isDhaiya,
    saturnHouseFromMoon: dhaiyaHouse,
    statusLabelSi,
    statusLabelEn,
    currentOrNextCycle: formatCycle(ss?.cycle),
    previousCycle: formatCycle(ss?.previous),
    dhaiyaSpans: (ss?.dhaiya || []).slice(0, 8).map((sp) => ({
      sign: sp.sign,
      houseFromMoon: houseDist(moonSign, sp.sign),
      startEn: formatDateYMD(sp.start, "en"),
      endEn: formatDateYMD(sp.end, "en"),
      startSi: formatDateYMD(sp.start, "si"),
      endSi: formatDateYMD(sp.end, "si")
    })),
    rangeNote: chart.sadeSatiRangeNote || null
  };

  // 3. Kala Sarpa Yoga check (all 7 classical planets strictly inside one arc between Rahu and Ketu)
  const rahuLon = B.Rahu.lon;
  const ketuLon = B.Ketu.lon;
  const forwardArc = (lon) => ((lon - rahuLon) % 360 + 360) % 360;
  const ketuArc = forwardArc(ketuLon); // ~180°
  const allInArc1 = CLASSICAL_7.every((k) => {
    const a = forwardArc(B[k].lon);
    return a > 0 && a < ketuArc;
  });
  const allInArc2 = CLASSICAL_7.every((k) => {
    const a = forwardArc(B[k].lon);
    return a > ketuArc && a < 360;
  });
  const kalaSarpa = {
    present: !B.Sun.isManualApprox && (allInArc1 || allInArc2),
    direction: allInArc1 ? "rahu_to_ketu" : allInArc2 ? "ketu_to_rahu" : "none"
  };

  // 4. Rahu / Ketu Axis
  const rahuKetuAxis = {
    rahuHouse: B.Rahu.house,
    ketuHouse: B.Ketu.house,
    rahuSign: B.Rahu.sign,
    ketuSign: B.Ketu.sign,
    isSensitiveAxis: [1, 2, 4, 7, 8, 12].includes(B.Rahu.house)
  };

  return {
    kujaDosha,
    sadeSati,
    kalaSarpa,
    rahuKetuAxis
  };
}

/**
 * Extract active Mahadasha & Antardasha at a target instant
 */
export function getActiveDashaAt(dasha, targetIso) {
  if (!dasha || !Array.isArray(dasha.periods) || dasha.periods.length === 0) {
    return { maha: null, antar: null };
  }
  const ts = new Date(targetIso).getTime();

  let maha =
    dasha.periods.find((p) => {
      const s = new Date(p.start).getTime();
      const e = new Date(p.end).getTime();
      return ts >= s && ts < e;
    }) || dasha.periods.find((p) => p.current) || dasha.periods[0];

  let antar = null;
  if (maha && Array.isArray(maha.sub)) {
    antar =
      maha.sub.find((q) => {
        const s = new Date(q.start).getTime();
        const e = new Date(q.end).getTime();
        return ts >= s && ts < e;
      }) || maha.sub.find((q) => q.current) || maha.sub[0];
  }
  return { maha, antar };
}

/**
 * 8-Quarter Astronomical Transit + Dasha Forecast Analyzer
 */
export function buildEightQuarterForecast(chart, dignities) {
  const moonSign = chart.rashi;
  const lagnaSign = chart.lagna.sign;
  const quarters = chart.transitQuarters || [];

  return quarters.map((q) => {
    const jupFromMoon = houseDist(moonSign, q.transits.Jupiter);
    const satFromMoon = houseDist(moonSign, q.transits.Saturn);
    const rahuFromMoon = houseDist(moonSign, q.transits.Rahu);
    const jupFromLagna = houseDist(lagnaSign, q.transits.Jupiter);
    const satFromLagna = houseDist(lagnaSign, q.transits.Saturn);

    const activeDasha = getActiveDashaAt(chart.dasha, q.midIso);
    const mahaLord = activeDasha.maha?.lord || null;
    const antarLord = activeDasha.antar?.lord || null;

    // Classical Gochara scoring
    let score = 3.0;
    if ([2, 5, 7, 9, 11].includes(jupFromMoon)) score += 0.9;
    else if ([1, 3, 6, 8, 12].includes(jupFromMoon)) score -= 0.35;

    if ([3, 6, 11].includes(satFromMoon)) score += 0.7;
    else if ([1, 2, 4, 8, 12].includes(satFromMoon)) score -= 0.55;

    if ([3, 6, 11].includes(rahuFromMoon)) score += 0.35;
    else if ([1, 2, 8, 12].includes(rahuFromMoon)) score -= 0.25;

    if (antarLord && dignities[antarLord]) {
      if (dignities[antarLord].score >= 70) score += 0.45;
      else if (dignities[antarLord].score <= 38) score -= 0.35;
    }

    const stars = Math.max(2, Math.min(5, Math.round(score)));

    // Specific area cues driven by real houses transited
    const careerGood = [1, 2, 6, 9, 10, 11].includes(jupFromLagna) || [3, 6, 10, 11].includes(satFromMoon);
    const financeGood = [2, 5, 9, 11].includes(jupFromMoon) || [2, 11].includes(jupFromLagna);
    const loveGood = [1, 5, 7, 9, 11].includes(jupFromMoon) || [5, 7].includes(jupFromLagna);
    const travelCue = [3, 9, 12].includes(jupFromLagna) || [3, 9, 12].includes(rahuFromMoon);

    return {
      index: q.index,
      labelSi: q.labelSi,
      labelEn: q.labelEn,
      stars,
      jupSign: q.transits.Jupiter,
      satSign: q.transits.Saturn,
      rahuSign: q.transits.Rahu,
      jupFromMoon,
      satFromMoon,
      rahuFromMoon,
      jupFromLagna,
      satFromLagna,
      mahaLord,
      antarLord,
      careerGood,
      financeGood,
      loveGood,
      travelCue
    };
  });
}

/**
 * Select personalized remedy focus planets (weak/afflicted + active Dasha + Lagna lord)
 */
export function selectRemedyTargets(chart, dignities, doshas, activeDasha) {
  const lagnaLord = houseLord(chart.lagna.sign, 1);
  const weakPlanets = PLANET_ORDER.filter(
    (k) => dignities[k].dignity === "debilitated" || dignities[k].score < 45
  ).sort((a, b) => dignities[a].score - dignities[b].score);

  const priority = [];
  const pushUnique = (k, reasonSi, reasonEn) => {
    if (!k || priority.some((x) => x.key === k)) return;
    priority.push({ key: k, reasonSi, reasonEn });
  };

  if (activeDasha?.maha?.lord) {
    pushUnique(
      activeDasha.maha.lord,
      "වත්මන් මහා දශා අධිපති බලගැන්වීම",
      "Harmonizing current Mahadasha lord"
    );
  }
  if (activeDasha?.antar?.lord) {
    pushUnique(
      activeDasha.antar.lord,
      "වත්මන් අන්තර් දශා අධිපති ශාන්තිකර්මය",
      "Balancing current Antardasha lord"
    );
  }
  if (doshas.sadeSati.active || doshas.sadeSati.isDhaiya) {
    pushUnique("Saturn", "සෙනසුරු ඒරාෂ්ඨක ශාන්තිය", "Sade Sati / Saturn transit pacification");
  }
  if (doshas.kujaDosha.present) {
    pushUnique("Mars", "භෞම දෝෂ සමනය", "Kuja Dosha harmony");
  }
  for (const w of weakPlanets.slice(0, 2)) {
    pushUnique(w, "දුර්වල/නීච ග්‍රහ ශක්තිය සමබර කිරීම", "Strengthening low-dignity natal planet");
  }
  pushUnique(lagnaLord, "ලග්නාධිපති ජීවන බලය වර්ධනය", "Nurturing your Lagna lord vitality");

  return {
    lagnaLord,
    weakPlanets,
    priority: priority.slice(0, 4)
  };
}

/**
 * Full Analysis Orchestrator
 */
export function analyzeChart(chart) {
  const dignities = evaluatePlanetaryDignities(chart);
  const karakas = evaluateKarakas(chart);
  const yogas = detectYogas(chart, dignities);
  const doshas = evaluateDoshas(chart, dignities);
  const activeDasha = getActiveDashaAt(chart.dasha, chart.generatedAt || new Date().toISOString());
  const forecastQuarters = buildEightQuarterForecast(chart, dignities);
  const remedies = selectRemedyTargets(chart, dignities, doshas, activeDasha);

  const lagnaSign = chart.lagna.sign;
  const lord1 = houseLord(lagnaSign, 1);
  const lord2 = houseLord(lagnaSign, 2);
  const lord5 = houseLord(lagnaSign, 5);
  const lord6 = houseLord(lagnaSign, 6);
  const lord7 = houseLord(lagnaSign, 7);
  const lord9 = houseLord(lagnaSign, 9);
  const lord10 = houseLord(lagnaSign, 10);
  const lord11 = houseLord(lagnaSign, 11);

  return {
    dignities,
    karakas,
    yogas,
    doshas,
    activeDasha,
    forecastQuarters,
    remedies,
    houseLords: {
      h1: lord1,
      h2: lord2,
      h5: lord5,
      h6: lord6,
      h7: lord7,
      h9: lord9,
      h10: lord10,
      h11: lord11
    }
  };
}
