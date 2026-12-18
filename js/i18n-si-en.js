/**
 * Sinhala & English Vedic / Sri Lankan Astrology Dictionaries & UI Labels
 * 100% accurate traditional Sri Lankan Sinhala Unicode terminology.
 */

export const RASHIS = [
  { id: 0, si: "මේෂ", en: "Aries", lord: "Mars", element: "fire", quality: "movable", colorSi: "රතු / කොරල්", colorEn: "Crimson Red", dirSi: "නැගෙනහිර", dirEn: "East" },
  { id: 1, si: "වෘෂභ", en: "Taurus", lord: "Venus", element: "earth", quality: "fixed", colorSi: "සුදු / ක්‍රීම්", colorEn: "Ivory White", dirSi: "දකුණ", dirEn: "South" },
  { id: 2, si: "මිථුන", en: "Gemini", lord: "Mercury", element: "air", quality: "dual", colorSi: "කොළ / පච්ච", colorEn: "Emerald Green", dirSi: "බටහිර", dirEn: "West" },
  { id: 3, si: "කටක", en: "Cancer", lord: "Moon", element: "water", quality: "movable", colorSi: "මුතු සුදු / රිදී", colorEn: "Pearl White", dirSi: "උතුර", dirEn: "North" },
  { id: 4, si: "සිංහ", en: "Leo", lord: "Sun", element: "fire", quality: "fixed", colorSi: "රන්වන් / තැඹිලි", colorEn: "Gold / Saffron", dirSi: "නැගෙනහිර", dirEn: "East" },
  { id: 5, si: "කන්‍යා", en: "Virgo", lord: "Mercury", element: "earth", quality: "dual", colorSi: "ලා කොළ / අළු", colorEn: "Sage Green", dirSi: "දකුණ", dirEn: "South" },
  { id: 6, si: "තුලා", en: "Libra", lord: "Venus", element: "air", quality: "movable", colorSi: "සුදු / ලා නිල්", colorEn: "White / Pastel Blue", dirSi: "බටහිර", dirEn: "West" },
  { id: 7, si: "වෘශ්චික", en: "Scorpio", lord: "Mars", element: "water", quality: "fixed", colorSi: "තද රතු / මෙරූන්", colorEn: "Deep Maroon", dirSi: "උතුර", dirEn: "North" },
  { id: 8, si: "ධනු", en: "Sagittarius", lord: "Jupiter", element: "fire", quality: "dual", colorSi: "කහ / රන්වන්", colorEn: "Golden Yellow", dirSi: "නැගෙනහිර", dirEn: "East" },
  { id: 9, si: "මකර", en: "Capricorn", lord: "Saturn", element: "earth", quality: "movable", colorSi: "තද නිල් / කළු", colorEn: "Royal Blue", dirSi: "දකුණ", dirEn: "South" },
  { id: 10, si: "කුම්භ", en: "Aquarius", lord: "Saturn", element: "air", quality: "fixed", colorSi: "නිල් / දම්", colorEn: "Indigo / Violet", dirSi: "බටහිර", dirEn: "West" },
  { id: 11, si: "මීන", en: "Pisces", lord: "Jupiter", element: "water", quality: "dual", colorSi: "කහ / සඳුන්", colorEn: "Saffron Yellow", dirSi: "උතුර", dirEn: "North" }
];

export const PLANET_ORDER = [
  "Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"
];

export const PLANETS = {
  Sun: {
    key: "Sun", si: "රවි", en: "Sun", abbrSi: "ර", abbrEn: "Su",
    daySi: "ඉරිදා", dayEn: "Sunday", colorSi: "රතු / තඹ පැහැය", colorEn: "Ruby Red / Copper",
    gemSi: "රතු මැණික් (පද්මරාග / රූබි)", gemEn: "Ruby (Padmaraga)",
    dirSi: "නැගෙනහිර", dirEn: "East", treeSi: "ඉඹුල් / රත් හඳුන්", treeEn: "Red Sandalwood / Imbul",
    dashaYears: 6, nature: "cruel"
  },
  Moon: {
    key: "Moon", si: "චන්ද්‍ර", en: "Moon", abbrSi: "ච", abbrEn: "Mo",
    daySi: "සඳුදා", dayEn: "Monday", colorSi: "සුදු / මුතු පැහැය", colorEn: "Pearl White",
    gemSi: "මුතු (චන්ද්‍රකාන්ති)", gemEn: "Natural Pearl / Moonstone",
    dirSi: "වයඹ", dirEn: "Northwest", treeSi: "දිවුල් / සුදු හඳුන්", treeEn: "Wood Apple / White Sandalwood",
    dashaYears: 10, nature: "benefic"
  },
  Mars: {
    key: "Mars", si: "කුජ", en: "Mars", abbrSi: "කු", abbrEn: "Ma",
    daySi: "අඟහරුවාදා", dayEn: "Tuesday", colorSi: "තද රතු / කොරල්", colorEn: "Coral Red",
    gemSi: "රතු කොරල් (පබළු)", gemEn: "Red Coral",
    dirSi: "දකුණ", dirEn: "South", treeSi: "කොළොන් / කිහිරි", treeEn: "Khadira / Kolon",
    dashaYears: 7, nature: "malefic"
  },
  Mercury: {
    key: "Mercury", si: "බුධ", en: "Mercury", abbrSi: "බු", abbrEn: "Me",
    daySi: "බදාදා", dayEn: "Wednesday", colorSi: "කොළ / පච්ච", colorEn: "Emerald Green",
    gemSi: "පච්ච මැණික් (එමරල්ඩ්)", gemEn: "Emerald",
    dirSi: "උතුර", dirEn: "North", treeSi: "කොහොඹ / නා", treeEn: "Neem / Na (Ironwood)",
    dashaYears: 17, nature: "benefic"
  },
  Jupiter: {
    key: "Jupiter", si: "ගුරු", en: "Jupiter", abbrSi: "ගු", abbrEn: "Ju",
    daySi: "බ්‍රහස්පතින්දා", dayEn: "Thursday", colorSi: "කහ / රන්වන්", colorEn: "Golden Yellow",
    gemSi: "පුෂ්පරාග (කහ නිල්)", gemEn: "Yellow Sapphire (Pushparaga)",
    dirSi: "ඊසාන", dirEn: "Northeast", treeSi: "බෝ / අරළු", treeEn: "Bodhi (Peepal) / Aralu",
    dashaYears: 16, nature: "benefic"
  },
  Venus: {
    key: "Venus", si: "ශුක්‍ර", en: "Venus", abbrSi: "ශු", abbrEn: "Ve",
    daySi: "සිකුරාදා", dayEn: "Friday", colorSi: "සුදු / ලා රෝස", colorEn: "Diamond White / Pastel",
    gemSi: "සුදු නිල් / දියමන්ති", gemEn: "White Sapphire / Diamond",
    dirSi: "ගිනිකොණ", dirEn: "Southeast", treeSi: "කරඳ / අත්තික්කා", treeEn: "Karanda / Cluster Fig",
    dashaYears: 20, nature: "benefic"
  },
  Saturn: {
    key: "Saturn", si: "ශනි", en: "Saturn", abbrSi: "ශ", abbrEn: "Sa",
    daySi: "සෙනසුරාදා", dayEn: "Saturday", colorSi: "තද නිල් / කළු", colorEn: "Deep Blue / Indigo",
    gemSi: "කාකනිල් (නිල් මැණික්)", gemEn: "Blue Sapphire (Kakanil)",
    dirSi: "බටහිර", dirEn: "West", treeSi: "නුග / කුඹුක්", treeEn: "Banyan (Nuga) / Kumbuk",
    dashaYears: 19, nature: "malefic"
  },
  Rahu: {
    key: "Rahu", si: "රාහු", en: "Rahu", abbrSi: "රා", abbrEn: "Ra",
    daySi: "සෙනසුරාදා / බදාදා", dayEn: "Saturday / Wednesday", colorSi: "දුඹුරු / අළු නිල්", colorEn: "Smoky Blue / Amber",
    gemSi: "ගෝමේද", gemEn: "Hessonite (Gomed)",
    dirSi: "නිරිත", dirEn: "Southwest", treeSi: "වැටකෙයියා / සඳුන්", treeEn: "Screw Pine / Sandalwood",
    dashaYears: 18, nature: "malefic"
  },
  Ketu: {
    key: "Ketu", si: "කේතු", en: "Ketu", abbrSi: "කේ", abbrEn: "Ke",
    daySi: "අඟහරුවාදා / බ්‍රහස්පතින්දා", dayEn: "Tuesday / Thursday", colorSi: "අළු / රන්වන් දුඹුරු", colorEn: "Earthy Gold / Grey",
    gemSi: "වෛරෝඩි", gemEn: "Cat's Eye (Vairodi)",
    dirSi: "වයඹ / ඊසාන", dirEn: "Northwest / Northeast", treeSi: "කෙසෙල් / කුසතණ", treeEn: "Plantain / Kusha Grass",
    dashaYears: 7, nature: "malefic"
  }
};

export const NAKSHATRAS = [
  { id: 0, si: "අස්විද", en: "Ashwini", lord: "Ketu", ganaSi: "දේව", ganaEn: "Deva", treeSi: "ගොඩකදුරු", treeEn: "Strychnine Tree", symbolSi: "අශ්ව හිස", symbolEn: "Horse's Head" },
  { id: 1, si: "බෙරණ", en: "Bharani", lord: "Venus", ganaSi: "මනුෂ්‍ය", ganaEn: "Manushya", treeSi: "නෙල්ලි", treeEn: "Indian Gooseberry", symbolSi: "යෝනි / දරාගැනීමේ ශක්තිය", symbolEn: "Vessel of Creation" },
  { id: 2, si: "කැති", en: "Krittika", lord: "Sun", ganaSi: "රාක්ෂ", ganaEn: "Rakshasa", treeSi: "අත්තික්කා", treeEn: "Cluster Fig", symbolSi: "ගිනිදැල් / තියුණු ආයුධය", symbolEn: "Sacred Flame" },
  { id: 3, si: "රෙහෙණ", en: "Rohini", lord: "Moon", ganaSi: "මනුෂ්‍ය", ganaEn: "Manushya", treeSi: "මාදං", treeEn: "Java Plum (Madan)", symbolSi: "රථය", symbolEn: "Chariot" },
  { id: 4, si: "මුවසිරස", en: "Mrigashira", lord: "Mars", ganaSi: "දේව", ganaEn: "Deva", treeSi: "කිහිරි", treeEn: "Cutch Tree", symbolSi: "මුව හිස", symbolEn: "Deer's Head" },
  { id: 5, si: "අද", en: "Ardra", lord: "Rahu", ganaSi: "මනුෂ්‍ය", ganaEn: "Manushya", treeSi: "කළුවර", treeEn: "Ebony", symbolSi: "කඳුළු බිඳුව / දියමන්තිය", symbolEn: "Teardrop / Diamond" },
  { id: 6, si: "පුනාවස", en: "Punarvasu", lord: "Jupiter", ganaSi: "දේව", ganaEn: "Deva", treeSi: "උණ", treeEn: "Bamboo", symbolSi: "ඊතල කොපුව", symbolEn: "Quiver of Arrows" },
  { id: 7, si: "පුෂ", en: "Pushya", lord: "Saturn", ganaSi: "දේව", ganaEn: "Deva", treeSi: "බෝ", treeEn: "Bodhi (Peepal)", symbolSi: "නෙළුම් මල", symbolEn: "Lotus Flower" },
  { id: 8, si: "අස්ලිස", en: "Ashlesha", lord: "Mercury", ganaSi: "රාක්ෂ", ganaEn: "Rakshasa", treeSi: "නා", treeEn: "Ceylon Ironwood (Na)", symbolSi: "වෙළුණු නාගයා", symbolEn: "Coiled Serpent" },
  { id: 9, si: "මා", en: "Magha", lord: "Ketu", ganaSi: "රාක්ෂ", ganaEn: "Rakshasa", treeSi: "නුග", treeEn: "Banyan", symbolSi: "රාජසිංහාසනය", symbolEn: "Royal Throne" },
  { id: 10, si: "පුවපල්", en: "Purva Phalguni", lord: "Venus", ganaSi: "මනුෂ්‍ය", ganaEn: "Manushya", treeSi: "කෑල", treeEn: "Flame of the Forest", symbolSi: "විවේක ආසනය", symbolEn: "Hammock / Couch" },
  { id: 11, si: "උත්‍රපල්", en: "Uttara Phalguni", lord: "Sun", ganaSi: "මනුෂ්‍ය", ganaEn: "Manushya", treeSi: "ඇහැටු", treeEn: "Wild Fig", symbolSi: "ප්‍රතිඥා ආසනය", symbolEn: "Ceremonial Bed" },
  { id: 12, si: "හත", en: "Hasta", lord: "Moon", ganaSi: "දේව", ganaEn: "Deva", treeSi: "දිවුල්", treeEn: "Wood Apple", symbolSi: "අත්ල", symbolEn: "Open Hand" },
  { id: 13, si: "සිත", en: "Chitra", lord: "Mars", ganaSi: "රාක්ෂ", ganaEn: "Rakshasa", treeSi: "බෙලි", treeEn: "Bael Tree", symbolSi: "දිදුලන මැණික", symbolEn: "Shining Jewel" },
  { id: 14, si: "සා", en: "Swati", lord: "Rahu", ganaSi: "දේව", ganaEn: "Deva", treeSi: "කුඹුක්", treeEn: "Kumbuk (Arjuna)", symbolSi: "සුළඟේ සැලෙන අංකුරය", symbolEn: "Young Shoot in Wind" },
  { id: 15, si: "විසා", en: "Vishakha", lord: "Jupiter", ganaSi: "රාක්ෂ", ganaEn: "Rakshasa", treeSi: "කොළොන්", treeEn: "Kolon Tree", symbolSi: "ජයග්‍රාහී තොරණ", symbolEn: "Triumphal Arch" },
  { id: 16, si: "අනුර", en: "Anuradha", lord: "Saturn", ganaSi: "දේව", ganaEn: "Deva", treeSi: "මූණමල්", treeEn: "Bakula (Munamal)", symbolSi: "නෙළුම් මල් පූජාව", symbolEn: "Lotus of Devotion" },
  { id: 17, si: "දෙට", en: "Jyeshtha", lord: "Mercury", ganaSi: "රාක්ෂ", ganaEn: "Rakshasa", treeSi: "ඉඹුල්", treeEn: "Silk Cotton Tree", symbolSi: "රාජකීය ඡත්‍රය", symbolEn: "Protective Umbrella" },
  { id: 18, si: "මුල", en: "Mula", lord: "Ketu", ganaSi: "රාක්ෂ", ganaEn: "Rakshasa", treeSi: "හල් / සල්", treeEn: "Sal / Hal Tree", symbolSi: "බැඳි මුල් කට්ටලය", symbolEn: "Tied Roots" },
  { id: 19, si: "පුවසල", en: "Purva Ashadha", lord: "Venus", ganaSi: "මනුෂ්‍ය", ganaEn: "Manushya", treeSi: "මී", treeEn: "Mee Tree (Madhuca)", symbolSi: "වටාපත", symbolEn: "Sacred Fan" },
  { id: 20, si: "උත්‍රසල", en: "Uttara Ashadha", lord: "Sun", ganaSi: "මනුෂ්‍ය", ganaEn: "Manushya", treeSi: "කොස්", treeEn: "Jak Tree", symbolSi: "ඇත් දළය", symbolEn: "Elephant Tusk" },
  { id: 21, si: "සුවණ", en: "Shravana", lord: "Moon", ganaSi: "දේව", ganaEn: "Deva", treeSi: "වරා", treeEn: "Crown Flower (Wara)", symbolSi: "සවන් දීම / පියවර තුන", symbolEn: "Ear / Three Footsteps" },
  { id: 22, si: "දෙනට", en: "Dhanishta", lord: "Mars", ganaSi: "රාක්ෂ", ganaEn: "Rakshasa", treeSi: "කොහොඹ", treeEn: "Neem / Shami", symbolSi: "මෘදංග බෙරය", symbolEn: "Sacred Drum" },
  { id: 23, si: "සියාවස", en: "Shatabhisha", lord: "Rahu", ganaSi: "රාක්ෂ", ganaEn: "Rakshasa", treeSi: "බක්මී", treeEn: "Kadamba (Bakmee)", symbolSi: "හිස් වෘත්තය / තරු සියය", symbolEn: "Circle of 100 Healers" },
  { id: 24, si: "පුවපුටුප", en: "Purva Bhadrapada", lord: "Jupiter", ganaSi: "මනුෂ්‍ය", ganaEn: "Manushya", treeSi: "අඹ", treeEn: "Mango Tree", symbolSi: "දෙමුහුණු ප්‍රඥාව", symbolEn: "Twin Flames" },
  { id: 25, si: "උත්‍රපුටුප", en: "Uttara Bhadrapada", lord: "Saturn", ganaSi: "මනුෂ්‍ය", ganaEn: "Manushya", treeSi: "කොහොඹ", treeEn: "Neem Tree", symbolSi: "ගැඹුරු සාගරය", symbolEn: "Deep Cosmic Waters" },
  { id: 26, si: "රේවතී", en: "Revati", lord: "Mercury", ganaSi: "දේව", ganaEn: "Deva", treeSi: "මී", treeEn: "Mee Tree", symbolSi: "මසුන් යුගලය / මඟපෙන්වන බෙරය", symbolEn: "Pair of Fish" }
];

export const HOUSES = [
  { num: 1, si: "1 වැනි භාවය (ලග්නය / තනු)", en: "1st House (Lagna / Self)", themeSi: "පෞරුෂය, ශරීර ශක්තිය, ජීවන ගමන", themeEn: "Identity, vitality, life path" },
  { num: 2, si: "2 වැනි භාවය (ධන / කුටුම්භ)", en: "2nd House (Wealth & Family)", themeSi: "ඉතිරිකිරීම්, කථාව, පවුලේ උරුමය", themeEn: "Savings, speech, family values" },
  { num: 3, si: "3 වැනි භාවය (සහජ / වික්‍රම)", en: "3rd House (Courage & Siblings)", themeSi: "ධෛර්යය, කුසලතා, සන්නිවේදනය, සහෝදරයන්", themeEn: "Courage, initiative, communication" },
  { num: 4, si: "4 වැනි භාවය (සුඛ / බන්ධු)", en: "4th House (Home & Peace)", themeSi: "මව, නිවස, වාහන, මානසික සුවය", themeEn: "Mother, home, property, inner peace" },
  { num: 5, si: "5 වැනි භාවය (පුත්‍ර / පූර්වපුණ්‍ය)", en: "5th House (Wisdom & Creativity)", themeSi: "ප්‍රඥාව, අධ්‍යාපනය, දරුවන්, නිර්මාණශීලීත්වය", themeEn: "Intelligence, children, creativity, merit" },
  { num: 6, si: "6 වැනි භාවය (රෝග / සතුරු)", en: "6th House (Service & Resilience)", themeSi: "සේවය, දිනචර්යාව, අභියෝග ජයගැනීම", themeEn: "Daily work, health routines, overcoming obstacles" },
  { num: 7, si: "7 වැනි භාවය (කලත්‍ර / විවාහ)", en: "7th House (Marriage & Partnerships)", themeSi: "විවාහය, සහකරු/සහකාරිය, ව්‍යාපාර හවුල්", themeEn: "Marriage, spouse, business partnerships" },
  { num: 8, si: "8 වැනි භාවය (ආයු / රන්ධ්‍ර)", en: "8th House (Transformation & Depth)", themeSi: "ගැඹුරු පරිවර්තන, පර්යේෂණ, හදිසි උරුමයන්", themeEn: "Transformation, hidden knowledge, longevity" },
  { num: 9, si: "9 වැනි භාවය (භාග්‍ය / ධර්ම)", en: "9th House (Fortune & Dharma)", themeSi: "පෙර පින, උසස් අධ්‍යාපනය, ගුරුහරුකම්, විදේශ ගමන්", themeEn: "Fortune, higher learning, dharma, long travel" },
  { num: 10, si: "10 වැනි භාවය (කර්ම / රාජ්‍ය)", en: "10th House (Career & Status)", themeSi: "වෘත්තිය, කීර්තිය, නායකත්වය, සමාජ තත්ත්වය", themeEn: "Career, reputation, achievement, authority" },
  { num: 11, si: "11 වැනි භාවය (ලාභ / ආය)", en: "11th House (Gains & Networks)", themeSi: "ආදායම් මාර්ග, බලාපොරොත්තු ඉටුවීම, මිතුරන්", themeEn: "Income, fulfillment of goals, social network" },
  { num: 12, si: "12 වැනි භාවය (ව්‍යය / මෝක්ෂ)", en: "12th House (Liberation & Distant Lands)", themeSi: "විදේශ වාසය, ආධ්‍යාත්මිකත්වය, වියදම් පාලනය", themeEn: "Foreign residence, spirituality, retreat, release" }
];

export const WEEKDAYS = [
  { si: "ඉරිදා (රවි දින)", en: "Sunday" },
  { si: "සඳුදා (සඳු දින)", en: "Monday" },
  { si: "අඟහරුවාදා (කුජ දින)", en: "Tuesday" },
  { si: "බදාදා (බුධ දින)", en: "Wednesday" },
  { si: "බ්‍රහස්පතින්දා (ගුරු දින)", en: "Thursday" },
  { si: "සිකුරාදා (ශුක්‍ර දින)", en: "Friday" },
  { si: "සෙනසුරාදා (ශනි දින)", en: "Saturday" }
];

export const TITHIS = [
  { si: "පුර පෑළවිය", en: "Shukla Pratipada" },
  { si: "පුර දියවක", en: "Shukla Dwitiya" },
  { si: "පුර තියවක", en: "Shukla Tritiya" },
  { si: "පුර ජලවක", en: "Shukla Chaturthi" },
  { si: "පුර විසේනිය", en: "Shukla Panchami" },
  { si: "පුර සැටවක", en: "Shukla Shashthi" },
  { si: "පුර සතවක", en: "Shukla Saptami" },
  { si: "පුර අටවක", en: "Shukla Ashtami" },
  { si: "පුර නවවක", en: "Shukla Navami" },
  { si: "පුර දසවක", en: "Shukla Dashami" },
  { si: "පුර එකොළොස්වක", en: "Shukla Ekadashi" },
  { si: "පුර දොළොස්වක", en: "Shukla Dwadashi" },
  { si: "පුර තෙළෙස්වක", en: "Shukla Trayodashi" },
  { si: "පුර තුදුස්වක", en: "Shukla Chaturdashi" },
  { si: "පුර පසළොස්වක (පෝය)", en: "Purnima (Full Moon)" },
  { si: "අව පෑළවිය", en: "Krishna Pratipada" },
  { si: "අව දියවක", en: "Krishna Dwitiya" },
  { si: "අව තියවක", en: "Krishna Tritiya" },
  { si: "අව ජලවක", en: "Krishna Chaturthi" },
  { si: "අව විසේනිය", en: "Krishna Panchami" },
  { si: "අව සැටවක", en: "Krishna Shashthi" },
  { si: "අව සතවක", en: "Krishna Saptami" },
  { si: "අව අටවක", en: "Krishna Ashtami" },
  { si: "අව නවවක", en: "Krishna Navami" },
  { si: "අව දසවක", en: "Krishna Dashami" },
  { si: "අව එකොළොස්වක", en: "Krishna Ekadashi" },
  { si: "අව දොළොස්වක", en: "Krishna Dwadashi" },
  { si: "අව තෙළෙස්වක", en: "Krishna Trayodashi" },
  { si: "අව තුදුස්වක", en: "Krishna Chaturdashi" },
  { si: "අමාවක", en: "Amavasya (New Moon)" }
];

export const YOGAS_27 = [
  { si: "විෂ්කම්භ", en: "Vishkambha" }, { si: "ප්‍රීති", en: "Priti" },
  { si: "ආයුෂ්මන්", en: "Ayushman" }, { si: "සෞභාග්‍ය", en: "Saubhagya" },
  { si: "ශෝභන", en: "Shobhana" }, { si: "අතිගණ්ඩ", en: "Atiganda" },
  { si: "සුකර්ම", en: "Sukarma" }, { si: "ධෘති", en: "Dhriti" },
  { si: "ශූල", en: "Shula" }, { si: "ගණ්ඩ", en: "Ganda" },
  { si: "වෘද්ධි", en: "Vriddhi" }, { si: "ධ්‍රැව", en: "Dhruva" },
  { si: "ව්‍යාඝාත", en: "Vyaghata" }, { si: "හර්ෂණ", en: "Harshana" },
  { si: "වජ්‍ර", en: "Vajra" }, { si: "සිද්ධි", en: "Siddhi" },
  { si: "ව්‍යතීපාත", en: "Vyatipata" }, { si: "වරියාන්", en: "Variyan" },
  { si: "පරිඝ", en: "Parigha" }, { si: "ශිව", en: "Shiva" },
  { si: "සිද්ධ", en: "Siddha" }, { si: "සාධ්‍ය", en: "Sadhya" },
  { si: "ශුභ", en: "Shubha" }, { si: "ශුක්ල", en: "Shukla" },
  { si: "බ්‍රහ්ම", en: "Brahma" }, { si: "ඉන්ද්‍ර", en: "Indra" },
  { si: "වෛධෘති", en: "Vaidhriti" }
];

export const KARANAS_11 = [
  { si: "බව", en: "Bava" },
  { si: "බාලව", en: "Balava" },
  { si: "කෞලව", en: "Kaulava" },
  { si: "තෛතිල", en: "Taitila" },
  { si: "ගරජ", en: "Garaja" },
  { si: "වණිජ", en: "Vanija" },
  { si: "විෂ්ටි (භද්‍රා)", en: "Vishti (Bhadra)" },
  { si: "ශකුනි", en: "Shakuni" },
  { si: "චතුෂ්පාද", en: "Chatushpada" },
  { si: "නාග", en: "Naga" },
  { si: "කිංස්තුඝ්න", en: "Kimstughna" }
];

export function karanaFromSlot(slot) {
  const s = Number(slot);
  if (!Number.isFinite(s) || s < 0 || s > 59) return { si: "—", en: "—" };
  if (s === 0) return KARANAS_11[10];
  if (s === 57) return KARANAS_11[7];
  if (s === 58) return KARANAS_11[8];
  if (s === 59) return KARANAS_11[9];
  return KARANAS_11[(s - 1) % 7];
}

export const DIGNITIES = {
  exalted: { si: "උච්ච", en: "Exalted", badgeClass: "dig-exalted" },
  moolatrikona: { si: "මූලත්‍රිකෝණ", en: "Moolatrikona", badgeClass: "dig-moola" },
  own: { si: "ස්වක්ෂේත්‍ර", en: "Own Sign", badgeClass: "dig-own" },
  friendly: { si: "මිත්‍ර", en: "Friendly", badgeClass: "dig-friend" },
  neutral: { si: "සම", en: "Neutral", badgeClass: "dig-neutral" },
  enemy: { si: "සතුරු", en: "Enemy", badgeClass: "dig-enemy" },
  debilitated: { si: "නීච", en: "Debilitated", badgeClass: "dig-debil" }
};

export const CHAPTER_LIST = [
  { num: 1, icon: "✦", si: "ආත්මයේ සැබෑ අරමුණ සහ ආත්මකාරක ග්‍රහයා", en: "Soul Purpose & Atmakaraka Blueprint", descSi: "ආත්මකාරක, අමාත්‍යකාරක, රාහු-කේතු කර්ම අක්ෂය සහ චන්ද්‍ර නැකැත් රහස", descEn: "Atmakaraka, Amatyakaraka, Rahu-Ketu karmic axis & lunar nakshatra mission" },
  { num: 2, icon: "◈", si: "ලග්න පෞරුෂය සහ ජීවිත ගමන", en: "Lagna Personality & Life Trajectory", descSi: "ලග්නාධිපති බලය, චන්ද්‍ර මනස, රවි අනන්‍යතාව සහ තීරණ ගැනීමේ රටාව", descEn: "Ascendant ruler strength, Moon emotional core, Sun identity & blind spots" },
  { num: 3, icon: "❖", si: "ග්‍රහ බල සහ උච්ච/නීච/ස්වක්ෂේත්‍ර විග්‍රහය", en: "Planetary Dignities & Strength Matrix", descSi: "නවග්‍රහ බල ප්‍රස්තාරය, වර්ගෝත්තම තත්ත්වය සහ එක් එක් ග්‍රහයාගේ සවිස්තර ඵලය", descEn: "Visual strength bar chart & complete breakdown of all 9 grahas" },
  { num: 4, icon: "♛", si: "රාජ යෝග, ධන යෝග සහ විශේෂ යෝග", en: "Raja Yogas, Dhana Yogas & Rare Combinations", descSi: "ගජකේශරී, පංචමහා පුරුෂ, ධර්ම-කර්මාධිපති සහ නීචභංග යෝග පරීක්ෂාව", descEn: "Verified detection of Gaja Kesari, Pancha Mahapurusha, Dhana & Neecha Bhanga yogas" },
  { num: 5, icon: "⚖", si: "වෘත්තීය, ආදායම් සහ ධන වාසනාව", en: "Career, Income & Wealth Architecture", descSi: "10, 2, 11 භාවයන් අනුව ගැළපෙන වෘත්තීන්, ව්‍යාපාර හැකියාව සහ ධන චක්‍ර", descEn: "10th/2nd/11th house analysis, ideal professions, business potential & wealth cycles" },
  { num: 6, icon: "♡", si: "නවාංශක රහස්, විවාහය සහ සහකරු/සහකාරිය", en: "Navamsha Secrets, Marriage & Partnership", descSi: "D9 නවාංශක ලග්නය, 7 වැනි භාවය, ශුක්‍ර-ගුරු බලය සහ යුගදිවියේ සමගිය", descEn: "D9 Lagna, 7th house dynamics, Venus/Jupiter significators & harmony windows" },
  { num: 7, icon: "✿", si: "සෞඛ්‍යය, ශක්තිය සහ මානසික සමබරතාව", en: "Vitality, Constitution & Mental Balance", descSi: "සාම්ප්‍රදායික ශාරීරික ප්‍රකෘතිය, ආතති පාලනය සහ සුවතා පුරුදු", descEn: "Traditional constitutional tendencies & holistic lifestyle habits" },
  { num: 8, icon: "◷", si: "වත්මන් මහා දශාව සහ අන්තර් දශා විග්‍රහය", en: "Active Mahadasha & Antardasha Timeline", descSi: "විංශෝත්තරී දශා කාලරේඛාව, වත්මන් දශා අවස්ථා සහ ප්‍රවේශම් විය යුතු කාල", descEn: "Visual lifetime Vimshottari timeline + deep reading of active planetary periods" },
  { num: 9, icon: "☽", si: "ඉදිරි වසර 2ක සවිස්තරාත්මක අනාවැකිය", en: "Next 2-Year (8-Quarter) Forecast", descSi: "ගුරු-ශනි-රාහු ගෝචරය සහ දශාව අනුව ඉදිරි කාර්තු 8 සඳහා තරු ශ්‍රේණිගත අනාවැකිය", descEn: "8-quarter astronomical transit & dasha forecast across career, finance & love" },
  { num: 10, icon: "△", si: "අපල, ඒරාෂ්ඨක සහ ග්‍රහ දෝෂ විමර්ශනය", en: "Sade Sati, Kuja Dosha & Karmic Cautions", descSi: "සෙනසුරු ඒරාෂ්ඨක වගුව, භෞම දෝෂ හා භංගවීම්, කාල සර්ප පරීක්ෂාව", descEn: "Complete Sade Sati phases, Kuja Dosha cancellation checks & Rahu-Ketu axis" },
  { num: 11, icon: "☸", si: "අතිප්‍රබල විශ්වීය ප්‍රතිකර්ම සහ මන්ත්‍ර කර්ම", en: "Traditional Sri Lankan Remedies & Mantras", descSi: "බෝධි පූජා, දානමය පින්කම්, නවග්‍රහ ගාථා, සුබ වර්ණ-දින සහ මැණික් උපදෙස්", descEn: "Bodhi Pooja, Dana, Sinhala Gathas, lucky colors/trees & responsible gem guidance" },
  { num: 12, icon: "✧", si: "දින 30 ක්‍රියාකාරී සැලැස්ම & සමාප්ති සටහන", en: "30-Day Action Plan & Blessing", descSi: "සති 4ක ප්‍රායෝගික පිරික්සුම් ලැයිස්තුව, සුබ අංක සහ පෞද්ගලික සටහන් පිටුව", descEn: "Printable 4-week checklist, auspicious numbers card & personal reflection sheet" }
];

export const UI_STRINGS = {
  si: {
    brandSub: "Daiva Blueprint • පිටු 20+ සිංහල ජ්‍යෝතිෂ වාර්තාව",
    savedReportsBtn: "මගේ පසුගිය වාර්තා",
    heroBadge: "100% නොමිලේ • අගුළු නැත • පෞද්ගලිකත්වය සුරකියි",
    heroTitle: "ඔබේ විශ්වීය දෛව සැලැස්ම හෙළි කරගන්න",
    heroSubtitle: "ශ්‍රී ලාංකික වෛදික ජ්‍යෝතිෂ්‍යයේ සැබෑ තාරකා විද්‍යාත්මක ගණනය කිරීම් මත පදනම්ව ලග්න, නවාංශක, රාජ යෝග, දශා සහ ඉදිරි වසර 2ක සම්පූර්ණ පිටු 22–26 A4 PDF වාර්තාව ක්ෂණිකව සාදාගන්න.",
    ctaPrimary: "මගේ වාර්තාව දැන්ම සාදන්න",
    ctaSample: "නිදර්ශන වාර්තාව බලන්න (Sample)",
    chaptersHeading: "සම්පූර්ණ PDF වාර්තාවේ අඩංගු රහස් පරිච්ඡේද 12",
    chaptersSub: "සියලුම පරිච්ඡේද කිසිදු සීමාවකින් තොරව සිංහලෙන් සහ ඉංග්‍රීසියෙන් විවෘත වේ.",
    wizardHeading: "ඔබේ ජන්ම තොරතුරු ඇතුළත් කරන්න",
    wizardSub: "සියලුම ගණනය කිරීම් ඔබගේ දුරකථනයේ/පරිගණකයේ පමණක් සිදුවේ — දත්ත කිසිදු සේවාදායකයකට නොයවයි.",
    modeATab: "උපන් විස්තර (ස්වයංක්‍රීය ගණනය)",
    modeBTab: "කේන්දර ඡායාරූප / අතින් ඇතුළත් කිරීම",
    step1Title: "1. පෞද්ගලික විස්තර",
    step2Title: "2. උපන් දිනය, වේලාව සහ ස්ථානය",
    step3Title: "3. වේලා කලාපය & අමතර සැකසුම්",
    fullNameLabel: "සම්පූර්ණ නම",
    fullNamePlaceholder: "උදා: කවිඳු පෙරේරා",
    genderLabel: "ස්ත්‍රී / පුරුෂ භාවය",
    genderMale: "පුරුෂ",
    genderFemale: "ස්ත්‍රී",
    dobLabel: "උපන් දිනය (1900 – 2099)",
    tobLabel: "උපන් වේලාව (පැය : මිනිත්තු)",
    unknownTimeLabel: "නිවැරදි උපන් වේලාව නොදනිමි (දහවල් 12:00 භාවිතා කරයි)",
    unknownTimeNotice: "සැලකිය යුතුයි: නිවැරදි උපන් වේලාව නොමැති නිසා දහවල් 12:00 පදනම් කරගෙන ගණනය කෙරේ. ලග්නය, නවාංශකය සහ දශා සීමාවන් වෙනස් විය හැකි බැවින් චන්ද්‍ර රාශිය හා ග්‍රහ පිහිටීම් මූලිකව සලකන්න.",
    birthPlaceLabel: "උපන් ස්ථානය (ශ්‍රී ලංකාවේ නගරය තෝරන්න හෝ සොයන්න)",
    birthPlaceSearchPlaceholder: "නගරයේ නම සොයන්න (උදා: Colombo / කොළඹ / Kandy)...",
    customCoordsOption: "වෙනත් ස්ථානයක් (අක්ෂාංශ / දේශාංශ ඇතුළත් කරන්න)",
    latLabel: "අක්ෂාංශ (Latitude °N)",
    lonLabel: "දේශාංශ (Longitude °E)",
    tzAppliedLabel: "යොදාගත් වේලා කලාපය:",
    tzOverrideToggle: "වේලා කලාපය අතින් වෙනස් කරන්න (උසස් භාවිතයට)",
    tzManualLabel: "UTC වෙනස (මිනිත්තු වලින් — උදා: 330 = +05:30, 360 = +06:00)",
    advancedAccordion: "අමතර ජ්‍යෝතිෂ සැකසුම් (රාහු / කේතු ගණනය)",
    nodeModeLabel: "රාහු / කේතු ගණන ක්‍රමය",
    nodeMean: "මධ්‍යම රාහු (Mean Node — සම්මත)",
    nodeTrue: "සත්‍ය රාහු (True Node)",
    photoSectionTitle: "කේන්දර පිටපත් ඡායාරූප අමුණන්න (අත්‍යවශ්‍ය නොවේ)",
    photoSectionHint: "ඔබගේ පවතින ලග්න හා නවාංශක කේන්දර ඡායාරූප PDF වාර්තාවේ 2 වැනි පිටුවට සෘජුවම එක් වේ (කිසිදු සේවාදායකයකට උඩුගත නොවේ).",
    lagnaPhotoLabel: "ලග්න කේන්දර ඡායාරූපය",
    navamsaPhotoLabel: "නවාංශක කේන්දර ඡායාරූපය",
    manualKotuTitle: "අතින් කොටු කේන්දරය සකසන්න (D1 ලග්න & D9 නවාංශක)",
    manualKotuHint: "ලග්න රාශිය තෝරා ග්‍රහයන් 9 දෙනා සිටින රාශි තෝරන්න. සියලුම පරිච්ඡේද 12 ඒ අනුව ස්වයංක්‍රීයව සැකසේ.",
    manualDashaNote: "විංශෝත්තරී දශා දින වකවානු නිවැරදිව ගණනය කිරීමට උපන් දිනය සහ වේලාව අවශ්‍ය වේ. ඔබ උපන් දිනය ලබා දුන්නොත් දශා වගුවද ස්වයංක්‍රීයව ගණනය වේ.",
    lagnaSignSelect: "ලග්න රාශිය (D1)",
    d9LagnaSignSelect: "නවාංශක ලග්නය (D9)",
    generateBtn: "මගේ දෛව සැලැස්ම ගණනය කරන්න",
    calculatingBtn: "තාරකා විද්‍යාත්මක ගණනය සිදුවෙමින් පවතී...",
    nextStepBtn: "ඊළඟ පියවර →",
    prevStepBtn: "← පෙර පියවර",
    previewHeading: "ඔබේ ජන්ම පත්‍ර සාරාංශය",
    openPdfBtn: "සම්පූර්ණ පිටු 20+ PDF වාර්තාව විවෘත කරන්න / Download PDF",
    exportJsonBtn: "වාර්තාව සුරකින්න (Export JSON)",
    importJsonBtn: "Restore JSON",
    copySummaryBtn: "Copy Summary (WhatsApp Text)",
    copiedToast: "සාරාංශය පිටපත් විය! (Copied)",
    kpiLagna: "ලග්නය",
    kpiRashi: "චන්ද්‍ර රාශිය",
    kpiNakshatra: "නැකත / පාදය",
    kpiPanchang: "තිථි / යෝග / කරණ",
    kpiDasha: "වත්මන් දශාව",
    kpiSadeSati: "සෙනසුරු ඒරාෂ්ඨකය",
    lagnaChartTitle: "ලග්න කේන්දරය (D1)",
    navamsaChartTitle: "නවාංශක කේන්දරය (D9)",
    planetTableTitle: "නවග්‍රහ පිහිටීම් සහ අංශක වගුව",
    strengthChartTitle: "ග්‍රහ බල ප්‍රස්තාරය",
    drawerTitle: "මගේ පසුගිය වාර්තා",
    drawerEmpty: "තවම සුරැකි වාර්තා නොමැත. ඔබ සාදන වාර්තා මෙහි ස්වයංක්‍රීයව සුරැකේ.",
    openPdfShort: "PDF විවෘත කරන්න",
    loadDashShort: "පෙන්වන්න",
    deleteShort: "මකන්න",
    disclaimerTitle: "වැදගත් දැනුම්දීම",
    disclaimerText: "මෙම වාර්තාව සාම්ප්‍රදායික ශ්‍රී ලාංකික සහ වෛදික ජ්‍යෝතිෂ්‍ය සිද්ධාන්ත මත පදනම් වූ සංස්කෘතික, ආධ්‍යාත්මික සහ පෞද්ගලික අවබෝධය සඳහා වන මගපෙන්වීමකි. මෙය කිසිදු ආකාරයක වෛද්‍ය, නීතිමය, මනෝවිද්‍යාත්මක හෝ සහතික කළ මූල්‍ය උපදෙසක් ලෙස නොසැලකිය යුතුය.",
    reportToolbarPrint: "PDF ලෙස සුරකින්න / Print (A4)",
    reportToolbarThemeParchment: "පත්ඉරු රන්වන් (Parchment)",
    reportToolbarThemeDark: "අඳුරු රන්වන් (Dark)",
    reportToolbarBack: "මුල් පිටුවට",
    reportToolbarHelp: "PDF Save කරගන්නේ කොහොමද?",
    noReportFound: "විවෘත කිරීමට වාර්තාවක් හමු නොවීය. කරුණාකර මුල් පිටුවෙන් නව වාර්තාවක් සාදන්න හෝ නිදර්ශන වාර්තාව පූරණය කරන්න.",
    loadSampleOnReport: "නිදර්ශන වාර්තාව මෙතැනින් පූරණය කරන්න"
  },
  en: {
    brandSub: "දෛව සැලැස්ම • 20+ Page Sri Lankan Vedic Report",
    savedReportsBtn: "Saved Reports",
    heroBadge: "100% Free • Zero Locks • Strictly Private In-Browser",
    heroTitle: "Reveal Your Complete Cosmic Daiva Blueprint",
    heroSubtitle: "Powered by genuine Lahiri sidereal astronomical calculations — generate your complete 22–26 page A4 PDF Vedic astrology report covering Lagna, Navamsha, Raja Yogas, Vimshottari Dasha & Next 2 Years.",
    ctaPrimary: "Generate My Report Now",
    ctaSample: "View Sample Report (Colombo)",
    chaptersHeading: "12 Sacred Chapters Inside Your 20+ Page PDF",
    chaptersSub: "Every single chapter is immediately unlocked in both Sinhala Unicode and English.",
    wizardHeading: "Enter Your Birth Details",
    wizardSub: "All astronomical calculations run 100% locally in your browser — zero server uploads.",
    modeATab: "Birth Details (Auto Calculation)",
    modeBTab: "Horoscope Photos / Manual Kotu Entry",
    step1Title: "1. Personal Details",
    step2Title: "2. Birth Date, Time & Place",
    step3Title: "3. Timezone & Optional Settings",
    fullNameLabel: "Full Name",
    fullNamePlaceholder: "e.g., Kavindu Perera",
    genderLabel: "Gender",
    genderMale: "Male",
    genderFemale: "Female",
    dobLabel: "Date of Birth (1900 – 2099)",
    tobLabel: "Birth Time (HH:MM)",
    unknownTimeLabel: "I do not know the exact birth time (uses 12:00 noon fallback)",
    unknownTimeNotice: "Accuracy Notice: Exact birth time is unknown; 12:00 noon is used as a fallback. Lagna, Navamsha, and exact Dasha boundaries may shift — prioritize Moon Rashi and planetary sign insights.",
    birthPlaceLabel: "Birth Place (Search Sri Lankan city or town)",
    birthPlaceSearchPlaceholder: "Search city (e.g., Colombo, Kandy, Galle, කොළඹ)...",
    customCoordsOption: "Custom Coordinates (Enter Lat / Lon)",
    latLabel: "Latitude (°N)",
    lonLabel: "Longitude (°E)",
    tzAppliedLabel: "Applied Timezone Offset:",
    tzOverrideToggle: "Manual UTC offset override (Advanced)",
    tzManualLabel: "UTC Offset in Minutes (e.g., 330 = +05:30, 360 = +06:00)",
    advancedAccordion: "Optional Astrology Settings (Rahu / Ketu Nodes)",
    nodeModeLabel: "Lunar Node Calculation",
    nodeMean: "Mean Node (Traditional Default)",
    nodeTrue: "True Node (Osculating)",
    photoSectionTitle: "Attach Existing Horoscope Photos (Optional)",
    photoSectionHint: "Your Lagna & Navamsha photos stay strictly in browser memory/sessionStorage and embed cleanly onto Page 2 of your PDF.",
    lagnaPhotoLabel: "Lagna Chart Photo",
    navamsaPhotoLabel: "Navamsha Chart Photo",
    manualKotuTitle: "Manual 12-Box Kotu Chart Entry (D1 & D9)",
    manualKotuHint: "Choose your Lagna sign and assign all 9 planets into their signs. All 12 chapters will compute dynamically.",
    manualDashaNote: "Note: Exact Vimshottari Dasha calendar dates require Date of Birth + Moon longitude/time. If you also enter your DOB below, Dasha dates will be computed automatically.",
    lagnaSignSelect: "Lagna Sign (D1)",
    d9LagnaSignSelect: "Navamsha Lagna (D9)",
    generateBtn: "Generate My Daiva Blueprint",
    calculatingBtn: "Computing astronomical ephemeris...",
    nextStepBtn: "Next Step →",
    prevStepBtn: "← Back",
    previewHeading: "Instant Birth Chart Preview",
    openPdfBtn: "Open Full 20+ Page PDF Report / Download PDF",
    exportJsonBtn: "Export JSON Backup",
    importJsonBtn: "Restore JSON",
    copySummaryBtn: "Copy Summary (WhatsApp Text)",
    copiedToast: "Summary copied to clipboard!",
    kpiLagna: "Lagna (Ascendant)",
    kpiRashi: "Moon Sign (Rashi)",
    kpiNakshatra: "Nakshatra & Pada",
    kpiPanchang: "Tithi / Yoga / Karana",
    kpiDasha: "Active Dasha",
    kpiSadeSati: "Sade Sati Status",
    lagnaChartTitle: "Lagna Chart (D1)",
    navamsaChartTitle: "Navamsha Chart (D9)",
    planetTableTitle: "Planetary Longitudes & Dignity Table",
    strengthChartTitle: "Planetary Strength Overview",
    drawerTitle: "Saved Reports",
    drawerEmpty: "No saved reports yet. Reports you generate are saved privately in your browser.",
    openPdfShort: "Open PDF",
    loadDashShort: "Load",
    deleteShort: "Delete",
    disclaimerTitle: "Important Disclaimer",
    disclaimerText: "This report offers traditional Sri Lankan and Vedic astrological insights for cultural, spiritual, and personal reflection. It is not medical, legal, psychological, or guaranteed financial advice.",
    reportToolbarPrint: "Download / Print PDF (A4)",
    reportToolbarThemeParchment: "Parchment & Gold",
    reportToolbarThemeDark: "Celestial Dark",
    reportToolbarBack: "Back to Dashboard",
    reportToolbarHelp: "How to Save as PDF?",
    noReportFound: "No active report was found. Please generate a chart from the main page or load the sample report.",
    loadSampleOnReport: "Load Sample Colombo Report"
  }
};

export function t(lang, key) {
  const dict = UI_STRINGS[lang] || UI_STRINGS.si;
  return dict[key] ?? UI_STRINGS.si[key] ?? key;
}

export function rashiName(idx, lang = "si") {
  const r = RASHIS[((idx % 12) + 12) % 12];
  return r ? (lang === "en" ? r.en : r.si) : "—";
}

export function planetName(key, lang = "si") {
  const p = PLANETS[key];
  return p ? (lang === "en" ? p.en : p.si) : key || "—";
}

export function nakshatraName(idx, lang = "si") {
  const n = NAKSHATRAS[((idx % 27) + 27) % 27];
  return n ? (lang === "en" ? n.en : n.si) : "—";
}
