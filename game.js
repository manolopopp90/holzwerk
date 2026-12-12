/* ==========================================================================
   Holzwerk – Schreinerspiel (v0.9 – Hauptmenü, mehrere Spielstände)
   Reines HTML5 + Canvas 2D, offline, Touch-first, isometrische Werkstatt
   ========================================================================== */

'use strict';

// ==========================================================================
// SPIELZEIT-FAKTOREN (SPEED = Prototyp-Tempo, TIME_SCALE = Verlängerung ×1.5)
// ==========================================================================
const SPEED = 2.5;
const TIME_SCALE = 1.5;

// Lieferzeiten (Basis-Sekunden × TIME_SCALE / SPEED)
const DELIVERY_BASE_TIME = {
  log: 60,
  panel: 60,
  supply: 30
};
const CUSTOMER_DELIVERY_BASE_TIME = 40;
const SUPPLY_LOW_THRESHOLD = 10;
const WORKER_NAME_MAX_LEN = 14;
const DIRECT_SALE_FACTOR = 0.60;

const LEGACY_STORAGE_KEY = 'holzwerk_spielstand_v1';
const SAVES_INDEX_KEY = 'holzwerk_saves';
const SAVE_KEY_PREFIX = 'holzwerk_save_';
const SOUND_STORAGE_KEY = 'holzwerk_sound_enabled_v1';
const SHOP_NAME_MAX_LEN = 24;
const DEFAULT_SHOP_NAME = 'Schreinerei Holzwurm';
const SHOP_NAME_SUGGESTIONS = [
  'Schreinerei Holzwurm',
  'Holzwerk Bergblick',
  'Alpen-Schreinerei',
  'Meister Hobel',
  'Tannen-Werkstatt',
  'Zirben-Zauber',
  'Eichen-Atelier',
  'Sägemühle Sonnenschein'
];

// Welt-Koordinaten im 16:9-Seitenverhältnis von assets/bg_werkstatt.jpg
const WORLD_W = 1344;
const WORLD_H = 756;

// ==========================================================================
// BILDER-MANIFEST & SPRITE-KONFIGURATION
// ==========================================================================
const ASSET_FILES = {
  bg_werkstatt: 'assets/bg_werkstatt.jpg',
  bg_werkstatt_2: 'assets/bg_werkstatt_2.jpg',
  bg_werkstatt_3: 'assets/bg_werkstatt_3.jpg',
  lastwagen: 'assets/lastwagen.png',
  lieferwagen: 'assets/lieferwagen.png',
  stamm: 'assets/stamm.png',
  stamm_eiche: 'assets/stamm_eiche.png',
  stamm_nuss: 'assets/stamm_nuss.png',
  brett_fichte: 'assets/brett_fichte.png',
  brett_eiche: 'assets/brett_eiche.png',
  brett_nuss: 'assets/brett_nuss.png',
  mat_leim: 'assets/mat_leim.png',
  mat_schrauben: 'assets/mat_schrauben.png',
  mat_duebel: 'assets/mat_duebel.png',
  schreiner: 'assets/schreiner.png',
  ma_lehrling_m: 'assets/ma_lehrling_m.png',
  ma_lehrling_w: 'assets/ma_lehrling_w.png',
  ma_jung_m: 'assets/ma_jung_m.png',
  ma_jung_w: 'assets/ma_jung_w.png',
  ma_meister_m: 'assets/ma_meister_m.png',
  ma_meister_w: 'assets/ma_meister_w.png',
  s1_handsaege: 'assets/s1_handsaege.png',
  s2_bandsaege: 'assets/s2_bandsaege.png',
  s3_blockbandsaege: 'assets/s3_blockbandsaege.png',
  t1_stapel: 'assets/t1_stapel.png',
  t2_trockner: 'assets/t2_trockner.png',
  h1_handhobel: 'assets/h1_handhobel.png',
  h2_hobelmaschine: 'assets/h2_hobelmaschine.png',
  m1_hobelbank: 'assets/m1_hobelbank.png',
  m2_tischfraese: 'assets/m2_tischfraese.png',
  m3_formatkreissaege: 'assets/m3_formatkreissaege.png',
  m4_cnc: 'assets/m4_cnc.png',
  moebel_schneidebrett: 'assets/moebel_schneidebrett.png',
  moebel_vogelhaus: 'assets/moebel_vogelhaus.png',
  moebel_hocker: 'assets/moebel_hocker.png',
  moebel_bank: 'assets/moebel_bank.png',
  moebel_tisch: 'assets/moebel_tisch.png',
  moebel_schrank: 'assets/moebel_schrank.png',
  moebel_kueche: 'assets/moebel_kueche.png',
  plattenlager: 'assets/plattenlager.png',
  platten: 'assets/platten.png',
  plattenfraese: 'assets/plattenfraese.png',
  lackieranlage: 'assets/lackieranlage.png',
  moebel_korpus: 'assets/moebel_korpus.png'
};

// Harmonische Grössen & Boden-Anker (y = Bodenkontakt-Mitte für Tiefensortierung)
const SPRITE_CONFIG = {
  stamm: { targetH: 112, anchorY: 0.84, shadowW: 118, shadowH: 38 },
  stamm_eiche: { targetH: 112, anchorY: 0.84, shadowW: 118, shadowH: 38 },
  stamm_nuss: { targetH: 112, anchorY: 0.84, shadowW: 118, shadowH: 38 },
  brett_fichte: { targetH: 64, anchorY: 0.86, shadowW: 56, shadowH: 18 },
  brett_eiche: { targetH: 64, anchorY: 0.86, shadowW: 56, shadowH: 18 },
  brett_nuss: { targetH: 64, anchorY: 0.86, shadowW: 56, shadowH: 18 },
  mat_leim: { targetH: 64, anchorY: 0.86, shadowW: 48, shadowH: 18 },
  mat_schrauben: { targetH: 64, anchorY: 0.86, shadowW: 52, shadowH: 18 },
  mat_duebel: { targetH: 64, anchorY: 0.86, shadowW: 52, shadowH: 18 },
  s1_handsaege: { targetH: 134, anchorY: 0.86, shadowW: 114, shadowH: 38 },
  s2_bandsaege: { targetH: 162, anchorY: 0.86, shadowW: 96, shadowH: 34 },
  s3_blockbandsaege: { targetW: 194, anchorY: 0.84, shadowW: 164, shadowH: 48 },
  t1_stapel: { targetH: 126, anchorY: 0.84, shadowW: 118, shadowH: 40 },
  t2_trockner: { targetH: 154, anchorY: 0.84, shadowW: 146, shadowH: 48 },
  h1_handhobel: { targetH: 124, anchorY: 0.84, shadowW: 126, shadowH: 42 },
  h2_hobelmaschine: { targetH: 140, anchorY: 0.84, shadowW: 144, shadowH: 46 },
  m1_hobelbank: { targetH: 134, anchorY: 0.84, shadowW: 130, shadowH: 42 },
  m2_tischfraese: { targetH: 148, anchorY: 0.84, shadowW: 130, shadowH: 44 },
  m3_formatkreissaege: { targetW: 194, anchorY: 0.84, shadowW: 166, shadowH: 48 },
  m4_cnc: { targetH: 150, anchorY: 0.84, shadowW: 154, shadowH: 50 },
  schreiner: { targetH: 114, anchorY: 0.93, shadowW: 48, shadowH: 18 },
  ma_lehrling_m: { targetH: 108, anchorY: 0.93, shadowW: 46, shadowH: 17 },
  ma_lehrling_w: { targetH: 108, anchorY: 0.93, shadowW: 46, shadowH: 17 },
  ma_jung_m: { targetH: 114, anchorY: 0.93, shadowW: 48, shadowH: 18 },
  ma_jung_w: { targetH: 114, anchorY: 0.93, shadowW: 48, shadowH: 18 },
  ma_meister_m: { targetH: 118, anchorY: 0.93, shadowW: 50, shadowH: 19 },
  ma_meister_w: { targetH: 118, anchorY: 0.93, shadowW: 50, shadowH: 19 },
  lastwagen: { targetH: 156, anchorY: 0.84, shadowW: 158, shadowH: 48 },
  lieferwagen: { targetH: 136, anchorY: 0.84, shadowW: 146, shadowH: 44 },
  moebel_schneidebrett: { targetH: 58, anchorY: 0.88, shadowW: 48, shadowH: 16 },
  moebel_vogelhaus: { targetH: 68, anchorY: 0.88, shadowW: 46, shadowH: 16 },
  moebel_hocker: { targetH: 64, anchorY: 0.88, shadowW: 46, shadowH: 16 },
  moebel_bank: { targetH: 66, anchorY: 0.86, shadowW: 66, shadowH: 20 },
  moebel_tisch: { targetH: 64, anchorY: 0.86, shadowW: 62, shadowH: 20 },
  moebel_schrank: { targetH: 78, anchorY: 0.88, shadowW: 48, shadowH: 18 },
  moebel_kueche: { targetH: 82, anchorY: 0.88, shadowW: 68, shadowH: 22 },
  plattenlager: { targetH: 142, anchorY: 0.85, shadowW: 124, shadowH: 42 },
  platten: { targetH: 74, anchorY: 0.85, shadowW: 82, shadowH: 26 },
  plattenfraese: { targetH: 152, anchorY: 0.86, shadowW: 118, shadowH: 40 },
  lackieranlage: { targetH: 156, anchorY: 0.85, shadowW: 138, shadowH: 46 },
  moebel_korpus: { targetH: 72, anchorY: 0.86, shadowW: 66, shadowH: 22 }
};

const IMAGES = {};
let assetsReady = false;

// ==========================================================================
// SPIELDATEN: MASCHINEN, MÖBEL, LEVEL, KUNDEN
// ==========================================================================
const MACHINES = {
  saw: {
    id: 'saw',
    title: 'Sägerei',
    actionVerb: 'Sägen',
    baseTime: 18,
    levels: [
      { level: 1, name: 'Handsäge', desc: 'Solide Handarbeit am Sägebock', factor: 1.0, cost: 0, reqLevel: 1, sprite: 's1_handsaege' },
      { level: 2, name: 'Bandsäge', desc: 'Sägt Stämme doppelt so schnell', factor: 0.5, cost: 400, reqLevel: 1, sprite: 's2_bandsaege' },
      { level: 3, name: 'Blockbandsäge', desc: 'Profi-Sägewerk für ganze Stämme', factor: 0.25, cost: 1500, reqLevel: 3, sprite: 's3_blockbandsaege' }
    ]
  },
  drying: {
    id: 'drying',
    title: 'Trocknungsplatz',
    actionVerb: 'Trocknen',
    baseTime: 28,
    levels: [
      { level: 1, name: 'Stapel in Werkstatt', desc: 'Lufttrocknung dauert lange', factor: 1.0, cost: 0, reqLevel: 1, sprite: 't1_stapel' },
      { level: 2, name: 'Trocknungsanlage', desc: 'Warme Trockenkammer – 5× schneller!', factor: 0.2, cost: 800, reqLevel: 2, sprite: 't2_trockner' }
    ]
  },
  planer: {
    id: 'planer',
    title: 'Hobelstation',
    actionVerb: 'Hobeln',
    baseTime: 16,
    levels: [
      { level: 1, name: 'Handhobel', desc: 'Feine Späne von Hand gehobelt', factor: 1.0, cost: 0, reqLevel: 1, sprite: 'h1_handhobel' },
      { level: 2, name: 'Hobelmaschine', desc: 'Abrichte-Dickenhobel für glatte Bretter', factor: 0.4, cost: 600, reqLevel: 2, sprite: 'h2_hobelmaschine' }
    ]
  },
  workbench: {
    id: 'workbench',
    title: 'Möbelwerkstatt',
    actionVerb: 'Möbel bauen',
    baseTime: 18,
    levels: [
      { level: 1, name: 'Handarbeit', desc: 'Hobelbank mit Stemmeisen und Hammer', factor: 1.0, cost: 0, reqLevel: 1, sprite: 'm1_hobelbank' },
      { level: 2, name: 'Tischfräse', desc: 'Präzise Kanten und Zapfen', factor: 0.6, cost: 500, reqLevel: 1, sprite: 'm2_tischfraese' },
      { level: 3, name: 'Formatkreissäge', desc: 'Schnelle, exakte Möbelzuschnitte', factor: 0.4, cost: 1200, reqLevel: 2, sprite: 'm3_formatkreissaege' },
      { level: 4, name: 'CNC-Fräse', desc: 'Hightech-Schreinerei in Rekordzeit', factor: 0.15, cost: 4000, reqLevel: 4, sprite: 'm4_cnc' }
    ]
  }
};

const WORKSHOPS = [
  {
    level: 1,
    name: 'Alte Holzwerkstatt',
    desc: 'Gemütliche Start-Werkstatt mit Platz für 1 Schreiner und Fichtenholz.',
    bgKey: 'bg_werkstatt',
    cost: 0,
    reqLevel: 1,
    maxWorkers: 2,
    speedBonusPct: 0,
    unlocksWood: 'fichte'
  },
  {
    level: 2,
    name: 'Erweiterte Werkstatt',
    desc: 'Mehr Platz, bis zu 3 Mitarbeitende, Eiche, Plattenmaterial & Lackieranlage frei, +10 % Tempo!',
    bgKey: 'bg_werkstatt_2',
    cost: 2500,
    reqLevel: 3,
    maxWorkers: 4,
    speedBonusPct: 10,
    unlocksWood: 'eiche'
  },
  {
    level: 3,
    name: 'Moderne Produktionshalle',
    desc: 'Riesige Halle, bis zu 5 Mitarbeitende, edler Nussbaum frei & alle Arbeiten +20 % schneller!',
    bgKey: 'bg_werkstatt_3',
    cost: 9000,
    reqLevel: 6,
    maxWorkers: 6,
    speedBonusPct: 20,
    unlocksWood: 'nuss'
  }
];

// ==========================================================================
// HOLZARTEN (v0.4)
// ==========================================================================
const WOOD_IDS = ['fichte', 'eiche', 'nuss'];

const WOOD_TYPES = {
  fichte: {
    id: 'fichte',
    name: 'Fichte',
    shortName: 'Fichte',
    reqWorkshop: 1,
    logPrice: 50,
    timeFactor: 1.0,
    valueFactor: 1.0,
    xpFactor: 1.0,
    logSprite: 'stamm',
    boardSprite: 'brett_fichte',
    color: '#efd199',
    borderColor: '#b88a44',
    textColor: '#5c3c0e',
    sawdustColors: ['#f2cf7e', '#e5be6a'],
    shavingColor: '#fae4b4',
    desc: 'Helles Nadelholz – leicht zu bearbeiten, ideal ab Start.'
  },
  eiche: {
    id: 'eiche',
    name: 'Eiche',
    shortName: 'Eiche',
    reqWorkshop: 2,
    logPrice: 150,
    timeFactor: 1.5,
    valueFactor: 2.5,
    xpFactor: 1.6,
    logSprite: 'stamm_eiche',
    boardSprite: 'brett_eiche',
    color: '#c48a3a',
    borderColor: '#7a4f16',
    textColor: '#fff8e8',
    sawdustColors: ['#c88e42', '#a87028'],
    shavingColor: '#dfb06a',
    desc: 'Goldbraunes Hartholz – dauert ×1.5, bringt ×2.5 Ertrag!'
  },
  nuss: {
    id: 'nuss',
    name: 'Nussbaum',
    shortName: 'Nuss',
    reqWorkshop: 3,
    logPrice: 350,
    timeFactor: 2.0,
    valueFactor: 5.0,
    xpFactor: 2.5,
    logSprite: 'stamm_nuss',
    boardSprite: 'brett_nuss',
    color: '#5c361e',
    borderColor: '#361c0c',
    textColor: '#fff6e6',
    sawdustColors: ['#7d4e2d', '#5d361c'],
    shavingColor: '#9c6c46',
    desc: 'Edles, dunkles Holz – dauert ×2.0, bringt ×5.0 Ertrag!'
  }
};

// ==========================================================================
// MITARBEITER-TYPEN & CH-VORNAMEN (v0.4 – ohne Farbfilter!)
// ==========================================================================
const WORKER_TYPE_IDS = ['lehrling', 'jung', 'meister'];

const WORKER_TYPES = {
  lehrling: {
    id: 'lehrling',
    name: 'Lehrling',
    shortName: 'Lehrling',
    cost: 400,
    timeFactor: 2.0,
    walkFactor: 0.78,
    badge: '🎓',
    desc: 'Günstig zum Einstieg – lernt noch und braucht doppelt so lange (×2.0).',
    sprites: { m: 'ma_lehrling_m', w: 'ma_lehrling_w' },
    trainTo: 'jung',
    trainCost: 900
  },
  jung: {
    id: 'jung',
    name: 'Jungschreiner',
    shortName: 'Jungschreiner',
    cost: 1200,
    timeFactor: 1.0,
    walkFactor: 1.0,
    badge: '⭐',
    desc: 'Zuverlässige Fachkraft mit normalem Arbeitstempo (×1.0).',
    sprites: { m: 'ma_jung_m', w: 'ma_jung_w' },
    trainTo: 'meister',
    trainCost: 3000
  },
  meister: {
    id: 'meister',
    name: 'Erfahrener Schreiner',
    shortName: 'Erfahren',
    cost: 4000,
    timeFactor: 0.5,
    walkFactor: 1.32,
    badge: '👑',
    desc: 'Meisterhaft und flink – erledigt jede Arbeit in halber Zeit (×0.5)!',
    sprites: { m: 'ma_meister_m', w: 'ma_meister_w' },
    trainTo: null,
    trainCost: 0
  }
};

const CH_FIRST_NAMES = {
  w: ['Lena', 'Nina', 'Sina', 'Rahel', 'Laura', 'Lea', 'Selina', 'Nadine', 'Noemi', 'Céline', 'Flavia', 'Aline', 'Mirjam', 'Sarina', 'Jana', 'Elena'],
  m: ['Reto', 'Lukas', 'Beat', 'Andrin', 'Fabian', 'Sandro', 'Nico', 'Severin', 'Simon', 'Marc', 'Janik', 'Timo', 'Cédric', 'Flurin', 'Dario', 'Gian']
};

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getWorkerTypeInfo(typeId) {
  return WORKER_TYPES[typeId] || WORKER_TYPES.jung;
}

function getWorkerSpriteKey(member) {
  if (!member) return 'schreiner';
  if (member.isStarter && member.type === 'jung') return 'schreiner';
  const wt = getWorkerTypeInfo(member.type);
  return wt.sprites[member.gender === 'w' ? 'w' : 'm'] || 'ma_jung_m';
}

function pickRandomChName(gender = 'w', excludeName = '') {
  const pool = CH_FIRST_NAMES[gender === 'm' ? 'm' : 'w'];
  const used = new Set((state && Array.isArray(state.team) ? state.team : []).map(m => m.name.toLowerCase()));
  if (excludeName) used.add(excludeName.toLowerCase());
  const avail = pool.filter(n => !used.has(n.toLowerCase()));
  const src = avail.length > 0 ? avail : pool;
  return src[Math.floor(Math.random() * src.length)];
}

function isWoodUnlocked(woodId) {
  const w = WOOD_TYPES[woodId];
  if (!w) return false;
  return (state ? state.workshopLevel : 1) >= w.reqWorkshop;
}

function getUnlockedWoods() {
  return WOOD_IDS.filter(isWoodUnlocked);
}

function createWoodStock(fichte = 0, eiche = 0, nuss = 0) {
  return { fichte, eiche, nuss };
}

function normalizeWoodStock(val) {
  if (typeof val === 'number' && Number.isFinite(val)) {
    return createWoodStock(Math.max(0, Math.floor(val)), 0, 0);
  }
  if (val && typeof val === 'object') {
    return createWoodStock(
      Math.max(0, Math.floor(Number(val.fichte) || 0)),
      Math.max(0, Math.floor(Number(val.eiche) || 0)),
      Math.max(0, Math.floor(Number(val.nuss) || 0))
    );
  }
  return createWoodStock();
}

function getWoodStockTotal(stockObj) {
  if (!stockObj || typeof stockObj !== 'object') return Number(stockObj) || 0;
  return (stockObj.fichte || 0) + (stockObj.eiche || 0) + (stockObj.nuss || 0);
}

function formatWoodItemName(key, woodId = 'fichte', plural = false) {
  if (PANEL_ITEM_KEYS.has(key)) {
    return plural ? (ITEM_PLURAL[key] || key) : (ITEM_LABELS[key] || key);
  }
  const w = WOOD_TYPES[woodId] || WOOD_TYPES.fichte;
  if (key === 'logs') {
    const base = woodId === 'fichte' ? 'Fichten' : woodId === 'eiche' ? 'Eichen' : 'Nussbaum';
    return base + (plural ? 'stämme' : 'stamm');
  }
  if (key === 'rough') {
    const base = woodId === 'fichte' ? 'Fichten' : woodId === 'eiche' ? 'Eichen' : 'Nussbaum';
    return `${base}-${plural ? 'Klotzbretter' : 'Klotzbrett'}`;
  }
  if (key === 'dried') {
    const base = woodId === 'fichte' ? 'Fichten' : woodId === 'eiche' ? 'Eichen' : 'Nussbaum';
    return plural ? `Trockene ${base}bretter` : `Trockenes ${base}brett`;
  }
  if (key === 'planed') {
    const base = woodId === 'fichte' ? 'Fichten' : woodId === 'eiche' ? 'Eichen' : 'Nussbaum';
    return plural ? `Gehobelte ${base}bretter` : `Gehobeltes ${base}brett`;
  }
  const map = {
    schneidebrett: {
      fichte: ['Fichten-Schneidebrett', 'Fichten-Schneidebretter'],
      eiche: ['Eichen-Schneidebrett', 'Eichen-Schneidebretter'],
      nuss: ['Nussbaum-Schneidebrett', 'Nussbaum-Schneidebretter']
    },
    vogelhaus: {
      fichte: ['Fichten-Vogelhaus', 'Fichten-Vogelhäuser'],
      eiche: ['Eichen-Vogelhaus', 'Eichen-Vogelhäuser'],
      nuss: ['Nussbaum-Vogelhaus', 'Nussbaum-Vogelhäuser']
    },
    hocker: {
      fichte: ['Fichten-Hocker', 'Fichten-Hocker'],
      eiche: ['Eichen-Hocker', 'Eichen-Hocker'],
      nuss: ['Nussbaum-Hocker', 'Nussbaum-Hocker']
    },
    bank: {
      fichte: ['Fichtenbank', 'Fichtenbänke'],
      eiche: ['Eichenbank', 'Eichenbänke'],
      nuss: ['Nussbaum-Bank', 'Nussbaum-Bänke']
    },
    tisch: {
      fichte: ['Fichtentisch', 'Fichtentische'],
      eiche: ['Eichentisch', 'Eichentische'],
      nuss: ['Nussbaum-Tisch', 'Nussbaum-Tische']
    },
    schrank: {
      fichte: ['Fichtenschrank', 'Fichtenschränke'],
      eiche: ['Eichenschrank', 'Eichenschränke'],
      nuss: ['Nussbaum-Schrank', 'Nussbaum-Schränke']
    },
    kueche: {
      fichte: ['Fichtenküche', 'Fichtenküchen'],
      eiche: ['Eichenküche', 'Eichenküchen'],
      nuss: ['Nussbaum-Küche', 'Nussbaum-Küchen']
    }
  };
  if (map[key] && map[key][woodId]) {
    return map[key][woodId][plural ? 1 : 0];
  }
  const fallback = plural ? (ITEM_PLURAL[key] || key) : (ITEM_LABELS[key] || key);
  return `${w.name}-${fallback}`;
}

// ==========================================================================
// KLEINMATERIAL (v0.6 – LEIM, SCHRAUBEN, DÜBEL)
// ==========================================================================
const SUPPLY_IDS = ['leim', 'schrauben', 'duebel'];

const SUPPLIES = {
  leim: {
    id: 'leim',
    name: 'Leim',
    unit: 'Einheiten',
    shortUnit: 'Einh.',
    packQty: 100,
    price: 60,
    startQty: 20,
    sprite: 'mat_leim',
    desc: 'Starker Holzleim für stabile Verbindungen (100 Einheiten pro Paket).'
  },
  schrauben: {
    id: 'schrauben',
    name: 'Schrauben',
    unit: 'Stk.',
    shortUnit: 'Stk.',
    packQty: 100,
    price: 40,
    startQty: 40,
    sprite: 'mat_schrauben',
    desc: 'Holzschrauben für Beschläge, Rückwände und Rahmen (100 Stk. pro Paket).'
  },
  duebel: {
    id: 'duebel',
    name: 'Dübel',
    unit: 'Stk.',
    shortUnit: 'Stk.',
    packQty: 100,
    price: 30,
    startQty: 30,
    sprite: 'mat_duebel',
    desc: 'Holzdübel für passgenaue, unsichtbare Verbindungen (100 Stk. pro Paket).'
  }
};

function canWorkerDeliver(workerOrMember) {
  return Boolean(workerOrMember && (workerOrMember.type === 'jung' || workerOrMember.type === 'meister'));
}

function getIncomingDeliveryDuration(kind) {
  const base = DELIVERY_BASE_TIME[kind] || 60;
  return Math.max(2, (base * TIME_SCALE) / SPEED);
}

function getCustomerDeliveryDuration(workerType) {
  const typeFactor = workerType === 'meister' ? 0.75 : 1.0;
  return Math.max(2, (CUSTOMER_DELIVERY_BASE_TIME * TIME_SCALE * typeFactor) / SPEED);
}

function getSupplyCount(supplyId) {
  if (!state || !state.inv || !state.inv.supplies) return 0;
  return Math.max(0, Math.floor(Number(state.inv.supplies[supplyId]) || 0));
}

function getMissingSupplies(reqSupplies) {
  const missing = [];
  if (!reqSupplies) return missing;
  for (const sId of SUPPLY_IDS) {
    const need = reqSupplies[sId] || 0;
    if (need <= 0) continue;
    const have = getSupplyCount(sId);
    if (have < need) {
      missing.push({ id: sId, name: SUPPLIES[sId].name, need, have, diff: need - have });
    }
  }
  return missing;
}

function consumeSupplies(reqSupplies) {
  if (!reqSupplies || !state.inv.supplies) return;
  for (const sId of SUPPLY_IDS) {
    const need = reqSupplies[sId] || 0;
    if (need > 0) {
      state.inv.supplies[sId] = Math.max(0, (state.inv.supplies[sId] || 0) - need);
    }
  }
}

const FURNITURE = [
  {
    id: 'schneidebrett', name: 'Schneidebrett', planedCost: 1, baseTime: 11, reqLevel: 1, value: 145, xp: 24,
    desc: 'Schönes Brett aus Massivholz', sprite: 'moebel_schneidebrett',
    supplies: { leim: 1, schrauben: 0, duebel: 0 }
  },
  {
    id: 'vogelhaus', name: 'Vogelhaus', planedCost: 1, baseTime: 14, reqLevel: 1, value: 165, xp: 28,
    desc: 'Gemütliches Häuschen für Meisen', sprite: 'moebel_vogelhaus',
    supplies: { leim: 1, schrauben: 4, duebel: 0 }
  },
  {
    id: 'hocker', name: 'Hocker', planedCost: 2, baseTime: 18, reqLevel: 1, value: 290, xp: 42,
    desc: 'Stabiler dreibeiniger Holzhocker', sprite: 'moebel_hocker',
    supplies: { leim: 2, schrauben: 0, duebel: 4 }
  },
  {
    id: 'bank', name: 'Sitzbank', planedCost: 3, baseTime: 24, reqLevel: 2, value: 470, xp: 65,
    desc: 'Gartenbank für den Dorfplatz', sprite: 'moebel_bank',
    supplies: { leim: 3, schrauben: 8, duebel: 6 }
  },
  {
    id: 'tisch', name: 'Esstisch', planedCost: 4, baseTime: 28, reqLevel: 2, value: 660, xp: 85,
    desc: 'Grosser Familientisch aus Massivholz', sprite: 'moebel_tisch',
    supplies: { leim: 4, schrauben: 8, duebel: 8 }
  },
  {
    id: 'schrank', name: 'Schrank', planedCost: 5, baseTime: 34, reqLevel: 3, value: 920, xp: 115,
    desc: 'Geräumiger Bauernschrank', sprite: 'moebel_schrank',
    supplies: { leim: 6, schrauben: 16, duebel: 12 }
  },
  {
    id: 'kueche', name: 'Küche', planedCost: 7, baseTime: 44, reqLevel: 4, value: 1580, xp: 185,
    desc: 'Massgeschneiderte Traumküche', sprite: 'moebel_kueche',
    supplies: { leim: 10, schrauben: 40, duebel: 20 }
  }
];

const FURNITURE_BY_ID = Object.fromEntries(FURNITURE.map(f => [f.id, f]));

// ==========================================================================
// PLATTENMATERIAL, PLATTENMÖBEL & LACKIERANLAGE (v0.5 – AB WERKSTATTSTUFE 2)
// ==========================================================================
const PANEL_PRICE = 120;
const PANEL_SAW_BASE_TIME = 18;
const CNC_PART_BASE_TIME = 52;
const LACQUER_BONUS_MONEY = 0.40; // +40 % Geld für lackierte Massivholzmöbel
const LACQUER_BONUS_XP = 0.20;    // +20 % XP für lackierte Massivholzmöbel

const BUILDING_IDS = ['panelYard', 'panelSaw', 'paintBooth'];

const BUILDINGS = {
  panelYard: {
    id: 'panelYard',
    name: 'Plattenlager',
    cost: 1500,
    reqWorkshop: 2,
    sprite: 'plattenlager',
    desc: 'Lagert grosse Holzplatten. Schaltet «Platten kaufen» (120 CHF/Paket) frei.'
  },
  panelSaw: {
    id: 'panelSaw',
    name: 'Plattenfräse',
    cost: 2000,
    reqWorkshop: 2,
    sprite: 'plattenfraese',
    desc: 'Schneidet Plattenpakete exakt zu Zuschnitten für die CNC-Bearbeitung.'
  },
  paintBooth: {
    id: 'paintBooth',
    name: 'Lackieranlage',
    cost: 2500,
    reqWorkshop: 2,
    sprite: 'lackieranlage',
    desc: 'Veredelt Massivholzmöbel mit Glanzlack: +40 % CHF & +20 % XP bei Aufträgen!'
  }
};

const PANEL_FURNITURE = [
  {
    id: 'sideboard',
    name: 'Sideboard',
    cncPartsCost: 2,
    baseTime: 48,
    reqLevel: 3,
    value: 850,
    xp: 120,
    desc: 'Modernes Sideboard aus präzisen CNC-Plattenteilen',
    sprite: 'moebel_korpus',
    supplies: { leim: 4, schrauben: 24, duebel: 16 }
  },
  {
    id: 'kuechenkorpus',
    name: 'Küchenkorpus',
    cncPartsCost: 3,
    baseTime: 66,
    reqLevel: 4,
    value: 1450,
    xp: 190,
    desc: 'Passgenauer Korpus für moderne Traumküchen',
    sprite: 'moebel_korpus',
    supplies: { leim: 4, schrauben: 24, duebel: 16 }
  },
  {
    id: 'einbauschrank',
    name: 'Einbauschrank',
    cncPartsCost: 4,
    baseTime: 84,
    reqLevel: 4,
    value: 2150,
    xp: 270,
    desc: 'Grosser Einbauschrank nach Mass – bringt Spitzenlohn!',
    sprite: 'moebel_korpus',
    supplies: { leim: 4, schrauben: 24, duebel: 16 }
  }
];

const PANEL_FURNITURE_BY_ID = Object.fromEntries(PANEL_FURNITURE.map(f => [f.id, f]));
const PANEL_ITEM_KEYS = new Set(['panels', 'panelCuts', 'cncParts', ...PANEL_FURNITURE.map(f => f.id)]);

function isPanelItem(key) {
  return PANEL_ITEM_KEYS.has(key);
}

function isStationBuilt(stationId) {
  if (!BUILDINGS[stationId]) return true;
  return Boolean(state && state.buildings && state.buildings[stationId]);
}

function isPanelChainUnlocked() {
  return Boolean(
    state &&
    state.workshopLevel >= 2 &&
    state.buildings &&
    state.buildings.panelYard &&
    state.buildings.panelSaw &&
    state.machines &&
    state.machines.workbench >= 4
  );
}

const ITEM_LABELS = {
  logs: 'Baumstamm',
  rough: 'Klotzbrett',
  dried: 'Trockenes Brett',
  planed: 'Gehobeltes Brett',
  panels: 'Plattenpaket',
  panelCuts: 'Zuschnitt',
  cncParts: 'CNC-Teil',
  schneidebrett: 'Schneidebrett',
  vogelhaus: 'Vogelhaus',
  hocker: 'Hocker',
  bank: 'Sitzbank',
  tisch: 'Esstisch',
  schrank: 'Schrank',
  kueche: 'Küche',
  sideboard: 'Sideboard',
  kuechenkorpus: 'Küchenkorpus',
  einbauschrank: 'Einbauschrank'
};

const ITEM_PLURAL = {
  logs: 'Baumstämme',
  rough: 'Klotzbretter',
  dried: 'Trockene Bretter',
  planed: 'Gehobelte Bretter',
  panels: 'Plattenpakete',
  panelCuts: 'Zuschnitte',
  cncParts: 'CNC-Teile',
  schneidebrett: 'Schneidebretter',
  vogelhaus: 'Vogelhäuser',
  hocker: 'Hocker',
  bank: 'Sitzbänke',
  tisch: 'Esstische',
  schrank: 'Schränke',
  kueche: 'Küchen',
  sideboard: 'Sideboards',
  kuechenkorpus: 'Küchenkorpusse',
  einbauschrank: 'Einbauschränke'
};

const LEVEL_XP = [0, 100, 260, 500, 860, 1350, 2000, 2800, 3800];

const CUSTOMERS = [
  { name: 'Bäuerin Vreni', title: 'Hof am Sonnenhang', color: '#d85b4b' },
  { name: 'Bäcker Hans', title: 'Dorfbäckerei', color: '#e2a336' },
  { name: 'Lehrerin Anna', title: 'Primarschule', color: '#4589c7' },
  { name: 'Wirt Köbi', title: 'Gasthof Linde', color: '#4c9e49' },
  { name: 'Förster Urs', title: 'Gemeindewald', color: '#7a5738' },
  { name: 'Gärtnerin Mia', title: 'Blumenladen', color: '#a8559b' }
];

// ==========================================================================
// STATIONEN & LAYOUTS PRO WERKSTATT-STUFE (WELT-KOORDINATEN 1344×756)
// Gleiche Perspektive, Tor immer hinten rechts; eigene Positionen pro Stufe
// ==========================================================================
const STATION_IDS = ['lumberyard', 'saw', 'drying', 'planer', 'workbench'];
const ALL_JOB_STATION_IDS = ['saw', 'drying', 'planer', 'workbench', 'panelSaw', 'paintBooth'];

const WORKSHOP_LAYOUTS = {
  1: {
    stations: {
      lumberyard: { id: 'lumberyard', name: 'Holzlager', x: 1020, y: 544, workX: 934, workY: 554, hitRadius: 84 },
      saw:        { id: 'saw', name: 'Sägerei', x: 756, y: 600, workX: 682, workY: 606, hitRadius: 88 },
      drying:     { id: 'drying', name: 'Trocknung', x: 575, y: 456, workX: 642, workY: 478, hitRadius: 88 },
      planer:     { id: 'planer', name: 'Hobelstation', x: 376, y: 536, workX: 462, workY: 548, hitRadius: 86 },
      workbench:  { id: 'workbench', name: 'Möbelwerkstatt', x: 552, y: 622, workX: 636, workY: 626, hitRadius: 92 }
    },
    hub: { x: 646, y: 542 },
    strollSpots: [
      { x: 622, y: 530 },
      { x: 688, y: 536 },
      { x: 596, y: 556 },
      { x: 716, y: 514 },
      { x: 516, y: 548 },
      { x: 672, y: 568 }
    ],
    furnitureDisplaySpot: { x: 452, y: 632 },
    // Untere (vordere) Fahrspur: Lieferanten-Lastwagen zum Holzlager
    truckOut: { x: 1152, y: 360 },
    truckStopDelivery: { x: 886, y: 496 },
    truckStopPickup: { x: 912, y: 482 },
    // Obere (hintere) Fahrspur: eigener Lieferwagen näher an der Rückwand neben dem Tor
    vanSpot: { x: 788, y: 376 },
    vanWorkSpot: { x: 716, y: 414 },
    vanOut: { x: 1062, y: 240 },
    gateClipPoly: [
      [0, 0],
      [834, 0],
      [834, 110],
      [1046, 184],
      [1028, 418],
      [1090, 472],
      [1344, 540],
      [1344, 756],
      [0, 756]
    ],
    extraMachineSpots: { saw: [], drying: [], planer: [], workbench: [] }
  },
  2: {
    stations: {
      lumberyard: { id: 'lumberyard', name: 'Holzlager', x: 1034, y: 536, workX: 948, workY: 546, hitRadius: 84 },
      panelYard:  { id: 'panelYard', name: 'Plattenlager', x: 918, y: 608, workX: 840, workY: 594, hitRadius: 82 },
      saw:        { id: 'saw', name: 'Sägerei', x: 746, y: 594, workX: 672, workY: 576, hitRadius: 88 },
      drying:     { id: 'drying', name: 'Trocknung', x: 618, y: 428, workX: 604, workY: 478, hitRadius: 86 },
      paintBooth: { id: 'paintBooth', name: 'Lackieranlage', x: 472, y: 456, workX: 542, workY: 482, hitRadius: 88 },
      planer:     { id: 'planer', name: 'Hobelstation', x: 336, y: 506, workX: 420, workY: 522, hitRadius: 84 },
      panelSaw:   { id: 'panelSaw', name: 'Plattenfräse', x: 392, y: 616, workX: 472, workY: 600, hitRadius: 84 },
      workbench:  { id: 'workbench', name: 'Möbelwerkstatt', x: 564, y: 650, workX: 636, workY: 614, hitRadius: 90 }
    },
    hub: { x: 642, y: 536 },
    strollSpots: [
      { x: 596, y: 522 },
      { x: 700, y: 524 },
      { x: 546, y: 552 },
      { x: 742, y: 508 },
      { x: 640, y: 562 },
      { x: 510, y: 526 }
    ],
    furnitureDisplaySpot: { x: 472, y: 658 },
    // Untere (vordere) Fahrspur: Lieferanten-Lastwagen
    truckOut: { x: 1176, y: 352 },
    truckStopDelivery: { x: 896, y: 492 },
    truckStopPickup: { x: 924, y: 478 },
    // Obere (hintere) Fahrspur: Lieferwagen
    vanSpot: { x: 802, y: 382 },
    vanWorkSpot: { x: 728, y: 422 },
    vanOut: { x: 1076, y: 246 },
    gateClipPoly: [
      [0, 0],
      [880, 0],
      [880, 152],
      [1052, 224],
      [1052, 424],
      [1140, 480],
      [1344, 540],
      [1344, 756],
      [0, 756]
    ],
    // Zusätzliche Stellplätze für freigeschaltete Vorgänger-Maschinen
    extraMachineSpots: {
      saw: [{ x: 816, y: 646 }],
      drying: [{ x: 576, y: 492 }],
      planer: [{ x: 266, y: 556 }],
      workbench: [{ x: 658, y: 676 }]
    }
  },
  3: {
    stations: {
      lumberyard: { id: 'lumberyard', name: 'Holzlager', x: 1068, y: 534, workX: 980, workY: 544, hitRadius: 88 },
      panelYard:  { id: 'panelYard', name: 'Plattenlager', x: 972, y: 604, workX: 890, workY: 590, hitRadius: 86 },
      saw:        { id: 'saw', name: 'Sägerei', x: 796, y: 574, workX: 720, workY: 562, hitRadius: 90 },
      drying:     { id: 'drying', name: 'Trocknung', x: 656, y: 424, workX: 642, workY: 474, hitRadius: 88 },
      paintBooth: { id: 'paintBooth', name: 'Lackieranlage', x: 498, y: 454, workX: 568, workY: 482, hitRadius: 90 },
      planer:     { id: 'planer', name: 'Hobelstation', x: 350, y: 506, workX: 438, workY: 520, hitRadius: 86 },
      panelSaw:   { id: 'panelSaw', name: 'Plattenfräse', x: 384, y: 616, workX: 472, workY: 604, hitRadius: 88 },
      workbench:  { id: 'workbench', name: 'Möbelwerkstatt', x: 610, y: 646, workX: 678, workY: 602, hitRadius: 94 }
    },
    hub: { x: 656, y: 530 },
    strollSpots: [
      { x: 606, y: 512 },
      { x: 718, y: 518 },
      { x: 558, y: 548 },
      { x: 762, y: 500 },
      { x: 668, y: 558 },
      { x: 515, y: 522 },
      { x: 816, y: 526 }
    ],
    furnitureDisplaySpot: { x: 488, y: 660 },
    // Untere (vordere) Fahrspur: Lieferanten-Lastwagen
    truckOut: { x: 1192, y: 354 },
    truckStopDelivery: { x: 918, y: 492 },
    truckStopPickup: { x: 946, y: 478 },
    // Obere (hintere) Fahrspur: Lieferwagen
    vanSpot: { x: 834, y: 386 },
    vanWorkSpot: { x: 758, y: 426 },
    vanOut: { x: 1104, y: 252 },
    gateClipPoly: [
      [0, 0],
      [900, 0],
      [900, 224],
      [1055, 276],
      [1055, 422],
      [1140, 470],
      [1344, 520],
      [1344, 756],
      [0, 756]
    ],
    // In der grossen Halle bleiben alle bisherigen Maschinen sichtbar in den gelben Zonen
    extraMachineSpots: {
      saw: [{ x: 868, y: 638 }, { x: 740, y: 636 }],
      drying: [{ x: 584, y: 474 }],
      planer: [{ x: 266, y: 556 }],
      workbench: [{ x: 710, y: 672 }, { x: 516, y: 576 }, { x: 474, y: 652 }]
    }
  }
};

function getWorkshopInfo(lvl) {
  const level = lvl != null ? lvl : (state ? state.workshopLevel : 1);
  return WORKSHOPS[Math.max(0, Math.min(WORKSHOPS.length - 1, level - 1))];
}

function getCurrentLayout(lvl) {
  const level = lvl != null ? lvl : (state ? state.workshopLevel : 1);
  return WORKSHOP_LAYOUTS[level] || WORKSHOP_LAYOUTS[1];
}

function smoothstep01(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function getActiveStationIds(lvl) {
  return Object.keys(getCurrentLayout(lvl).stations);
}

function getStation(stationId) {
  const curLayout = getCurrentLayout();
  const target = curLayout.stations[stationId];
  if (!target) return null;
  if (!workshopTransition) return target;
  const fromLayout = getCurrentLayout(workshopTransition.fromLevel);
  const src = fromLayout.stations[stationId];
  if (!src) return target;
  const blend = smoothstep01((workshopTransition.elapsed - 0.15) / 0.85);
  return {
    ...target,
    x: src.x + (target.x - src.x) * blend,
    y: src.y + (target.y - src.y) * blend,
    workX: src.workX + (target.workX - src.workX) * blend,
    workY: src.workY + (target.workY - src.workY) * blend
  };
}

function getWorkshopSpeedMultiplier() {
  const ws = getWorkshopInfo();
  return 1 + (ws.speedBonusPct || 0) / 100;
}

function getExtraMachineDrawList() {
  const layout = getCurrentLayout();
  const spotsMap = layout.extraMachineSpots;
  if (!spotsMap) return [];
  const items = [];
  for (const stationId of ['saw', 'drying', 'planer', 'workbench']) {
    const curLvl = state.machines[stationId] || 1;
    if (curLvl <= 1) continue;
    const spots = spotsMap[stationId] || [];
    const m = MACHINES[stationId];
    // Vorherige freigeschaltete Maschinenstufen absteigend anzeigen
    let spotIdx = 0;
    for (let lvl = curLvl - 1; lvl >= 1 && spotIdx < spots.length; lvl--) {
      const info = m.levels[lvl - 1];
      if (!info) continue;
      items.push({
        stationId,
        spriteKey: info.sprite,
        x: spots[spotIdx].x,
        y: spots[spotIdx].y,
        scale: 0.78
      });
      spotIdx += 1;
    }
  }
  return items;
}

// ==========================================================================
// AUDIO-SYSTEM: HINTERGRUNDMUSIK, GERÄUSCH-DATEIEN & PROZEDURALER SYNTH
// ==========================================================================
const MUSIC_FILE = 'assets/musik.mp3';
const MUSIC_STORAGE_KEY = 'holzwerk_musik_enabled_v1';
const MUSIC_BASE_VOLUME = 0.35;
const MUSIC_DUCK_VOLUME = 0.2;
const MUSIC_DUCK_DURATION = 1.0;
const MUSIC_FADE_IN_DURATION = 1.4;
const MUSIC_FADE_OUT_DURATION = 0.65;

const SFX_FILES = {
  lieferwagen: 'assets/sfx_lieferwagen.mp3',
  hupe: 'assets/sfx_hupe.mp3',
  lastwagen: 'assets/sfx_lastwagen.mp3',
  lieferung: 'assets/sfx_lieferung.mp3'
};

function readStoredMusicEnabled() {
  try {
    const raw = localStorage.getItem(MUSIC_STORAGE_KEY);
    if (raw === '0' || raw === 'false') return false;
    if (raw === '1' || raw === 'true') return true;
  } catch (_) {}
  return null;
}

function writeStoredMusicEnabled(enabled) {
  try {
    localStorage.setItem(MUSIC_STORAGE_KEY, enabled ? '1' : '0');
  } catch (_) {}
}

function readStoredSoundEnabled() {
  try {
    const raw = localStorage.getItem(SOUND_STORAGE_KEY);
    if (raw === '0' || raw === 'false') return false;
    if (raw === '1' || raw === 'true') return true;
  } catch (_) {}
  return null;
}

function writeStoredSoundEnabled(enabled) {
  try {
    localStorage.setItem(SOUND_STORAGE_KEY, enabled ? '1' : '0');
  } catch (_) {}
}

const Sound = {
  ctx: null,
  enabled: true,
  musicEnabled: true,
  musicAudio: null,
  musicVolume: 0,
  musicFadingOut: false,
  musicStarted: false,
  musicPlayPending: false,
  musicPausedByVisibility: false,
  duckTimer: 0,
  sfxPools: {},
  audioInitialized: false,

  initAudio() {
    if (this.audioInitialized) return;
    this.audioInitialized = true;
    try {
      const m = new Audio(MUSIC_FILE);
      m.loop = true;
      m.preload = 'auto';
      m.volume = 0;
      this.musicAudio = m;
    } catch (_) {
      this.musicAudio = null;
    }
    for (const [key, src] of Object.entries(SFX_FILES)) {
      try {
        const a = new Audio(src);
        a.preload = 'auto';
        this.sfxPools[key] = [a];
      } catch (_) {
        this.sfxPools[key] = [];
      }
    }
  },

  unlock(skipMusicStart = false) {
    this.initAudio();
    if (this.enabled) {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          try {
            this.ctx = new AC();
          } catch (_) {
            this.ctx = null;
          }
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }
    if (!skipMusicStart && this.musicEnabled) {
      this.ensureMusicPlaying();
    }
  },

  ensureMusicPlaying() {
    this.initAudio();
    if (!this.musicEnabled || !this.musicAudio || document.hidden) return;
    this.musicFadingOut = false;
    if (!this.musicAudio.paused) {
      this.musicStarted = true;
      return;
    }
    if (this.musicPlayPending) return;
    try {
      this.musicAudio.volume = Math.max(0, Math.min(1, this.musicVolume));
      const p = this.musicAudio.play();
      if (p && typeof p.then === 'function') {
        this.musicPlayPending = true;
        p.then(() => {
          this.musicPlayPending = false;
          this.musicStarted = true;
          if (!this.musicEnabled) {
            this.musicFadingOut = true;
          }
          if (typeof syncAudioButtonsUI === 'function') syncAudioButtonsUI();
        }).catch(() => {
          this.musicPlayPending = false;
        });
      } else {
        this.musicStarted = true;
        if (typeof syncAudioButtonsUI === 'function') syncAudioButtonsUI();
      }
    } catch (_) {
      this.musicPlayPending = false;
    }
  },

  setMusicEnabled(on) {
    this.initAudio();
    this.musicEnabled = Boolean(on);
    writeStoredMusicEnabled(this.musicEnabled);
    if (this.musicEnabled) {
      this.musicFadingOut = false;
      this.musicPausedByVisibility = false;
      this.ensureMusicPlaying();
    } else {
      this.musicPausedByVisibility = false;
      if (this.musicAudio && !this.musicAudio.paused) {
        this.musicFadingOut = true;
      } else {
        this.musicFadingOut = false;
        this.musicVolume = 0;
        if (this.musicAudio) {
          try { this.musicAudio.volume = 0; } catch (_) {}
        }
      }
    }
  },

  stopAllSfx() {
    this.duckTimer = 0;
    for (const pool of Object.values(this.sfxPools)) {
      for (const a of pool) {
        try {
          if (!a.paused) a.pause();
          a.currentTime = 0;
        } catch (_) {}
      }
    }
  },

  duckMusic(seconds = MUSIC_DUCK_DURATION) {
    if (!this.musicEnabled) return;
    this.duckTimer = Math.max(this.duckTimer, seconds);
  },

  update(dt) {
    if (this.duckTimer > 0) {
      this.duckTimer = Math.max(0, this.duckTimer - dt);
    }
    if (!this.musicAudio) return;

    if (this.musicFadingOut || !this.musicEnabled) {
      if (!this.musicAudio.paused) {
        const step = (MUSIC_BASE_VOLUME / MUSIC_FADE_OUT_DURATION) * dt;
        this.musicVolume = Math.max(0, this.musicVolume - step);
        try {
          this.musicAudio.volume = this.musicVolume;
        } catch (_) {}
        if (this.musicVolume <= 0.002) {
          this.musicVolume = 0;
          try {
            this.musicAudio.volume = 0;
            this.musicAudio.pause();
          } catch (_) {}
          this.musicFadingOut = false;
        }
      } else {
        this.musicFadingOut = false;
      }
      return;
    }

    if (!this.musicAudio.paused) {
      const target = this.duckTimer > 0 ? MUSIC_DUCK_VOLUME : MUSIC_BASE_VOLUME;
      if (this.musicVolume < target) {
        const rate = (this.musicVolume >= MUSIC_DUCK_VOLUME * 0.9)
          ? 0.42
          : (MUSIC_BASE_VOLUME / MUSIC_FADE_IN_DURATION);
        this.musicVolume = Math.min(target, this.musicVolume + rate * dt);
      } else if (this.musicVolume > target) {
        this.musicVolume = Math.max(target, this.musicVolume - 1.35 * dt);
      }
      try {
        this.musicAudio.volume = Math.max(0, Math.min(1, this.musicVolume));
      } catch (_) {}
    }
  },

  handleVisibilityChange() {
    if (!this.musicAudio) return;
    if (document.hidden) {
      if (!this.musicAudio.paused) {
        this.musicPausedByVisibility = true;
        try { this.musicAudio.pause(); } catch (_) {}
      }
    } else if (this.musicPausedByVisibility && this.musicEnabled) {
      this.musicPausedByVisibility = false;
      this.musicVolume = 0;
      this.ensureMusicPlaying();
    }
  },

  playSfx(key, volume = 0.78, duckSeconds = MUSIC_DUCK_DURATION) {
    if (!this.enabled) return false;
    const src = SFX_FILES[key];
    if (!src) return false;
    this.initAudio();
    if (duckSeconds > 0) {
      this.duckMusic(duckSeconds);
    }
    let pool = this.sfxPools[key];
    if (!pool) {
      pool = [];
      this.sfxPools[key] = pool;
    }
    let audio = pool.find(a => a.paused || a.ended);
    if (!audio) {
      if (pool.length < 4) {
        try {
          audio = new Audio(src);
          audio.preload = 'auto';
          pool.push(audio);
        } catch (_) {
          return false;
        }
      } else {
        audio = pool[0];
      }
    }
    try {
      audio.currentTime = 0;
      audio.volume = Math.max(0, Math.min(1, volume));
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
      return true;
    } catch (_) {
      return false;
    }
  },

  tone(freq, dur, type = 'triangle', vol = 0.08, delay = 0) {
    if (!this.enabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (_) {}
  },

  tap() { this.tone(420, 0.07, 'triangle', 0.06); },
  wood() {
    this.tone(240, 0.07, 'square', 0.04);
    this.tone(330, 0.09, 'triangle', 0.05, 0.05);
  },
  vanDrive(quieter = false) {
    this.playSfx('lieferwagen', quieter ? 0.42 : 0.78, MUSIC_DUCK_DURATION);
  },
  horn(volume = 0.72) {
    if (!this.playSfx('hupe', volume, MUSIC_DUCK_DURATION)) {
      this.tone(290, 0.11, 'sawtooth', 0.035, 0);
      this.tone(365, 0.14, 'sawtooth', 0.035, 0.11);
    }
  },
  truckHorn() {
    this.horn(0.72);
  },
  truckDrive(drivingOut = false) {
    this.playSfx('lastwagen', drivingOut ? 0.62 : 0.74, MUSIC_DUCK_DURATION);
  },
  deliveryChime(volume = 0.8) {
    if (!this.playSfx('lieferung', volume, MUSIC_DUCK_DURATION)) {
      this.coin();
    }
  },
  complete() {
    this.tone(523, 0.11, 'triangle', 0.08, 0);
    this.tone(659, 0.14, 'triangle', 0.08, 0.09);
  },
  coin() {
    this.tone(880, 0.09, 'sine', 0.08, 0);
    this.tone(1175, 0.15, 'sine', 0.08, 0.07);
    this.tone(1568, 0.18, 'sine', 0.06, 0.14);
  },
  upgrade() {
    if (this.enabled) this.duckMusic(MUSIC_DUCK_DURATION);
    this.tone(220, 0.08, 'square', 0.05, 0);
    this.tone(260, 0.08, 'square', 0.05, 0.14);
    this.tone(440, 0.1, 'triangle', 0.08, 0.34);
    this.tone(554, 0.1, 'triangle', 0.08, 0.42);
    this.tone(659, 0.12, 'triangle', 0.08, 0.50);
    this.tone(880, 0.24, 'triangle', 0.09, 0.58);
  },
  workshopUpgrade() {
    if (this.enabled) this.duckMusic(MUSIC_DUCK_DURATION);
    this.tone(196, 0.12, 'square', 0.05, 0);
    this.tone(246, 0.12, 'square', 0.05, 0.16);
    this.tone(294, 0.12, 'square', 0.05, 0.32);
    [523, 659, 784, 1046, 1318].forEach((f, i) => {
      this.tone(f, 0.22, 'triangle', 0.095, 0.48 + i * 0.09);
    });
  },
  levelUp() {
    if (this.enabled) this.duckMusic(MUSIC_DUCK_DURATION);
    [523, 659, 784, 1046].forEach((f, i) => {
      this.tone(f, 0.18, 'triangle', 0.09, i * 0.09);
    });
  },
  error() {
    this.tone(210, 0.12, 'sawtooth', 0.04, 0);
    this.tone(175, 0.15, 'sawtooth', 0.04, 0.09);
  }
};

// ==========================================================================
// SPIELZUSTAND & MEHRERE SPIELSTÄNDE (v0.9)
// ==========================================================================
let appMode = 'menu'; // 'menu' | 'playing'
let activeSaveId = null;

function sanitizeShopName(raw, fallback = DEFAULT_SHOP_NAME) {
  const cleaned = String(raw == null ? '' : raw).replace(/\s+/g, ' ').trim().slice(0, SHOP_NAME_MAX_LEN);
  return cleaned || fallback;
}

function getSaveStorageKey(id) {
  return SAVE_KEY_PREFIX + id;
}

function generateSaveId() {
  return 's_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

function createInitialState(shopName = DEFAULT_SHOP_NAME) {
  return {
    shopName: sanitizeShopName(shopName, DEFAULT_SHOP_NAME),
    money: 200,
    xp: 0,
    level: 1,
    nextOrderId: 4,
    nextWorkerId: 1,
    nextDeliveryId: 1,
    nextOutgoingId: 1,
    soundEnabled: Sound.enabled,
    musicEnabled: Sound.musicEnabled,
    stats: {
      logsBought: 0,
      panelsBought: 0,
      suppliesBought: 0,
      ordersCompleted: 0,
      directSales: 0,
      furnitureBuilt: 0,
      furnitureLacquered: 0,
      panelFurnitureBuilt: 0
    },
    inv: {
      logs: createWoodStock(),
      rough: createWoodStock(),
      dried: createWoodStock(),
      planed: createWoodStock(),
      panels: 0,
      panelCuts: 0,
      cncParts: 0,
      supplies: {
        leim: SUPPLIES.leim.startQty,
        schrauben: SUPPLIES.schrauben.startQty,
        duebel: SUPPLIES.duebel.startQty
      },
      furniture: {
        schneidebrett: createWoodStock(),
        vogelhaus: createWoodStock(),
        hocker: createWoodStock(),
        bank: createWoodStock(),
        tisch: createWoodStock(),
        schrank: createWoodStock(),
        kueche: createWoodStock()
      },
      lacqueredFurniture: {
        schneidebrett: createWoodStock(),
        vogelhaus: createWoodStock(),
        hocker: createWoodStock(),
        bank: createWoodStock(),
        tisch: createWoodStock(),
        schrank: createWoodStock(),
        kueche: createWoodStock()
      },
      panelFurniture: {
        sideboard: 0,
        kuechenkorpus: 0,
        einbauschrank: 0
      }
    },
    machines: {
      saw: 1,
      drying: 1,
      planer: 1,
      workbench: 1
    },
    buildings: {
      panelYard: false,
      panelSaw: false,
      paintBooth: false
    },
    workshopLevel: 1,
    team: [
      { id: 0, name: 'Sepp', type: 'jung', gender: 'm', isStarter: true }
    ],
    orders: [
      {
        id: 1,
        customerIndex: 0,
        items: [{ key: 'hocker', wood: 'fichte', qty: 1 }],
        rewardMoney: 320,
        rewardXp: 45
      },
      {
        id: 2,
        customerIndex: 1,
        items: [{ key: 'rough', wood: 'fichte', qty: 2 }],
        rewardMoney: 120,
        rewardXp: 22
      },
      {
        id: 3,
        customerIndex: 2,
        items: [{ key: 'schneidebrett', wood: 'fichte', qty: 1 }],
        rewardMoney: 185,
        rewardXp: 30
      }
    ],
    stationJobs: {
      saw: null,
      drying: null,
      planer: null,
      workbench: null,
      panelSaw: null,
      paintBooth: null
    },
    taskQueue: [],
    incomingDeliveries: [],
    outgoingDeliveries: []
  };
}

function normalizeLoadedState(parsed, fallbackShopName = 'Meine Schreinerei') {
  const fresh = createInitialState(fallbackShopName);
  if (!parsed || typeof parsed !== 'object') return fresh;

  const rawInv = parsed.inv || {};
  const rawFurn = (rawInv && rawInv.furniture) || {};
  const rawLacquered = (rawInv && rawInv.lacqueredFurniture) || {};
  const rawPanelFurn = (rawInv && rawInv.panelFurniture) || {};
  const rawSupplies = (rawInv && rawInv.supplies && typeof rawInv.supplies === 'object') ? rawInv.supplies : null;

  const migratedFurniture = {};
  const migratedLacquered = {};
  for (const f of FURNITURE) {
    migratedFurniture[f.id] = normalizeWoodStock(rawFurn[f.id]);
    migratedLacquered[f.id] = normalizeWoodStock(rawLacquered[f.id]);
  }
  const migratedPanelFurn = {};
  for (const pf of PANEL_FURNITURE) {
    migratedPanelFurn[pf.id] = Math.max(0, Math.floor(Number(rawPanelFurn[pf.id]) || 0));
  }
  const migratedSupplies = {
    leim: rawSupplies ? Math.max(0, Math.floor(Number(rawSupplies.leim) || 0)) : SUPPLIES.leim.startQty,
    schrauben: rawSupplies ? Math.max(0, Math.floor(Number(rawSupplies.schrauben) || 0)) : SUPPLIES.schrauben.startQty,
    duebel: rawSupplies ? Math.max(0, Math.floor(Number(rawSupplies.duebel) || 0)) : SUPPLIES.duebel.startQty
  };

  const rawBuildings = parsed.buildings || {};
  const merged = {
    ...fresh,
    ...parsed,
    shopName: sanitizeShopName(parsed.shopName, fallbackShopName),
    stats: { ...fresh.stats, ...(parsed.stats || {}) },
    inv: {
      logs: normalizeWoodStock(rawInv.logs),
      rough: normalizeWoodStock(rawInv.rough),
      dried: normalizeWoodStock(rawInv.dried),
      planed: normalizeWoodStock(rawInv.planed),
      panels: Math.max(0, Math.floor(Number(rawInv.panels) || 0)),
      panelCuts: Math.max(0, Math.floor(Number(rawInv.panelCuts) || 0)),
      cncParts: Math.max(0, Math.floor(Number(rawInv.cncParts) || 0)),
      supplies: migratedSupplies,
      furniture: migratedFurniture,
      lacqueredFurniture: migratedLacquered,
      panelFurniture: migratedPanelFurn
    },
    machines: { ...fresh.machines, ...(parsed.machines || {}) },
    buildings: {
      panelYard: Boolean(rawBuildings.panelYard),
      panelSaw: Boolean(rawBuildings.panelSaw),
      paintBooth: Boolean(rawBuildings.paintBooth)
    },
    stationJobs: { ...fresh.stationJobs, ...(parsed.stationJobs || {}) },
    incomingDeliveries: [],
    outgoingDeliveries: []
  };

  merged.workshopLevel = Math.max(1, Math.min(WORKSHOPS.length, Number(merged.workshopLevel) || 1));

  // Migration Mitarbeiter (v0.1–v0.3 workerCount -> v0.4 team als Jungschreiner, Mann)
  const legacyMaleNames = ['Sepp', 'Reto', 'Beat', 'Lukas', 'Nico'];
  if (Array.isArray(parsed.team) && parsed.team.length > 0) {
    merged.team = parsed.team.map((m, idx) => ({
      id: typeof m.id === 'number' ? m.id : idx,
      name: (typeof m.name === 'string' && m.name.trim()) ? m.name.trim().slice(0, WORKER_NAME_MAX_LEN) : (legacyMaleNames[idx] || `Schreiner ${idx + 1}`),
      type: WORKER_TYPES[m.type] ? m.type : 'jung',
      gender: m.gender === 'w' ? 'w' : 'm',
      isStarter: Boolean(m.isStarter || (idx === 0 && m.id === 0))
    }));
  } else {
    const legacyCount = Math.max(1, Math.min(6, Number(parsed.workerCount) || 1));
    merged.team = [];
    for (let i = 0; i < legacyCount; i++) {
      merged.team.push({
        id: i,
        name: legacyMaleNames[i] || `Schreiner ${i + 1}`,
        type: 'jung',
        gender: 'm',
        isStarter: i === 0
      });
    }
  }
  const maxWorkerId = merged.team.reduce((mx, m) => Math.max(mx, m.id), 0);
  merged.nextWorkerId = Math.max(Number(parsed.nextWorkerId) || 1, maxWorkerId + 1);
  delete merged.workerCount;

  // Migration laufender Station-Jobs (alte Jobs -> Fichte, neue v0.5 Stationen inklusive)
  merged.taskQueue = [];
  for (const stId of ALL_JOB_STATION_IDS) {
    const job = merged.stationJobs[stId];
    if (job) {
      if (job.wood !== 'platte' && (!job.wood || !WOOD_TYPES[job.wood])) {
        job.wood = isPanelItem(job.outputKey) ? 'platte' : 'fichte';
      }
      if (!job.baseDuration) {
        job.baseDuration = job.duration || 5;
      }
      if (stId === 'drying' && !job.baseLoadDuration) {
        job.baseLoadDuration = job.loadDuration || Math.max(0.7, (2.2 * TIME_SCALE) / SPEED);
      }
      if (stId === 'drying' && job.phase === 'drying') {
        job.workerId = null;
      } else {
        job.workerId = null;
        job.phase = 'queued';
        merged.taskQueue.push(stId);
      }
    }
  }

  // Migration Aufträge (alte Aufträge -> Fichte, Plattenartikel -> 'platte')
  if (!Array.isArray(merged.orders) || merged.orders.length < 3) {
    merged.orders = fresh.orders;
  } else {
    merged.orders = merged.orders.map(order => ({
      ...order,
      items: Array.isArray(order.items)
        ? order.items.map(it => ({
            key: it.key,
            wood: isPanelItem(it.key) ? 'platte' : (WOOD_TYPES[it.wood] ? it.wood : 'fichte'),
            qty: Math.max(1, Number(it.qty) || 1)
          }))
        : [{ key: 'hocker', wood: 'fichte', qty: 1 }]
    }));
  }

  // Migration eingehender Lieferungen («Unterwegs», v0.6)
  if (Array.isArray(parsed.incomingDeliveries)) {
    let maxDelId = 0;
    merged.incomingDeliveries = parsed.incomingDeliveries
      .filter(d => d && typeof d === 'object' && d.kind)
      .map((d, idx) => {
        const id = Number(d.id) || (idx + 1);
        maxDelId = Math.max(maxDelId, id);
        const dur = Math.max(1, Number(d.duration) || getIncomingDeliveryDuration(d.kind));
        const rem = d.arriving ? 0 : Math.max(0, Math.min(dur, Number(d.remaining) || 0));
        return {
          id,
          kind: d.kind,
          itemKey: d.itemKey || (d.kind === 'log' ? 'logs' : d.kind === 'panel' ? 'panels' : 'leim'),
          wood: d.wood || (d.kind === 'panel' ? 'platte' : d.kind === 'log' ? 'fichte' : null),
          qty: Math.max(1, Math.floor(Number(d.qty) || 1)),
          packs: Math.max(1, Math.floor(Number(d.packs) || 1)),
          label: typeof d.label === 'string' && d.label ? d.label : 'Lieferung',
          spriteKey: d.spriteKey || 'stamm',
          duration: dur,
          remaining: rem,
          arriving: false
        };
      });
    merged.nextDeliveryId = Math.max(Number(parsed.nextDeliveryId) || 1, maxDelId + 1);
  }

  // Migration laufender Kunden-Auslieferungen (v0.6)
  if (Array.isArray(parsed.outgoingDeliveries)) {
    const validTeamById = new Map(merged.team.map(m => [m.id, m]));
    let maxOutId = 0;
    merged.outgoingDeliveries = parsed.outgoingDeliveries
      .filter(d => d && typeof d === 'object' && Array.isArray(d.items))
      .map((d, idx) => {
        const id = Number(d.id) || (idx + 1);
        maxOutId = Math.max(maxOutId, id);
        const member = d.workerId != null ? validTeamById.get(d.workerId) : null;
        const validDriver = member && canWorkerDeliver(member);
        let status = d.status || 'waiting_worker';
        if (!validDriver || !['waiting_worker', 'walking_to_van', 'driving_out', 'delivering', 'returning'].includes(status)) {
          status = 'waiting_worker';
        }
        const dur = Math.max(2, Number(d.duration) || getCustomerDeliveryDuration(validDriver ? member.type : 'jung'));
        const rem = Math.max(0, Math.min(dur, Number(d.remaining) != null ? Number(d.remaining) : dur));
        return {
          id,
          orderId: Number(d.orderId) || 0,
          customerIndex: Number(d.customerIndex) || 0,
          items: d.items.map(it => ({
            key: it.key,
            wood: isPanelItem(it.key) ? 'platte' : (WOOD_TYPES[it.wood] ? it.wood : 'fichte'),
            qty: Math.max(1, Number(it.qty) || 1)
          })),
          rewardMoney: Math.max(0, Math.round(Number(d.rewardMoney) || 0)),
          bonusMoney: Math.max(0, Math.round(Number(d.bonusMoney) || 0)),
          rewardXp: Math.max(0, Math.round(Number(d.rewardXp) || 0)),
          bonusXp: Math.max(0, Math.round(Number(d.bonusXp) || 0)),
          lacquered: Boolean(d.lacquered),
          status,
          workerId: validDriver ? member.id : null,
          workerName: validDriver ? member.name : '',
          workerType: validDriver ? member.type : null,
          duration: dur,
          remaining: rem,
          vanProgress: status === 'delivering' ? 0 : (status === 'returning' ? Math.max(0, Math.min(1, Number(d.vanProgress) || 0)) : 1)
        };
      });
    merged.nextOutgoingId = Math.max(Number(parsed.nextOutgoingId) || 1, maxOutId + 1);
  }

  merged.soundEnabled = Sound.enabled;
  merged.musicEnabled = Sound.musicEnabled;
  return merged;
}

function buildSaveSummary(id, st, timestamp = Date.now()) {
  return {
    id: String(id),
    name: sanitizeShopName(st && st.shopName, 'Meine Schreinerei'),
    level: Math.max(1, Math.floor(Number(st && st.level) || 1)),
    money: Math.max(0, Math.round(Number(st && st.money) || 0)),
    workshopLevel: Math.max(1, Math.min(WORKSHOPS.length, Number(st && st.workshopLevel) || 1)),
    lastPlayed: Number(timestamp) || Date.now()
  };
}

function readSavesIndex() {
  try {
    const raw = localStorage.getItem(SAVES_INDEX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = [];
    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object' || !entry.id) continue;
      const id = String(entry.id);
      if (localStorage.getItem(getSaveStorageKey(id)) === null) continue;
      valid.push({
        id,
        name: sanitizeShopName(entry.name, 'Meine Schreinerei'),
        level: Math.max(1, Math.floor(Number(entry.level) || 1)),
        money: Math.max(0, Math.round(Number(entry.money) || 0)),
        workshopLevel: Math.max(1, Math.min(WORKSHOPS.length, Number(entry.workshopLevel) || 1)),
        lastPlayed: Number(entry.lastPlayed) || 0
      });
    }
    valid.sort((a, b) => b.lastPlayed - a.lastPlayed);
    return valid;
  } catch (_) {
    return [];
  }
}

function writeSavesIndex(list) {
  const sorted = Array.isArray(list) ? list.slice().sort((a, b) => b.lastPlayed - a.lastPlayed) : [];
  try {
    localStorage.setItem(SAVES_INDEX_KEY, JSON.stringify(sorted));
  } catch (_) {}
  return sorted;
}

function upsertSaveIndexEntry(entry) {
  const list = readSavesIndex().filter(item => item.id !== entry.id);
  list.push(entry);
  return writeSavesIndex(list);
}

function initGlobalAudioPrefs() {
  const storedMusic = readStoredMusicEnabled();
  if (storedMusic !== null) Sound.musicEnabled = storedMusic;
  const storedSound = readStoredSoundEnabled();
  if (storedSound !== null) Sound.enabled = storedSound;
}

function migrateLegacySaveIfNeeded() {
  try {
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return;

    // Globale Audio-Einstellungen aus altem Spielstand übernehmen, falls noch nicht separat gespeichert
    if (readStoredSoundEnabled() === null && typeof parsed.soundEnabled === 'boolean') {
      Sound.enabled = parsed.soundEnabled;
      writeStoredSoundEnabled(Sound.enabled);
    }
    if (readStoredMusicEnabled() === null && typeof parsed.musicEnabled === 'boolean') {
      Sound.musicEnabled = parsed.musicEnabled;
      writeStoredMusicEnabled(Sound.musicEnabled);
    }

    const migrated = normalizeLoadedState(parsed, 'Meine Schreinerei');
    const existing = readSavesIndex();
    const id = existing.some(s => s.id === 'legacy_v1') ? generateSaveId() : 'legacy_v1';
    localStorage.setItem(getSaveStorageKey(id), JSON.stringify(migrated));
    // Erst entfernen, wenn das neue Speicherobjekt sicher geschrieben wurde
    if (localStorage.getItem(getSaveStorageKey(id)) !== null) {
      upsertSaveIndexEntry(buildSaveSummary(id, migrated, Date.now()));
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    }
  } catch (_) {}
}

initGlobalAudioPrefs();
migrateLegacySaveIfNeeded();

let state = createInitialState(DEFAULT_SHOP_NAME);

let lastSaveAt = 0;
function saveState(force = false) {
  if (appMode !== 'playing' || !activeSaveId || !state) return false;
  const now = performance.now();
  if (!force && now - lastSaveAt < 900) return false;
  lastSaveAt = now;
  try {
    state.soundEnabled = Sound.enabled;
    state.musicEnabled = Sound.musicEnabled;
    localStorage.setItem(getSaveStorageKey(activeSaveId), JSON.stringify(state));
    upsertSaveIndexEntry(buildSaveSummary(activeSaveId, state, Date.now()));
    return true;
  } catch (_) {
    return false;
  }
}

function resetRuntimeEntities() {
  workers = [];
  particles = [];
  floatingTexts = [];
  tapRipples = [];
  trucks = [];
  flyingImages = [];
  upgradeAnims = {};
  workshopTransition = null;
  logPilePop = 0;
  panelPilePop = 0;
  recentOrderFurnitureIds = [];
  lastBuiltFurniture = { id: 'hocker', wood: 'fichte', lacquered: false };
  hoveredStationId = null;
}

function loadSaveSlot(saveId) {
  try {
    const raw = localStorage.getItem(getSaveStorageKey(saveId));
    if (!raw) {
      showToast('Spielstand konnte nicht gefunden werden.', 'warn');
      renderSavesList();
      refreshMenuHomeState();
      return false;
    }
    const parsed = JSON.parse(raw);
    const idxEntry = readSavesIndex().find(s => s.id === saveId);
    const fallbackName = idxEntry ? idxEntry.name : 'Meine Schreinerei';
    state = normalizeLoadedState(parsed, fallbackName);
    activeSaveId = saveId;
    enterGameSession();
    saveState(true);
    return true;
  } catch (_) {
    showToast('Spielstand konnte nicht geladen werden.', 'warn');
    return false;
  }
}

function createNewSaveSlot(shopName) {
  const cleanName = sanitizeShopName(shopName, DEFAULT_SHOP_NAME);
  const id = generateSaveId();
  state = createInitialState(cleanName);
  activeSaveId = id;
  enterGameSession();
  saveState(true);
  showToast(`Willkommen in «${state.shopName}»!`, 'good');
  return true;
}

function renameSaveSlot(saveId, newName) {
  const cleanName = sanitizeShopName(newName, '');
  if (!cleanName) return false;
  try {
    const key = getSaveStorageKey(saveId);
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        parsed.shopName = cleanName;
        localStorage.setItem(key, JSON.stringify(parsed));
      }
    }
    const list = readSavesIndex();
    const target = list.find(s => s.id === saveId);
    if (target) {
      target.name = cleanName;
      writeSavesIndex(list);
    }
    if (activeSaveId === saveId && state) {
      state.shopName = cleanName;
      updateHud();
    }
    return true;
  } catch (_) {
    return false;
  }
}

function deleteSaveSlot(saveId) {
  try {
    localStorage.removeItem(getSaveStorageKey(saveId));
  } catch (_) {}
  const list = readSavesIndex().filter(s => s.id !== saveId);
  writeSavesIndex(list);
  if (activeSaveId === saveId) {
    activeSaveId = null;
  }
  return true;
}

// ==========================================================================
// LAUFZEIT-OBJEKTE (FIGUREN, LASTWAGEN, UPGRADE-ANIMS, FLIEGBILDER, PARTIKEL)
// ==========================================================================
let workers = [];
let particles = [];
let floatingTexts = [];
let tapRipples = [];
let trucks = [];
let flyingImages = [];
let upgradeAnims = {}; // stationId -> { oldKey, newKey, elapsed, duration, swapped }
let workshopTransition = null; // { fromLevel, toLevel, fromBgKey, toBgKey, elapsed, duration, confettiBurstDone, title, bonusPct }
let logPilePop = 0; // kleine Sprung-Animation wenn der Lastwagen Stämme ablädt
let panelPilePop = 0; // kleine Sprung-Animation wenn der Lastwagen Platten ablädt
let lastBuiltFurniture = { id: 'hocker', wood: 'fichte', lacquered: false };
let hoveredStationId = null;
let openModal = null;

function syncWorkersWithState() {
  const layout = getCurrentLayout();
  const hub = layout.hub;
  const offsets = [
    { dx: -6, dy: 2 },
    { dx: 48, dy: -16 },
    { dx: -64, dy: 12 },
    { dx: 76, dy: 20 },
    { dx: -34, dy: -26 }
  ];

  const byId = new Map(workers.map(w => [w.id, w]));
  const nextWorkers = [];

  for (let i = 0; i < state.team.length; i++) {
    const member = state.team[i];
    const existing = byId.get(member.id);
    if (existing) {
      existing.name = member.name;
      existing.type = member.type;
      existing.gender = member.gender;
      existing.isStarter = Boolean(member.isStarter);
      existing.spriteKey = getWorkerSpriteKey(member);
      if (existing.deliveryId === undefined) existing.deliveryId = null;
      if (existing.inVan === undefined) existing.inVan = false;
      nextWorkers.push(existing);
    } else {
      const off = offsets[i % offsets.length];
      nextWorkers.push({
        id: member.id,
        name: member.name,
        type: member.type,
        gender: member.gender,
        isStarter: Boolean(member.isStarter),
        spriteKey: getWorkerSpriteKey(member),
        x: hub.x + off.dx,
        y: hub.y + off.dy,
        path: [],
        state: 'idle', // 'idle' | 'walking' | 'working' | 'strolling' | 'walking_to_van' | 'delivering'
        assignedStation: null,
        deliveryId: null,
        inVan: false,
        carryItem: null,
        facing: 1, // 1 = schaut nach rechts, -1 = gespiegelt nach links
        animTime: Math.random() * 10,
        idleTimer: 1.8 + Math.random() * 2.5,
        bubbleKey: null,
        bubbleWood: null
      });
    }
  }
  workers = nextWorkers;

  // Laufende Auslieferungen nach Reload wieder mit dem jeweiligen Mitarbeiter synchronisieren
  if (Array.isArray(state.outgoingDeliveries)) {
    for (const del of state.outgoingDeliveries) {
      if (del.workerId == null) continue;
      const w = workers.find(x => x.id === del.workerId);
      if (!w) {
        del.workerId = null;
        del.workerName = '';
        del.workerType = null;
        del.status = 'waiting_worker';
        continue;
      }
      w.deliveryId = del.id;
      w.assignedStation = null;
      if (del.status === 'driving_out' || del.status === 'delivering' || del.status === 'returning') {
        w.state = 'delivering';
        w.inVan = true;
        w.path = [];
        w.bubbleKey = null;
        w.x = layout.vanWorkSpot.x;
        w.y = layout.vanWorkSpot.y;
      } else if (del.status === 'walking_to_van') {
        w.state = 'walking_to_van';
        w.inVan = false;
        const firstItem = del.items[0] || { key: 'hocker', wood: 'fichte' };
        w.bubbleKey = getItemImageKey(firstItem.key, firstItem.wood || 'fichte');
        w.bubbleWood = firstItem.wood || 'fichte';
        w.bubbleLacquered = Boolean(del.lacquered);
        if (!w.path || w.path.length === 0) {
          w.path = buildPathTo(w.x, w.y, layout.vanWorkSpot.x, layout.vanWorkSpot.y);
        }
      }
    }
  }
}

// ==========================================================================
// BILDER-HILFSFUNKTIONEN & VORLADEN MIT LADEBALKEN
// ==========================================================================
function getItemImageKey(key, woodId = 'fichte') {
  if (SUPPLIES[key]) return SUPPLIES[key].sprite;
  if (key === 'panels' || key === 'panelCuts' || key === 'cncParts') return 'platten';
  if (PANEL_FURNITURE_BY_ID[key]) return PANEL_FURNITURE_BY_ID[key].sprite;
  const w = WOOD_TYPES[woodId] || WOOD_TYPES.fichte;
  if (key === 'logs') return w.logSprite;
  if (key === 'rough' || key === 'dried' || key === 'planed') return w.boardSprite;
  if (FURNITURE_BY_ID[key]) return FURNITURE_BY_ID[key].sprite;
  return 'moebel_hocker';
}

function getItemImagePath(key, woodId = 'fichte') {
  return ASSET_FILES[getItemImageKey(key, woodId)] || 'assets/moebel_hocker.png';
}

function getStationSpriteKey(stationId) {
  if (stationId === 'lumberyard') return 'stamm';
  if (BUILDINGS[stationId]) return BUILDINGS[stationId].sprite;
  const info = getMachineInfo(stationId);
  return info ? info.sprite : 'm1_hobelbank';
}

function getSpriteDrawSize(spriteKey) {
  const img = IMAGES[spriteKey];
  const cfg = SPRITE_CONFIG[spriteKey] || { targetH: 120, anchorY: 0.84, shadowW: 100, shadowH: 34 };
  const iw = (img && img.naturalWidth) ? img.naturalWidth : 512;
  const ih = (img && img.naturalHeight) ? img.naturalHeight : 512;
  const scale = cfg.targetH ? (cfg.targetH / ih) : (cfg.targetW / iw);
  return {
    w: iw * scale,
    h: ih * scale,
    anchorY: cfg.anchorY,
    shadowW: cfg.shadowW,
    shadowH: cfg.shadowH
  };
}

function preloadAssets(onDone) {
  const entries = Object.entries(ASSET_FILES);
  const total = entries.length;
  let loaded = 0;

  const fillEl = document.getElementById('loading-fill');
  const textEl = document.getElementById('loading-text');
  const screenEl = document.getElementById('loading-screen');

  function handleProgress() {
    loaded += 1;
    const pct = Math.min(100, Math.round((loaded / total) * 100));
    if (fillEl) fillEl.style.width = `${pct}%`;
    if (textEl) textEl.textContent = `${pct}%`;

    if (loaded >= total) {
      assetsReady = true;
      resizeCanvas();
      if (screenEl) {
        screenEl.classList.add('fade-out');
        setTimeout(() => screenEl.classList.add('hidden'), 360);
      }
      onDone();
    }
  }

  for (const [key, src] of entries) {
    const img = new Image();
    IMAGES[key] = img;
    img.onload = handleProgress;
    img.onerror = handleProgress;
    img.src = src;
  }
}

// ==========================================================================
// HILFSFUNKTIONEN: INVENTAR, DAUER, LEVEL, AUFTRÄGE
// ==========================================================================
function getMachineInfo(stationId) {
  const m = MACHINES[stationId];
  if (!m) return null;
  const lvl = state.machines[stationId] || 1;
  return m.levels[Math.min(lvl - 1, m.levels.length - 1)];
}

function getDuration(stationId, baseTimeOverride = null, woodId = 'fichte', workerTimeFactor = 1.0) {
  let base = baseTimeOverride;
  let machineFactor = 1.0;

  if (stationId === 'panelSaw') {
    base = base != null ? base : PANEL_SAW_BASE_TIME;
    machineFactor = 1.0;
  } else if (stationId === 'paintBooth') {
    base = base != null ? base : 22;
    machineFactor = 1.0;
  } else {
    const m = MACHINES[stationId];
    const info = getMachineInfo(stationId);
    base = base != null ? base : (m ? m.baseTime : 18);
    machineFactor = info ? info.factor : 1.0;
  }

  const woodFactor = woodId === 'platte' ? 1.0 : ((WOOD_TYPES[woodId] || WOOD_TYPES.fichte).timeFactor);
  return Math.max(0.6, (base * TIME_SCALE * machineFactor * woodFactor * workerTimeFactor) / (SPEED * getWorkshopSpeedMultiplier()));
}

function getPreviewWorkerTimeFactor() {
  if (!state || !Array.isArray(state.team) || state.team.length === 0) return 1.0;
  // Wenn freie Mitarbeitende in der Werkstatt sind, zeige den schnellsten freien; sonst gesamten Bestand
  const free = workers.filter(w => w.assignedStation === null && w.deliveryId === null && !w.inVan);
  const pool = free.length > 0 ? free : state.team;
  let best = Infinity;
  for (const m of pool) {
    const f = getWorkerTypeInfo(m.type).timeFactor;
    if (f < best) best = f;
  }
  return Number.isFinite(best) ? best : 1.0;
}

function formatSeconds(sec) {
  if (sec < 10) return sec.toFixed(1).replace('.', ',') + ' Sek.';
  return Math.round(sec) + ' Sek.';
}

function getUnlacqueredFurnitureCount(key, woodId = null) {
  const fStock = state.inv.furniture[key];
  if (!fStock) return 0;
  return woodId ? (fStock[woodId] || 0) : getWoodStockTotal(fStock);
}

function getLacqueredFurnitureCount(key, woodId = null) {
  const lStock = state.inv.lacqueredFurniture && state.inv.lacqueredFurniture[key];
  if (!lStock) return 0;
  return woodId ? (lStock[woodId] || 0) : getWoodStockTotal(lStock);
}

function getTotalLacqueredCount(woodId = null) {
  let sum = 0;
  for (const f of FURNITURE) {
    sum += getLacqueredFurnitureCount(f.id, woodId);
  }
  return sum;
}

function getTotalPanelFurnitureCount() {
  let sum = 0;
  for (const pf of PANEL_FURNITURE) {
    sum += (state.inv.panelFurniture && state.inv.panelFurniture[pf.id]) || 0;
  }
  return sum;
}

function getTotalFurnitureCount(woodId = null) {
  if (woodId === 'platte') return getTotalPanelFurnitureCount();
  let sum = 0;
  for (const f of FURNITURE) {
    sum += getUnlacqueredFurnitureCount(f.id, woodId) + getLacqueredFurnitureCount(f.id, woodId);
  }
  if (!woodId) {
    sum += getTotalPanelFurnitureCount();
  }
  return sum;
}

function getDisplayFurnitureInfo() {
  if (lastBuiltFurniture) {
    if (PANEL_FURNITURE_BY_ID[lastBuiltFurniture.id] && getItemCount(lastBuiltFurniture.id) > 0) {
      return { spriteKey: PANEL_FURNITURE_BY_ID[lastBuiltFurniture.id].sprite, wood: 'platte', lacquered: false };
    }
    if (FURNITURE_BY_ID[lastBuiltFurniture.id]) {
      const w = lastBuiltFurniture.wood || 'fichte';
      if (lastBuiltFurniture.lacquered && getLacqueredFurnitureCount(lastBuiltFurniture.id, w) > 0) {
        return { spriteKey: getItemImageKey(lastBuiltFurniture.id, w), wood: w, lacquered: true };
      }
      if (getItemCount(lastBuiltFurniture.id, w) > 0) {
        return {
          spriteKey: getItemImageKey(lastBuiltFurniture.id, w),
          wood: w,
          lacquered: getLacqueredFurnitureCount(lastBuiltFurniture.id, w) > 0
        };
      }
    }
  }
  for (let i = PANEL_FURNITURE.length - 1; i >= 0; i--) {
    if (getItemCount(PANEL_FURNITURE[i].id) > 0) {
      return { spriteKey: PANEL_FURNITURE[i].sprite, wood: 'platte', lacquered: false };
    }
  }
  for (let i = FURNITURE.length - 1; i >= 0; i--) {
    for (let j = WOOD_IDS.length - 1; j >= 0; j--) {
      const woodId = WOOD_IDS[j];
      if (getLacqueredFurnitureCount(FURNITURE[i].id, woodId) > 0) {
        return { spriteKey: FURNITURE[i].sprite, wood: woodId, lacquered: true };
      }
      if (getUnlacqueredFurnitureCount(FURNITURE[i].id, woodId) > 0) {
        return { spriteKey: FURNITURE[i].sprite, wood: woodId, lacquered: false };
      }
    }
  }
  return null;
}

function getItemCount(key, woodId = null) {
  if (key === 'panels' || key === 'panelCuts' || key === 'cncParts') {
    return state.inv[key] || 0;
  }
  if (PANEL_FURNITURE_BY_ID[key]) {
    return (state.inv.panelFurniture && state.inv.panelFurniture[key]) || 0;
  }
  if (key === 'logs' || key === 'rough' || key === 'dried' || key === 'planed') {
    const stock = state.inv[key];
    return woodId ? (stock[woodId] || 0) : getWoodStockTotal(stock);
  }
  if (FURNITURE_BY_ID[key]) {
    return getUnlacqueredFurnitureCount(key, woodId) + getLacqueredFurnitureCount(key, woodId);
  }
  return 0;
}

function getAvailableWoodsForInput(inputKey) {
  return WOOD_IDS.filter(w => getItemCount(inputKey, w) > 0);
}

function addItem(key, qty, woodId = 'fichte', isLacquered = false) {
  if (key === 'panels' || key === 'panelCuts' || key === 'cncParts') {
    state.inv[key] = (state.inv[key] || 0) + qty;
    flashInventorySlot(key);
    return;
  }
  if (PANEL_FURNITURE_BY_ID[key]) {
    state.inv.panelFurniture[key] = (state.inv.panelFurniture[key] || 0) + qty;
    lastBuiltFurniture = { id: key, wood: 'platte', lacquered: false };
    flashInventorySlot('furniture');
    return;
  }
  const w = WOOD_TYPES[woodId] ? woodId : 'fichte';
  if (key === 'logs' || key === 'rough' || key === 'dried' || key === 'planed') {
    state.inv[key][w] = (state.inv[key][w] || 0) + qty;
    flashInventorySlot(key);
  } else if (isLacquered) {
    if (!state.inv.lacqueredFurniture[key]) state.inv.lacqueredFurniture[key] = createWoodStock();
    state.inv.lacqueredFurniture[key][w] = (state.inv.lacqueredFurniture[key][w] || 0) + qty;
    lastBuiltFurniture = { id: key, wood: w, lacquered: true };
    flashInventorySlot('furniture');
  } else {
    if (!state.inv.furniture[key]) state.inv.furniture[key] = createWoodStock();
    state.inv.furniture[key][w] = (state.inv.furniture[key][w] || 0) + qty;
    lastBuiltFurniture = { id: key, wood: w, lacquered: false };
    flashInventorySlot('furniture');
  }
}

function removeItem(key, qty, woodId = 'fichte', preferLacquered = false) {
  if (key === 'panels' || key === 'panelCuts' || key === 'cncParts') {
    state.inv[key] = Math.max(0, (state.inv[key] || 0) - qty);
    return;
  }
  if (PANEL_FURNITURE_BY_ID[key]) {
    state.inv.panelFurniture[key] = Math.max(0, (state.inv.panelFurniture[key] || 0) - qty);
    return;
  }
  const w = WOOD_TYPES[woodId] ? woodId : 'fichte';
  if (key === 'logs' || key === 'rough' || key === 'dried' || key === 'planed') {
    state.inv[key][w] = Math.max(0, (state.inv[key][w] || 0) - qty);
    return;
  }
  if (FURNITURE_BY_ID[key]) {
    let rem = qty;
    if (preferLacquered && state.inv.lacqueredFurniture[key]) {
      const takeL = Math.min(rem, state.inv.lacqueredFurniture[key][w] || 0);
      state.inv.lacqueredFurniture[key][w] = Math.max(0, (state.inv.lacqueredFurniture[key][w] || 0) - takeL);
      rem -= takeL;
    }
    if (rem > 0 && state.inv.furniture[key]) {
      const takeU = Math.min(rem, state.inv.furniture[key][w] || 0);
      state.inv.furniture[key][w] = Math.max(0, (state.inv.furniture[key][w] || 0) - takeU);
      rem -= takeU;
    }
    if (rem > 0 && !preferLacquered && state.inv.lacqueredFurniture[key]) {
      const takeL2 = Math.min(rem, state.inv.lacqueredFurniture[key][w] || 0);
      state.inv.lacqueredFurniture[key][w] = Math.max(0, (state.inv.lacqueredFurniture[key][w] || 0) - takeL2);
    }
  }
}

function getXpForLevel(lvl) {
  if (lvl < LEVEL_XP.length) return LEVEL_XP[lvl];
  return LEVEL_XP[LEVEL_XP.length - 1] + (lvl - LEVEL_XP.length + 1) * 1100;
}

function addXp(amount) {
  state.xp += amount;
  let leveled = false;
  while (state.xp >= getXpForLevel(state.level)) {
    state.level += 1;
    leveled = true;
  }
  if (leveled) {
    Sound.levelUp();
    showToast(`Stufe ${state.level} erreicht! Neue Maschinen & Aufträge frei!`, 'good');
    const hub = getCurrentLayout().hub;
    addFloatingText(hub.x, hub.y - 90, `STUFE ${state.level}!`, '#ffe047', 30);
    for (let i = 0; i < 24; i++) {
      spawnParticle('sparkle', hub.x + (Math.random() - 0.5) * 180, hub.y - 40 + (Math.random() - 0.5) * 70);
    }
  }
}

function getOrderNormalizedReqs(order) {
  const agg = new Map();
  for (const req of (order.items || [])) {
    const isPanel = isPanelItem(req.key);
    const wood = isPanel ? 'platte' : (WOOD_TYPES[req.wood] ? req.wood : 'fichte');
    const id = `${req.key}::${wood}`;
    const prev = agg.get(id);
    if (prev) {
      prev.qty += Math.max(1, Number(req.qty) || 1);
    } else {
      agg.set(id, { key: req.key, wood, qty: Math.max(1, Number(req.qty) || 1) });
    }
  }
  return Array.from(agg.values());
}

function isOrderReady(order) {
  if (!order || !Array.isArray(order.items) || order.items.length === 0) return false;
  const reqs = getOrderNormalizedReqs(order);
  return reqs.every(req => getItemCount(req.key, req.wood) >= req.qty);
}

function getOrderMissingInfo(order) {
  const reqs = getOrderNormalizedReqs(order);
  const lines = [];
  for (const req of reqs) {
    const have = getItemCount(req.key, req.wood);
    if (have >= req.qty) continue;
    const miss = req.qty - have;
    const label = formatWoodItemName(req.key, req.wood, miss > 1);
    const isMassivFurn = Boolean(FURNITURE_BY_ID[req.key]);
    let line = `${miss}× ${label}`;
    if (isMassivFurn) {
      line += ', lackiert nicht nötig';
    }
    // Hinweis, falls der Spieler denselben Artikel in einer anderen Holzart auf Lager hat
    if (!isPanelItem(req.key)) {
      const otherWoods = WOOD_IDS.filter(wId => wId !== req.wood && getItemCount(req.key, wId) > 0);
      if (otherWoods.length > 0) {
        const parts = otherWoods.map(wId => {
          const c = getItemCount(req.key, wId);
          return `${c}× ${formatWoodItemName(req.key, wId, c > 1)}`;
        });
        line += ` (auf Lager hast du stattdessen ${parts.join(', ')})`;
      }
    }
    lines.push(line);
  }
  return {
    ready: lines.length === 0,
    lines,
    summaryText: lines.length > 0 ? `Es fehlt: ${lines.join(' · ')}` : ''
  };
}

function evaluateOrderBonus(order) {
  const unitMoney = { rough: 58, dried: 76, planed: 98, panelCuts: 125 };
  let hasMassivFurniture = false;
  let totalWeight = 0;
  let lacqueredWeight = 0;
  let lacqueredPiecesUsed = 0;
  let unlacqueredMassivAvailable = false;
  const itemDetails = [];

  for (const it of order.items) {
    const isPanel = isPanelItem(it.key);
    const woodId = isPanel ? 'platte' : (it.wood || 'fichte');
    const wInfo = isPanel ? null : (WOOD_TYPES[woodId] || WOOD_TYPES.fichte);
    let weight = 0;
    let usedLacq = 0;
    const isMassivFurn = Boolean(FURNITURE_BY_ID[it.key]);

    if (isMassivFurn) {
      hasMassivFurniture = true;
      weight = FURNITURE_BY_ID[it.key].value * wInfo.valueFactor * it.qty;
      const lacqHave = getLacqueredFurnitureCount(it.key, woodId);
      const unlacqHave = getUnlacqueredFurnitureCount(it.key, woodId);
      usedLacq = Math.min(it.qty, lacqHave);
      if (unlacqHave > 0 && usedLacq < it.qty) {
        unlacqueredMassivAvailable = true;
      }
      lacqueredPiecesUsed += usedLacq;
      lacqueredWeight += weight * (usedLacq / it.qty);
    } else if (PANEL_FURNITURE_BY_ID[it.key]) {
      weight = PANEL_FURNITURE_BY_ID[it.key].value * it.qty;
    } else {
      weight = (unitMoney[it.key] || 60) * (wInfo ? wInfo.valueFactor : 1.0) * it.qty;
    }
    totalWeight += weight;
    itemDetails.push({ key: it.key, wood: woodId, qty: it.qty, isMassivFurn, usedLacq });
  }

  let bonusMoney = 0;
  let bonusXp = 0;
  if (lacqueredPiecesUsed > 0 && totalWeight > 0) {
    const ratio = lacqueredWeight / totalWeight;
    bonusMoney = Math.max(5, Math.round((order.rewardMoney * LACQUER_BONUS_MONEY * ratio) / 5) * 5);
    bonusXp = Math.max(2, Math.round(order.rewardXp * LACQUER_BONUS_XP * ratio));
  }

  return {
    hasMassivFurniture,
    lacqueredPiecesUsed,
    unlacqueredMassivAvailable,
    bonusMoney,
    bonusXp,
    totalMoney: order.rewardMoney + bonusMoney,
    totalXp: order.rewardXp + bonusXp,
    itemDetails
  };
}

function countReadyOrders() {
  return state.orders.filter(isOrderReady).length;
}

function hasAffordableUpgrade() {
  const nextWs = WORKSHOPS[state.workshopLevel] || null;
  if (nextWs && state.level >= nextWs.reqLevel && state.money >= nextWs.cost) {
    return true;
  }
  for (const bId of BUILDING_IDS) {
    const b = BUILDINGS[bId];
    if (!state.buildings[bId] && state.workshopLevel >= b.reqWorkshop && state.money >= b.cost) {
      return true;
    }
  }
  for (const id of Object.keys(MACHINES)) {
    const m = MACHINES[id];
    const cur = state.machines[id];
    if (cur < m.levels.length) {
      const next = m.levels[cur];
      if (state.level >= next.reqLevel && state.money >= next.cost) return true;
    }
  }
  const ws = getWorkshopInfo();
  if (state.team.length < ws.maxWorkers && state.money >= WORKER_TYPES.lehrling.cost) {
    return true;
  }
  for (const member of state.team) {
    const wt = getWorkerTypeInfo(member.type);
    if (wt.trainTo && state.money >= wt.trainCost) {
      return true;
    }
  }
  return false;
}

function checkSoftlockRescue() {
  const hasAnyResources =
    getItemCount('logs') > 0 ||
    getItemCount('rough') > 0 ||
    getItemCount('dried') > 0 ||
    getItemCount('planed') > 0 ||
    getItemCount('panels') > 0 ||
    getItemCount('panelCuts') > 0 ||
    getItemCount('cncParts') > 0 ||
    getTotalFurnitureCount() > 0;
  const hasAnyJobs = Object.values(state.stationJobs).some(Boolean);
  const hasDeliveries =
    (state.incomingDeliveries && state.incomingDeliveries.length > 0) ||
    (state.outgoingDeliveries && state.outgoingDeliveries.length > 0);
  const fichtePrice = WOOD_TYPES.fichte.logPrice;
  if (state.money < fichtePrice && !hasAnyResources && !hasAnyJobs && !hasDeliveries) {
    state.money += fichtePrice;
    showToast(`Förster Urs schenkt dir ${fichtePrice} CHF Holz-Zuschuss!`, 'good');
    updateHud();
    saveState(true);
    return;
  }
  // Falls Kleinmaterial fehlt und kein Geld für ein Paket vorhanden ist (und nichts läuft/fertig ist)
  if (!hasAnyJobs && !hasDeliveries && countReadyOrders() === 0 && state.money < SUPPLIES.leim.price) {
    const lowLeim = getSupplyCount('leim') < 1;
    const lowSchr = getSupplyCount('schrauben') < 4;
    const lowDueb = getSupplyCount('duebel') < 4;
    if ((lowLeim || lowSchr || lowDueb) && getItemCount('planed') > 0 && getTotalFurnitureCount() === 0 && getItemCount('rough') === 0 && getItemCount('dried') === 0) {
      state.money += SUPPLIES.leim.price;
      showToast(`Förster Urs schenkt dir ${SUPPLIES.leim.price} CHF für Kleinmaterial!`, 'good');
      updateHud();
      saveState(true);
    }
  }
}

function getInFlightDeliveryLogs(woodId = null) {
  // Seit v0.6 werden bestellte Stämme erst beim Abladen ins Lager gebucht
  return 0;
}

function getInFlightDeliveryPanels() {
  // Seit v0.6 werden bestellte Platten erst beim Abladen ins Lager gebucht
  return 0;
}

function getIncomingCountFor(kind, itemKey = null, woodId = null) {
  let sum = 0;
  for (const d of (state.incomingDeliveries || [])) {
    if (d.kind !== kind) continue;
    if (itemKey && d.itemKey !== itemKey) continue;
    if (woodId && d.wood !== woodId) continue;
    sum += d.qty;
  }
  return sum;
}

// ==========================================================================
// DIREKTVERKAUF IM LAGER (OHNE AUFTRAG, 60 % DES AUFTRAGSPREISES) & BESTANDS-CHECK
// ==========================================================================
const DIRECT_SALE_UNIT_ORDER_VALUES = {
  logs: 45,
  rough: 58,
  dried: 76,
  planed: 98,
  panels: 105,
  panelCuts: 125,
  cncParts: 185
};

function getDirectSalePrice(key, woodId = 'fichte', lacquered = false) {
  let orderValue = 0;
  if (PANEL_FURNITURE_BY_ID[key]) {
    orderValue = PANEL_FURNITURE_BY_ID[key].value * 1.1;
  } else if (isPanelItem(key)) {
    orderValue = (DIRECT_SALE_UNIT_ORDER_VALUES[key] || 100) * 1.1;
  } else {
    const wInfo = WOOD_TYPES[woodId] || WOOD_TYPES.fichte;
    if (FURNITURE_BY_ID[key]) {
      orderValue = FURNITURE_BY_ID[key].value * wInfo.valueFactor * 1.1;
      if (lacquered) {
        orderValue *= (1 + LACQUER_BONUS_MONEY);
      }
    } else {
      orderValue = (DIRECT_SALE_UNIT_ORDER_VALUES[key] || 50) * wInfo.valueFactor * 1.1;
    }
  }
  return Math.max(5, Math.round((orderValue * DIRECT_SALE_FACTOR) / 5) * 5);
}

function getOrderedQtyMap(excludeOrderId = null) {
  const map = new Map();
  for (const order of (state && Array.isArray(state.orders) ? state.orders : [])) {
    if (excludeOrderId != null && order.id === excludeOrderId) continue;
    for (const req of (order.items || [])) {
      const wood = isPanelItem(req.key) ? 'platte' : (WOOD_TYPES[req.wood] ? req.wood : 'fichte');
      const id = `${req.key}::${wood}`;
      map.set(id, (map.get(id) || 0) + Math.max(1, Number(req.qty) || 1));
    }
  }
  return map;
}

function getUnorderedStockFurniture(excludeOrderId = null) {
  const orderedMap = getOrderedQtyMap(excludeOrderId);
  const results = [];

  for (const f of FURNITURE) {
    for (const wId of WOOD_IDS) {
      const have = getItemCount(f.id, wId);
      if (have <= 0) continue;
      const ordered = orderedMap.get(`${f.id}::${wId}`) || 0;
      const surplus = have - ordered;
      if (surplus > 0) {
        results.push({
          key: f.id,
          wood: wId,
          qty: surplus,
          totalHave: have,
          label: formatWoodItemName(f.id, wId, surplus > 1)
        });
      }
    }
  }

  for (const pf of PANEL_FURNITURE) {
    const have = getItemCount(pf.id);
    if (have <= 0) continue;
    const ordered = orderedMap.get(`${pf.id}::platte`) || 0;
    const surplus = have - ordered;
    if (surplus > 0) {
      results.push({
        key: pf.id,
        wood: 'platte',
        qty: surplus,
        totalHave: have,
        label: formatWoodItemName(pf.id, 'platte', surplus > 1)
      });
    }
  }

  return results;
}

function removeExactStockItem(key, qty, woodId = 'fichte', lacquered = false) {
  if (key === 'panels' || key === 'panelCuts' || key === 'cncParts') {
    state.inv[key] = Math.max(0, (state.inv[key] || 0) - qty);
    return;
  }
  if (PANEL_FURNITURE_BY_ID[key]) {
    state.inv.panelFurniture[key] = Math.max(0, (state.inv.panelFurniture[key] || 0) - qty);
    return;
  }
  const w = WOOD_TYPES[woodId] ? woodId : 'fichte';
  if (key === 'logs' || key === 'rough' || key === 'dried' || key === 'planed') {
    state.inv[key][w] = Math.max(0, (state.inv[key][w] || 0) - qty);
    return;
  }
  if (FURNITURE_BY_ID[key]) {
    if (lacquered) {
      if (state.inv.lacqueredFurniture[key]) {
        state.inv.lacqueredFurniture[key][w] = Math.max(0, (state.inv.lacqueredFurniture[key][w] || 0) - qty);
      }
    } else if (state.inv.furniture[key]) {
      state.inv.furniture[key][w] = Math.max(0, (state.inv.furniture[key][w] || 0) - qty);
    }
  }
}

function sellStockItem(key, woodId = 'fichte', lacquered = false) {
  Sound.unlock();
  const isPanel = isPanelItem(key);
  const wId = isPanel ? 'platte' : (WOOD_TYPES[woodId] ? woodId : 'fichte');
  let avail = 0;
  if (FURNITURE_BY_ID[key]) {
    avail = lacquered ? getLacqueredFurnitureCount(key, wId) : getUnlacqueredFurnitureCount(key, wId);
  } else {
    avail = getItemCount(key, wId);
  }
  if (avail < 1) {
    Sound.error();
    showToast('Diese Ware ist nicht mehr auf Lager.', 'warn');
    return false;
  }

  const price = getDirectSalePrice(key, wId, Boolean(lacquered));
  removeExactStockItem(key, 1, wId, Boolean(lacquered));
  state.money += price;
  state.stats.directSales = (state.stats.directSales || 0) + 1;

  const itemLabel = formatWoodItemName(key, wId, false) + (lacquered ? ' ✨' : '');
  Sound.coin();
  spawnCoinAnimation(price, true);

  const hub = getCurrentLayout().hub;
  if (hub) {
    addFloatingText(hub.x, hub.y - 84, `+${price} CHF`, '#ffe047', 22);
  }
  showToast(`💰 Direktverkauf: 1× ${itemLabel} (+${price} CHF)`, 'good');

  updateHud();
  if (openModal && (openModal.type === 'furniture' || openModal.type === 'orders')) {
    renderModal();
  }
  checkSoftlockRescue();
  saveState(true);
  return true;
}

// ==========================================================================
// AUFTRAGS-GENERATOR (HAY DAY PRINZIP – MIT HOLZARTEN & LAGER-BEVORZUGUNG)
// ==========================================================================
let recentOrderFurnitureIds = [];

function recordGeneratedFurniture(id) {
  if (!id) return;
  recentOrderFurnitureIds = [id, ...recentOrderFurnitureIds.filter(x => x !== id)].slice(0, 4);
}

function pickBalancedFurniture(unlockedList, excludeOrderId = null) {
  if (!unlockedList || unlockedList.length === 0) return FURNITURE[0];
  if (unlockedList.length === 1) return unlockedList[0];

  const activeKeys = new Set();
  for (const order of (state && Array.isArray(state.orders) ? state.orders : [])) {
    if (excludeOrderId != null && order.id === excludeOrderId) continue;
    for (const it of (order.items || [])) {
      activeKeys.add(it.key);
    }
  }

  // Zuerst alle freigeschalteten Möbel bevorzugen, die aktuell NICHT an der Tafel hängen
  const notOnBoard = unlockedList.filter(f => !activeKeys.has(f.id));
  const poolA = notOnBoard.length > 0 ? notOnBoard : unlockedList;

  // Danach zuletzt generierte vermeiden, damit Schneidebrett, Vogelhaus, Hocker … regelmässig vorkommen
  const notRecent = poolA.filter(f => !recentOrderFurnitureIds.slice(0, Math.min(2, poolA.length - 1)).includes(f.id));
  const finalPool = notRecent.length > 0 ? notRecent : poolA;

  // Älteste / noch nie gesehene leicht bevorzugen
  let minRecency = Infinity;
  const scored = finalPool.map(f => {
    const idx = recentOrderFurnitureIds.indexOf(f.id);
    const recency = idx === -1 ? -1 : (recentOrderFurnitureIds.length - idx);
    if (recency < minRecency) minRecency = recency;
    return { f, recency };
  });
  const freshest = scored.filter(s => s.recency === minRecency).map(s => s.f);
  const pickPool = freshest.length > 0 && Math.random() < 0.72 ? freshest : finalPool;
  return pickPool[Math.floor(Math.random() * pickPool.length)];
}

function getStockedFurnitureCandidates(excludeOrderId = null) {
  const orderedMap = getOrderedQtyMap(excludeOrderId);
  const unrequested = [];
  const allStocked = [];

  for (const f of FURNITURE) {
    for (const wId of WOOD_IDS) {
      const have = getItemCount(f.id, wId);
      if (have <= 0) continue;
      const ordered = orderedMap.get(`${f.id}::${wId}`) || 0;
      const entry = { key: f.id, wood: wId, have, surplus: Math.max(0, have - ordered), isPanel: false };
      allStocked.push(entry);
      if (entry.surplus > 0) unrequested.push(entry);
    }
  }

  for (const pf of PANEL_FURNITURE) {
    const have = getItemCount(pf.id);
    if (have <= 0) continue;
    const ordered = orderedMap.get(`${pf.id}::platte`) || 0;
    const entry = { key: pf.id, wood: 'platte', have, surplus: Math.max(0, have - ordered), isPanel: true };
    allStocked.push(entry);
    if (entry.surplus > 0) unrequested.push(entry);
  }

  return unrequested.length > 0 ? unrequested : allStocked;
}

function pickOrderWood(forcedWood = null) {
  if (forcedWood && isWoodUnlocked(forcedWood)) return forcedWood;
  const unlocked = getUnlockedWoods();
  if (unlocked.length === 1) return unlocked[0];
  if (unlocked.length === 2) {
    return Math.random() < 0.56 ? 'eiche' : 'fichte';
  }
  const r = Math.random();
  if (r < 0.44) return 'nuss';
  if (r < 0.78) return 'eiche';
  return 'fichte';
}

function generateOrder(forcedWood = null, forcedPanelKey = null, excludeOrderId = null) {
  const lvl = state.level;
  const customerIndex = Math.floor(Math.random() * CUSTOMERS.length);
  const unlockedFurniture = FURNITURE.filter(f => f.reqLevel <= lvl);
  const items = [];

  // v0.7: 50 % Chance, ein bereits auf Lager vorhandenes Möbel (bevorzugt ohne Auftrag) anzufordern
  const stockedCandidates = (!forcedWood && !forcedPanelKey) ? getStockedFurnitureCandidates(excludeOrderId) : [];

  if (forcedPanelKey && PANEL_FURNITURE_BY_ID[forcedPanelKey]) {
    items.push({ key: forcedPanelKey, wood: 'platte', qty: 1 });
    recordGeneratedFurniture(forcedPanelKey);
  } else if (stockedCandidates.length > 0 && Math.random() < 0.5) {
    const chosen = stockedCandidates[Math.floor(Math.random() * stockedCandidates.length)];
    const availQty = chosen.surplus > 0 ? chosen.surplus : chosen.have;
    const furnInfo = FURNITURE_BY_ID[chosen.key];
    const qty = (!chosen.isPanel && furnInfo && furnInfo.planedCost <= 2 && availQty >= 2 && lvl >= 2 && Math.random() < 0.3) ? 2 : 1;
    items.push({ key: chosen.key, wood: chosen.wood, qty });
    recordGeneratedFurniture(chosen.key);
  } else if (!forcedWood && isPanelChainUnlocked() && Math.random() < 0.36) {
    // Plattenmöbel-Aufträge (Sideboard, Küchenkorpus, Einbauschrank – gut bezahlt!)
    const unlockedPanelFurn = PANEL_FURNITURE.filter(pf => pf.reqLevel <= lvl);
    const pool = unlockedPanelFurn.length > 0 ? unlockedPanelFurn : [PANEL_FURNITURE[0]];
    const chosen = pickBalancedFurniture(pool, excludeOrderId);
    items.push({ key: chosen.id, wood: 'platte', qty: 1 });
    recordGeneratedFurniture(chosen.id);
  } else if (
    !forcedWood &&
    state.buildings &&
    state.buildings.panelYard &&
    state.buildings.panelSaw &&
    state.machines.workbench < 4 &&
    Math.random() < 0.18
  ) {
    // Solange CNC noch fehlt, können bereits Zuschnitte bestellt werden
    items.push({ key: 'panelCuts', wood: 'platte', qty: 2 + Math.floor(Math.random() * 2) });
  } else {
    const mainWood = pickOrderWood(forcedWood);
    const roll = Math.random();

    if (roll < 0.24) {
      const boardPool = lvl === 1 ? ['rough', 'dried', 'planed'] : ['dried', 'planed'];
      const key = boardPool[Math.floor(Math.random() * boardPool.length)];
      const qty = lvl === 1 ? 2 : 2 + Math.floor(Math.random() * 2);
      items.push({ key, wood: mainWood, qty });
    } else if (roll < 0.82 || lvl === 1) {
      const f = pickBalancedFurniture(unlockedFurniture, excludeOrderId);
      const qty = (f.planedCost <= 2 && lvl >= 2 && Math.random() < 0.35) ? 2 : 1;
      items.push({ key: f.id, wood: mainWood, qty });
      recordGeneratedFurniture(f.id);
    } else {
      const f = pickBalancedFurniture(unlockedFurniture, excludeOrderId);
      items.push({ key: f.id, wood: mainWood, qty: 1 });
      items.push({ key: Math.random() < 0.5 ? 'planed' : 'dried', wood: pickOrderWood(), qty: 2 });
      recordGeneratedFurniture(f.id);
    }
  }

  const unitMoney = { rough: 58, dried: 76, planed: 98, panelCuts: 125 };
  const unitXp = { rough: 11, dried: 14, planed: 18, panelCuts: 22 };
  let rewardMoney = 0;
  let rewardXp = 0;
  for (const it of items) {
    if (PANEL_FURNITURE_BY_ID[it.key]) {
      rewardMoney += PANEL_FURNITURE_BY_ID[it.key].value * it.qty;
      rewardXp += PANEL_FURNITURE_BY_ID[it.key].xp * it.qty;
    } else if (isPanelItem(it.key)) {
      rewardMoney += (unitMoney[it.key] || 110) * it.qty;
      rewardXp += (unitXp[it.key] || 20) * it.qty;
    } else {
      const wInfo = WOOD_TYPES[it.wood] || WOOD_TYPES.fichte;
      if (FURNITURE_BY_ID[it.key]) {
        rewardMoney += FURNITURE_BY_ID[it.key].value * wInfo.valueFactor * it.qty;
        rewardXp += FURNITURE_BY_ID[it.key].xp * wInfo.xpFactor * it.qty;
      } else {
        rewardMoney += (unitMoney[it.key] || 60) * wInfo.valueFactor * it.qty;
        rewardXp += (unitXp[it.key] || 12) * wInfo.xpFactor * it.qty;
      }
    }
  }
  rewardMoney = Math.round((rewardMoney * (1.06 + Math.random() * 0.1)) / 5) * 5;
  rewardXp = Math.round(rewardXp * 1.05);

  return {
    id: state.nextOrderId++,
    customerIndex,
    items,
    rewardMoney,
    rewardXp
  };
}

function maybeInjectPanelOrder() {
  if (!isPanelChainUnlocked()) return;
  const hasPanelOrder = state.orders.some(o => o.items.some(it => PANEL_FURNITURE_BY_ID[it.key]));
  if (hasPanelOrder) return;
  const replaceIdx = state.orders.findIndex(o => !isOrderReady(o));
  if (replaceIdx !== -1) {
    const preferred = state.level >= 4 ? (Math.random() < 0.5 ? 'kuechenkorpus' : 'einbauschrank') : 'sideboard';
    state.orders.splice(replaceIdx, 1, generateOrder(null, preferred));
  }
}

// ==========================================================================
// SPIELAKTIONEN (KAUFEN, PRODUZIEREN, UPGRADEN, AUFTRAG ABGEBEN)
// ==========================================================================
function buyLog(woodId = 'fichte', count = 1) {
  Sound.unlock();
  const w = WOOD_TYPES[woodId] || WOOD_TYPES.fichte;
  if (!isWoodUnlocked(w.id)) {
    Sound.error();
    showToast(`${w.name} ist erst ab Werkstatt-Stufe ${w.reqWorkshop} verfügbar!`, 'warn');
    return false;
  }
  const totalCost = w.logPrice * count;
  if (state.money < totalCost) {
    Sound.error();
    showToast(`Zu wenig Geld! Du brauchst ${totalCost} CHF.`, 'warn');
    return false;
  }
  state.money -= totalCost;
  state.stats.logsBought += count;

  const duration = getIncomingDeliveryDuration('log');
  const label = `${count}× ${formatWoodItemName('logs', w.id, count > 1)}`;
  state.incomingDeliveries.push({
    id: state.nextDeliveryId++,
    kind: 'log',
    itemKey: 'logs',
    wood: w.id,
    qty: count,
    packs: count,
    label,
    spriteKey: w.logSprite,
    duration,
    remaining: duration,
    arriving: false
  });

  Sound.wood();
  showToast(`Bestellt: ${label} – unterwegs (${formatSeconds(duration)})!`, 'good');

  updateHud();
  if (openModal && (openModal.type === 'station' && openModal.stationId === 'lumberyard' || openModal.type === 'deliveries')) {
    renderModal();
  }
  saveState(true);
  return true;
}

function buyPanels(count = 1) {
  Sound.unlock();
  if (!state.buildings.panelYard) {
    Sound.error();
    showToast('Baue zuerst das Plattenlager im Shop (1500 CHF)!', 'warn');
    return false;
  }
  const totalCost = PANEL_PRICE * count;
  if (state.money < totalCost) {
    Sound.error();
    showToast(`Zu wenig Geld! Du brauchst ${totalCost} CHF.`, 'warn');
    return false;
  }
  state.money -= totalCost;
  state.stats.panelsBought = (state.stats.panelsBought || 0) + count;

  const duration = getIncomingDeliveryDuration('panel');
  const label = `${count}× ${count > 1 ? 'Plattenpakete' : 'Plattenpaket'}`;
  state.incomingDeliveries.push({
    id: state.nextDeliveryId++,
    kind: 'panel',
    itemKey: 'panels',
    wood: 'platte',
    qty: count,
    packs: count,
    label,
    spriteKey: 'platten',
    duration,
    remaining: duration,
    arriving: false
  });

  Sound.wood();
  showToast(`Bestellt: ${label} – unterwegs (${formatSeconds(duration)})!`, 'good');

  updateHud();
  if (openModal && (openModal.type === 'station' && openModal.stationId === 'panelYard' || openModal.type === 'deliveries')) {
    renderModal();
  }
  saveState(true);
  return true;
}

function buySupply(supplyId, packs = 1) {
  Sound.unlock();
  const s = SUPPLIES[supplyId];
  if (!s) return false;
  const totalCost = s.price * packs;
  if (state.money < totalCost) {
    Sound.error();
    showToast(`Zu wenig Geld! Du brauchst ${totalCost} CHF.`, 'warn');
    return false;
  }
  state.money -= totalCost;
  state.stats.suppliesBought = (state.stats.suppliesBought || 0) + packs;

  const qty = s.packQty * packs;
  const duration = getIncomingDeliveryDuration('supply');
  const label = `${qty} ${s.shortUnit} ${s.name}`;
  state.incomingDeliveries.push({
    id: state.nextDeliveryId++,
    kind: 'supply',
    itemKey: s.id,
    wood: null,
    qty,
    packs,
    label,
    spriteKey: s.sprite,
    duration,
    remaining: duration,
    arriving: false
  });

  Sound.wood();
  showToast(`Bestellt: ${label} – unterwegs (${formatSeconds(duration)})!`, 'good');

  updateHud();
  if (openModal && (openModal.type === 'shop' || openModal.type === 'deliveries')) {
    renderModal();
  }
  saveState(true);
  return true;
}

function buyBuilding(buildingId) {
  Sound.unlock();
  const b = BUILDINGS[buildingId];
  if (!b) return false;
  if (state.buildings[buildingId]) return false;
  if (state.workshopLevel < b.reqWorkshop) {
    Sound.error();
    showToast(`${b.name} ist erst ab Werkstatt-Stufe ${b.reqWorkshop} verfügbar!`, 'warn');
    return false;
  }
  if (state.money < b.cost) {
    Sound.error();
    showToast(`Zu wenig Geld! Du brauchst ${b.cost} CHF.`, 'warn');
    return false;
  }

  state.money -= b.cost;
  state.buildings[buildingId] = true;
  addXp(65);
  Sound.upgrade();

  const st = getStation(buildingId);
  if (st) {
    upgradeAnims[buildingId] = {
      oldKey: b.sprite,
      newKey: b.sprite,
      elapsed: 0,
      duration: 0.95,
      swapped: false,
      title: b.name
    };
    spawnUpgradeDustBurst(st.x, st.y - 38, 18);
  }

  maybeInjectPanelOrder();
  showToast(`${b.name} gebaut!`, 'good');
  closeModal();
  updateHud();
  checkSoftlockRescue();
  saveState(true);
  return true;
}


function startStationJob(stationId, options = {}) {
  Sound.unlock();
  if (!isStationBuilt(stationId)) {
    Sound.error();
    const b = BUILDINGS[stationId];
    showToast(`${b ? b.name : 'Station'} muss zuerst im Shop gebaut werden!`, 'warn');
    return false;
  }
  if (state.stationJobs[stationId]) {
    Sound.error();
    const stObj = getStation(stationId);
    showToast(`${stObj ? stObj.name : 'Station'} arbeitet bereits!`, 'warn');
    return false;
  }

  const woodId = WOOD_TYPES[options.wood] ? options.wood : 'fichte';
  const wood = WOOD_TYPES[woodId];
  let job = null;

  if (stationId === 'saw') {
    if (getItemCount('logs', woodId) < 1) {
      Sound.error();
      showToast(`Kein ${formatWoodItemName('logs', woodId, false)} im Lager!`, 'warn');
      return false;
    }
    removeItem('logs', 1, woodId);
    const baseDuration = getDuration('saw', null, woodId, 1.0);
    job = {
      stationId: 'saw',
      wood: woodId,
      label: `${wood.name} sägen`,
      outputKey: 'rough',
      outputQty: 2,
      xp: Math.round(12 * wood.xpFactor),
      baseDuration,
      duration: baseDuration,
      elapsed: 0,
      phase: 'queued',
      workerId: null,
      carryItem: 'logs',
      bubbleKey: wood.logSprite
    };
  } else if (stationId === 'drying') {
    const avail = getItemCount('rough', woodId);
    const qty = Math.min(options.qty || 2, avail);
    if (qty < 1) {
      Sound.error();
      showToast(`Keine ${formatWoodItemName('rough', woodId, true)} vorhanden!`, 'warn');
      return false;
    }
    removeItem('rough', qty, woodId);
    const baseDuration = getDuration('drying', null, woodId, 1.0);
    const baseLoadDuration = Math.max(0.7, (2.2 * TIME_SCALE) / SPEED);
    job = {
      stationId: 'drying',
      wood: woodId,
      label: `${qty}× ${wood.name} trocknen`,
      outputKey: 'dried',
      outputQty: qty,
      xp: Math.round(10 * qty * wood.xpFactor),
      baseDuration,
      duration: baseDuration,
      baseLoadDuration,
      loadDuration: baseLoadDuration,
      loadElapsed: 0,
      elapsed: 0,
      phase: 'queued',
      workerId: null,
      carryItem: 'rough',
      bubbleKey: wood.boardSprite
    };
  } else if (stationId === 'planer') {
    const avail = getItemCount('dried', woodId);
    const qty = Math.min(options.qty || 1, avail);
    if (qty < 1) {
      Sound.error();
      showToast(`Keine ${formatWoodItemName('dried', woodId, true)} bereit!`, 'warn');
      return false;
    }
    removeItem('dried', qty, woodId);
    const singleDur = getDuration('planer', null, woodId, 1.0);
    const baseDuration = singleDur * (qty === 2 ? 1.65 : 1);
    job = {
      stationId: 'planer',
      wood: woodId,
      label: `${qty}× ${wood.name} hobeln`,
      outputKey: 'planed',
      outputQty: qty,
      xp: Math.round(12 * qty * wood.xpFactor),
      baseDuration,
      duration: baseDuration,
      elapsed: 0,
      phase: 'queued',
      workerId: null,
      carryItem: 'dried',
      bubbleKey: wood.boardSprite
    };
  } else if (stationId === 'panelSaw') {
    const avail = getItemCount('panels');
    const qty = Math.min(options.qty || 1, avail);
    if (qty < 1) {
      Sound.error();
      showToast('Keine Plattenpakete im Plattenlager!', 'warn');
      return false;
    }
    removeItem('panels', qty, 'platte');
    const singleDur = getDuration('panelSaw', PANEL_SAW_BASE_TIME, 'platte', 1.0);
    const baseDuration = singleDur * (qty === 2 ? 1.65 : 1);
    job = {
      stationId: 'panelSaw',
      wood: 'platte',
      label: `${qty}× Platten zuschneiden`,
      outputKey: 'panelCuts',
      outputQty: qty * 2,
      xp: Math.round(18 * qty),
      baseDuration,
      duration: baseDuration,
      elapsed: 0,
      phase: 'queued',
      workerId: null,
      carryItem: 'panels',
      bubbleKey: 'platten'
    };
  } else if (stationId === 'paintBooth') {
    const furn = FURNITURE_BY_ID[options.furnitureId];
    if (!furn) return false;
    if (getUnlacqueredFurnitureCount(furn.id, woodId) < 1) {
      Sound.error();
      showToast(`Kein unlackiertes ${formatWoodItemName(furn.id, woodId, false)} vorhanden!`, 'warn');
      return false;
    }
    removeItem(furn.id, 1, woodId, false);
    const paintBase = 18 + furn.planedCost * 1.5;
    const baseDuration = getDuration('paintBooth', paintBase, woodId, 1.0);
    const furnName = formatWoodItemName(furn.id, woodId, false);
    job = {
      stationId: 'paintBooth',
      wood: woodId,
      furnitureId: furn.id,
      label: `${furnName} lackieren`,
      outputKey: furn.id,
      outputQty: 1,
      outputLacquered: true,
      xp: Math.round(furn.xp * 0.25 * wood.xpFactor),
      baseDuration,
      duration: baseDuration,
      elapsed: 0,
      phase: 'queued',
      workerId: null,
      carryItem: furn.id,
      bubbleKey: furn.sprite,
      bubbleLacquered: true
    };
  } else if (stationId === 'workbench') {
    if (options.mode === 'cnc') {
      if (state.machines.workbench < 4) {
        Sound.error();
        showToast('CNC-Fräse benötigt! Baue die Möbelwerkstatt auf Stufe 4 aus.', 'warn');
        return false;
      }
      const avail = getItemCount('panelCuts');
      const qty = Math.min(options.qty || 1, avail);
      if (qty < 1) {
        Sound.error();
        showToast('Keine Zuschnitte bereit – schneide zuerst Platten an der Plattenfräse!', 'warn');
        return false;
      }
      removeItem('panelCuts', qty, 'platte');
      const singleDur = getDuration('workbench', CNC_PART_BASE_TIME, 'platte', 1.0);
      const baseDuration = singleDur * (qty === 2 ? 1.65 : 1);
      job = {
        stationId: 'workbench',
        jobMode: 'cnc',
        wood: 'platte',
        label: `${qty}× CNC bearbeiten`,
        outputKey: 'cncParts',
        outputQty: qty,
        xp: Math.round(24 * qty),
        baseDuration,
        duration: baseDuration,
        elapsed: 0,
        phase: 'queued',
        workerId: null,
        carryItem: 'panelCuts',
        bubbleKey: 'm4_cnc'
      };
    } else if (options.mode === 'panelFurniture') {
      const pf = PANEL_FURNITURE_BY_ID[options.furnitureId];
      if (!pf) return false;
      if (state.level < pf.reqLevel) {
        Sound.error();
        showToast(`Ab Stufe ${pf.reqLevel} verfügbar!`, 'warn');
        return false;
      }
      if (getItemCount('cncParts') < pf.cncPartsCost) {
        Sound.error();
        showToast(`Du brauchst ${pf.cncPartsCost} CNC-Teile!`, 'warn');
        return false;
      }
      const missingSup = getMissingSupplies(pf.supplies);
      if (missingSup.length > 0) {
        Sound.error();
        const names = missingSup.map(m => m.name).join(', ');
        showToast(`${names} fehlt – im Shop unter Material bestellen!`, 'warn');
        return false;
      }
      removeItem('cncParts', pf.cncPartsCost, 'platte');
      consumeSupplies(pf.supplies);
      const baseDuration = getDuration('workbench', pf.baseTime, 'platte', 1.0);
      job = {
        stationId: 'workbench',
        jobMode: 'panelFurniture',
        wood: 'platte',
        furnitureId: pf.id,
        label: `${pf.name} bauen`,
        outputKey: pf.id,
        outputQty: 1,
        xp: Math.round(pf.xp * 0.4),
        baseDuration,
        duration: baseDuration,
        elapsed: 0,
        phase: 'queued',
        workerId: null,
        carryItem: 'cncParts',
        bubbleKey: pf.sprite
      };
    } else {
      const furn = FURNITURE_BY_ID[options.furnitureId];
      if (!furn) return false;
      if (state.level < furn.reqLevel) {
        Sound.error();
        showToast(`Ab Stufe ${furn.reqLevel} verfügbar!`, 'warn');
        return false;
      }
      if (getItemCount('planed', woodId) < furn.planedCost) {
        Sound.error();
        showToast(`Du brauchst ${furn.planedCost} ${formatWoodItemName('planed', woodId, true)}!`, 'warn');
        return false;
      }
      const missingSup = getMissingSupplies(furn.supplies);
      if (missingSup.length > 0) {
        Sound.error();
        const names = missingSup.map(m => m.name).join(', ');
        showToast(`${names} fehlt – im Shop unter Material bestellen!`, 'warn');
        return false;
      }
      removeItem('planed', furn.planedCost, woodId);
      consumeSupplies(furn.supplies);
      const baseDuration = getDuration('workbench', furn.baseTime, woodId, 1.0);
      const furnName = formatWoodItemName(furn.id, woodId, false);
      job = {
        stationId: 'workbench',
        jobMode: 'massiv',
        wood: woodId,
        furnitureId: furn.id,
        label: `${furnName} bauen`,
        outputKey: furn.id,
        outputQty: 1,
        xp: Math.round(furn.xp * 0.35 * wood.xpFactor),
        baseDuration,
        duration: baseDuration,
        elapsed: 0,
        phase: 'queued',
        workerId: null,
        carryItem: 'planed',
        bubbleKey: furn.sprite
      };
    }
  }

  if (!job) return false;
  state.stationJobs[stationId] = job;
  if (!state.taskQueue.includes(stationId)) {
    state.taskQueue.push(stationId);
  }

  Sound.wood();
  assignIdleWorkers();
  updateHud();
  closeModal();
  saveState(true);
  return true;
}

function fulfillOrder(orderId) {
  Sound.unlock();
  const idx = state.orders.findIndex(o => o.id === orderId);
  if (idx === -1) return false;
  const order = state.orders[idx];
  const missInfo = getOrderMissingInfo(order);
  if (!missInfo.ready) {
    Sound.error();
    showToast(missInfo.summaryText, 'warn');
    if (openModal && openModal.type === 'orders') {
      openModal.missingOrderId = orderId;
      openModal.missingText = missInfo.summaryText;
      renderModal();
    }
    return false;
  }

  const evalRes = evaluateOrderBonus(order);
  const firstItem = order.items[0] || { key: 'hocker', wood: 'fichte' };
  for (const req of order.items) {
    const isPanel = isPanelItem(req.key);
    removeItem(req.key, req.qty, isPanel ? 'platte' : (req.wood || 'fichte'), true);
  }

  const delivery = {
    id: state.nextOutgoingId++,
    orderId: order.id,
    customerIndex: order.customerIndex,
    items: order.items.map(it => ({ ...it })),
    rewardMoney: evalRes.totalMoney,
    bonusMoney: evalRes.bonusMoney,
    rewardXp: evalRes.totalXp,
    bonusXp: evalRes.bonusXp,
    lacquered: evalRes.lacqueredPiecesUsed > 0,
    status: 'waiting_worker',
    workerId: null,
    workerName: '',
    workerType: null,
    duration: getCustomerDeliveryDuration('jung'),
    remaining: getCustomerDeliveryDuration('jung'),
    vanProgress: 1
  };
  state.outgoingDeliveries.push(delivery);

  // Neuer Auftrag rückt nach (bisherigen Auftrag beim Abgleich ausklammern)
  state.orders.splice(idx, 1, generateOrder(null, null, order.id));

  if (openModal && openModal.type === 'orders') {
    openModal.missingOrderId = null;
    openModal.missingText = '';
  }

  // Fliegbild des verpackten Möbels/Holzes Richtung Lieferwagen beim Tor
  const wb = getStation('workbench');
  const vanSpot = getCurrentLayout().vanSpot;
  if (wb && vanSpot) {
    spawnFlyingImage(
      getItemImageKey(firstItem.key, firstItem.wood || 'fichte'),
      wb.x,
      wb.y - 60,
      vanSpot.x,
      vanSpot.y - 48,
      firstItem.wood || 'fichte',
      evalRes.lacqueredPiecesUsed > 0
    );
  }

  Sound.wood();
  assignDeliveryWorkers();

  if (delivery.status === 'walking_to_van') {
    showToast(`🚐 ${delivery.workerName} liefert den Auftrag aus!`, 'good');
  } else {
    showToast('⏳ Auftrag in «Zur Lieferung bereit» – wartet auf freien Jungschreiner oder Erfahrenen!', 'warn');
  }

  updateHud();
  if (openModal && openModal.type === 'orders') {
    renderModal();
  }
  saveState(true);
  return true;
}

function assignDeliveryWorkers() {
  if (!Array.isArray(state.outgoingDeliveries) || state.outgoingDeliveries.length === 0) return false;
  const layout = getCurrentLayout();
  let assignedAny = false;

  for (const del of state.outgoingDeliveries) {
    if (del.status !== 'waiting_worker') continue;
    // Nur Jungschreiner oder Erfahrener Schreiner dürfen ausliefern (Lehrling darf nicht!)
    const eligible = workers.filter(
      w => w.assignedStation === null && w.deliveryId === null && !w.inVan && canWorkerDeliver(w)
    );
    if (eligible.length === 0) break;

    // Erfahrenen bevorzugen, da er 25 % schneller liefert (×0.75)
    eligible.sort((a, b) => (a.type === 'meister' ? 0 : 1) - (b.type === 'meister' ? 0 : 1));
    const chosen = eligible[0];
    const dur = getCustomerDeliveryDuration(chosen.type);

    del.workerId = chosen.id;
    del.workerName = chosen.name;
    del.workerType = chosen.type;
    del.duration = dur;
    del.remaining = dur;
    del.status = 'walking_to_van';
    del.vanProgress = 1;

    const firstItem = del.items[0] || { key: 'hocker', wood: 'fichte' };
    chosen.deliveryId = del.id;
    chosen.state = 'walking_to_van';
    chosen.inVan = false;
    chosen.assignedStation = null;
    chosen.carryItem = firstItem.key;
    chosen.bubbleKey = getItemImageKey(firstItem.key, firstItem.wood || 'fichte');
    chosen.bubbleWood = firstItem.wood || 'fichte';
    chosen.bubbleLacquered = Boolean(del.lacquered);
    chosen.path = buildPathTo(chosen.x, chosen.y, layout.vanWorkSpot.x, layout.vanWorkSpot.y);

    assignedAny = true;
  }
  return assignedAny;
}

function skipOrder(orderId) {
  Sound.unlock();
  const idx = state.orders.findIndex(o => o.id === orderId);
  if (idx === -1) return;
  state.orders.splice(idx, 1, generateOrder(null, null, orderId));
  Sound.tap();
  showToast('Neuer Auftrag an der Tafel!');
  updateHud();
  if (openModal && openModal.type === 'orders') renderModal();
  saveState(true);
}

function buyMachineUpgrade(stationId) {
  Sound.unlock();
  const m = MACHINES[stationId];
  const currentLvl = state.machines[stationId];
  if (currentLvl >= m.levels.length) return false;
  const oldInfo = m.levels[currentLvl - 1];
  const next = m.levels[currentLvl];
  if (state.level < next.reqLevel) {
    Sound.error();
    showToast(`Erst ab Stufe ${next.reqLevel} freigeschaltet!`, 'warn');
    return false;
  }
  if (state.money < next.cost) {
    Sound.error();
    showToast(`Zu wenig Geld! Du brauchst ${next.cost} CHF.`, 'warn');
    return false;
  }

  state.money -= next.cost;
  state.machines[stationId] = next.level;
  addXp(25);
  Sound.upgrade();

  // Bau-Animation starten: Staubwolke + Bildwechsel!
  const st = getStation(stationId);
  upgradeAnims[stationId] = {
    oldKey: oldInfo.sprite,
    newKey: next.sprite,
    elapsed: 0,
    duration: 0.95,
    swapped: false,
    title: next.name
  };
  spawnUpgradeDustBurst(st.x, st.y - 36, 16);

  if (stationId === 'workbench' && next.level >= 4) {
    maybeInjectPanelOrder();
  }

  showToast(`${next.name} gekauft! Wird aufgebaut…`, 'good');

  // Shop schliessen, damit man die Bau-Animation auf dem Werkstattboden sieht!
  closeModal();
  updateHud();
  checkSoftlockRescue();
  saveState(true);
  return true;
}


function hireWorker(typeId, gender = 'w', customName = '') {
  Sound.unlock();
  const ws = getWorkshopInfo();
  const wt = WORKER_TYPES[typeId];
  if (!wt) return false;

  if (state.team.length >= ws.maxWorkers) {
    Sound.error();
    const nextWs = WORKSHOPS[state.workshopLevel] || null;
    showToast(
      nextWs
        ? `Kein freier Platz! Baue zuerst die ${nextWs.name} aus.`
        : 'Dein Team ist bereits voll besetzt!',
      'warn'
    );
    return false;
  }
  if (state.money < wt.cost) {
    Sound.error();
    showToast(`Zu wenig Geld! Du brauchst ${wt.cost} CHF.`, 'warn');
    return false;
  }

  const cleanGender = gender === 'm' ? 'm' : 'w';
  const cleanName = (customName || '').trim().slice(0, WORKER_NAME_MAX_LEN);
  if (!cleanName) {
    Sound.error();
    showToast(`Bitte gib einen Namen ein (max. ${WORKER_NAME_MAX_LEN} Zeichen)!`, 'warn');
    return false;
  }

  state.money -= wt.cost;
  const newMember = {
    id: state.nextWorkerId++,
    name: cleanName,
    type: wt.id,
    gender: cleanGender,
    isStarter: false
  };
  state.team.push(newMember);
  addXp(wt.id === 'meister' ? 80 : wt.id === 'jung' ? 45 : 25);
  syncWorkersWithState();
  assignIdleWorkers();
  Sound.upgrade();

  const w = workers.find(x => x.id === newMember.id) || workers[workers.length - 1];
  if (w) {
    addFloatingText(w.x, w.y - 118, `${wt.badge} ${newMember.name} ist da!`, '#9bf06b', 22);
    spawnUpgradeDustBurst(w.x, w.y - 35, 12);
    for (let i = 0; i < 16; i++) {
      spawnParticle('sparkle', w.x + (Math.random() - 0.5) * 70, w.y - 50 + (Math.random() - 0.5) * 50);
    }
  }
  showToast(`${newMember.name} (${wt.name}) verstärkt deine Schreinerei!`, 'good');

  closeModal();
  updateHud();
  checkSoftlockRescue();
  saveState(true);
  return true;
}

function renameWorker(workerId, newName) {
  Sound.unlock();
  const member = state.team.find(m => m.id === workerId);
  if (!member) return false;
  const cleanName = (newName || '').trim().slice(0, WORKER_NAME_MAX_LEN);
  if (!cleanName) {
    Sound.error();
    showToast(`Bitte gib einen Namen ein (max. ${WORKER_NAME_MAX_LEN} Zeichen)!`, 'warn');
    return false;
  }

  member.name = cleanName;
  syncWorkersWithState();

  // Auch in laufenden Auslieferungen den neuen Namen sofort übernehmen
  if (Array.isArray(state.outgoingDeliveries)) {
    for (const del of state.outgoingDeliveries) {
      if (del.workerId === workerId) {
        del.workerName = cleanName;
      }
    }
  }

  const w = workers.find(x => x.id === member.id);
  if (w && !w.inVan) {
    const wt = getWorkerTypeInfo(member.type);
    addFloatingText(w.x, w.y - 124, `${wt.badge} ${cleanName}`, '#ffe45c', 20);
  }

  Sound.complete();
  showToast(`Name geändert zu «${cleanName}»!`, 'good');

  if (openModal && openModal.type === 'shop') {
    openModal.renamingWorkerId = null;
    openModal.renameDraft = '';
    renderModal();
  }
  updateHud();
  saveState(true);
  return true;
}


function trainWorker(workerId) {
  Sound.unlock();
  const member = state.team.find(m => m.id === workerId);
  if (!member) return false;
  const curType = getWorkerTypeInfo(member.type);
  if (!curType.trainTo || !WORKER_TYPES[curType.trainTo]) return false;
  const nextType = WORKER_TYPES[curType.trainTo];

  if (state.money < curType.trainCost) {
    Sound.error();
    showToast(`Zu wenig Geld! Weiterbildung kostet ${curType.trainCost} CHF.`, 'warn');
    return false;
  }

  state.money -= curType.trainCost;
  member.type = nextType.id;
  addXp(nextType.id === 'meister' ? 90 : 45);
  syncWorkersWithState();

  // Falls die Figur gerade arbeitet, laufende Job-Dauer proportional an das neue Tempo anpassen
  const w = workers.find(x => x.id === member.id);
  if (w && w.assignedStation) {
    const job = state.stationJobs[w.assignedStation];
    if (job && job.workerId === w.id) {
      const pct = job.duration > 0 ? Math.min(0.99, job.elapsed / job.duration) : 0;
      const newDur = Math.max(0.6, (job.baseDuration || job.duration) * nextType.timeFactor);
      job.workerTimeFactor = nextType.timeFactor;
      job.duration = newDur;
      job.elapsed = newDur * pct;
      if (job.baseLoadDuration) {
        const lpct = job.loadDuration > 0 ? Math.min(0.99, (job.loadElapsed || 0) / job.loadDuration) : 0;
        job.loadDuration = Math.max(0.45, job.baseLoadDuration * nextType.timeFactor);
        job.loadElapsed = job.loadDuration * lpct;
      }
    }
  }
  // Falls die Figur gerade ausliefert und Erfahrener wird, Lieferzeit auf ×0.75 beschleunigen
  if (w && w.deliveryId != null) {
    const del = (state.outgoingDeliveries || []).find(d => d.id === w.deliveryId);
    if (del && nextType.id === 'meister' && del.workerType !== 'meister') {
      del.workerType = 'meister';
      del.duration = getCustomerDeliveryDuration('meister');
      del.remaining = Math.min(del.remaining, del.remaining * 0.75);
    }
  }
  // Falls vorher Lehrling und jetzt Jungschreiner: wartende Auslieferungen sofort zuteilen!
  assignDeliveryWorkers();

  Sound.upgrade();
  if (w && !w.inVan) {
    addFloatingText(w.x, w.y - 118, `${nextType.badge} ${member.name}: ${nextType.shortName}!`, '#ffe45c', 22);
    spawnUpgradeDustBurst(w.x, w.y - 35, 14);
    for (let i = 0; i < 18; i++) {
      spawnParticle('sparkle', w.x + (Math.random() - 0.5) * 75, w.y - 55 + (Math.random() - 0.5) * 55);
    }
  }
  showToast(`${member.name} ist jetzt ${nextType.name} (${nextType.badge})!`, 'good');

  updateHud();
  if (openModal && openModal.type === 'shop') {
    renderModal();
  }
  checkSoftlockRescue();
  saveState(true);
  return true;
}

function upgradeWorkshop() {
  Sound.unlock();
  const curWs = getWorkshopInfo();
  const nextWs = WORKSHOPS[state.workshopLevel] || null;
  if (!nextWs) return false;
  if (state.level < nextWs.reqLevel) {
    Sound.error();
    showToast(`Erst ab Spieler-Stufe ${nextWs.reqLevel} freigeschaltet!`, 'warn');
    return false;
  }
  if (state.money < nextWs.cost) {
    Sound.error();
    showToast(`Zu wenig Geld! Du brauchst ${nextWs.cost} CHF.`, 'warn');
    return false;
  }

  const fromLevel = state.workshopLevel;
  state.money -= nextWs.cost;
  state.workshopLevel = nextWs.level;
  addXp(nextWs.level === 2 ? 120 : 250);
  Sound.workshopUpgrade();

  // Neue Holzart direkt als Auftrag sichtbar machen (einen noch nicht fertigen Auftrag auffrischen)
  const unlockedWood = nextWs.unlocksWood;
  if (unlockedWood && WOOD_TYPES[unlockedWood]) {
    const hasNewWoodOrder = state.orders.some(o => o.items.some(it => it.wood === unlockedWood));
    if (!hasNewWoodOrder) {
      const replaceIdx = state.orders.findIndex(o => !isOrderReady(o));
      if (replaceIdx !== -1) {
        state.orders.splice(replaceIdx, 1, generateOrder(unlockedWood));
      }
    }
  }

  workshopTransition = {
    fromLevel,
    toLevel: nextWs.level,
    fromBgKey: curWs.bgKey,
    toBgKey: nextWs.bgKey,
    elapsed: 0,
    duration: 1.8,
    confettiBurstDone: false,
    title: nextWs.name,
    bonusPct: nextWs.speedBonusPct,
    maxWorkers: nextWs.maxWorkers,
    unlockedWoodName: unlockedWood && WOOD_TYPES[unlockedWood] ? WOOD_TYPES[unlockedWood].name : ''
  };

  // Arbeiter sanft auf neue Stations- & Bodenpositionen ausrichten
  const newLayout = getCurrentLayout();
  for (const w of workers) {
    if (w.state === 'walking_to_van') {
      w.path = buildPathTo(w.x, w.y, newLayout.vanWorkSpot.x, newLayout.vanWorkSpot.y);
    } else if (w.inVan) {
      w.x = newLayout.vanWorkSpot.x;
      w.y = newLayout.vanWorkSpot.y;
    } else if (w.assignedStation) {
      const targetSt = newLayout.stations[w.assignedStation];
      if (w.state === 'walking') {
        w.path = buildPathTo(w.x, w.y, targetSt.workX, targetSt.workY);
      } else if (w.state === 'working') {
        w.x = targetSt.workX;
        w.y = targetSt.workY;
        w.facing = targetSt.x >= w.x ? 1 : -1;
      }
    } else if (w.state === 'strolling') {
      const spot = newLayout.strollSpots[w.id % newLayout.strollSpots.length];
      w.path = [{ x: spot.x, y: spot.y }];
    }
  }

  // Anfangs-Staubwolken & Funken über dem gesamten Werkstattboden
  for (const id of getActiveStationIds()) {
    const st = newLayout.stations[id];
    if (st) spawnUpgradeDustBurst(st.x, st.y - 35, 10);
  }
  for (let i = 0; i < 30; i++) {
    spawnParticle('sparkle', 340 + Math.random() * 680, 360 + Math.random() * 260);
  }

  // Kamera sanft auf Gesamtansicht zurückfahren, damit der ganze Ausbau sichtbar ist
  resetCameraView(true);

  const extraMsg = nextWs.level === 2
    ? ' Neu: Eiche, Plattenmaterial & Lackieranlage!'
    : (workshopTransition.unlockedWoodName ? ` Neu frei: ${workshopTransition.unlockedWoodName}!` : '');
  showToast(`Werkstatt ausgebaut! ${nextWs.name}!${extraMsg}`, 'good');
  closeModal();
  updateHud();
  checkSoftlockRescue();
  saveState(true);
  return true;
}


function resetGame() {
  const keepName = sanitizeShopName(state && state.shopName, DEFAULT_SHOP_NAME);
  if (!activeSaveId) {
    activeSaveId = generateSaveId();
  }
  state = createInitialState(keepName);
  state.soundEnabled = Sound.enabled;
  state.musicEnabled = Sound.musicEnabled;
  resetRuntimeEntities();
  syncWorkersWithState();
  resetCameraView(false);
  Sound.tap();
  showToast(`«${state.shopName}» wurde neu gestartet!`);
  closeModal();
  updateHud();
  saveState(true);
}

// ==========================================================================
// MITARBEITER-KI & WEGFINDUNG AUF DEM WERKSTATTBODEN
// ==========================================================================
function buildPathTo(fromX, fromY, toX, toY) {
  const distDirect = Math.hypot(toX - fromX, toY - fromY);
  if (distDirect < 175) {
    return [{ x: toX, y: toY }];
  }
  const hub = getCurrentLayout().hub;
  return [
    {
      x: hub.x + (Math.random() - 0.5) * 34,
      y: hub.y + (Math.random() - 0.5) * 26
    },
    { x: toX, y: toY }
  ];
}

function assignIdleWorkers() {
  // Wartende Kunden-Auslieferungen zuerst an freie berechtigte Mitarbeitende vergeben
  assignDeliveryWorkers();
  if (state.taskQueue.length === 0) return;
  for (const w of workers) {
    if (w.assignedStation !== null || w.deliveryId !== null || w.inVan) continue;
    while (state.taskQueue.length > 0) {
      const stationId = state.taskQueue[0];
      const job = state.stationJobs[stationId];
      if (!job || job.workerId !== null || job.phase !== 'queued') {
        state.taskQueue.shift();
        continue;
      }
      state.taskQueue.shift();
      const wt = getWorkerTypeInfo(w.type);
      job.workerId = w.id;
      job.workerTimeFactor = wt.timeFactor;
      job.duration = Math.max(0.6, (job.baseDuration || job.duration) * wt.timeFactor);
      if (job.baseLoadDuration) {
        job.loadDuration = Math.max(0.45, job.baseLoadDuration * wt.timeFactor);
      }
      job.phase = 'walking';
      w.assignedStation = stationId;
      w.state = 'walking';
      w.carryItem = job.carryItem || null;
      w.bubbleKey = job.bubbleKey || getStationSpriteKey(stationId);
      w.bubbleWood = job.wood || 'fichte';
      w.bubbleLacquered = Boolean(job.bubbleLacquered);
      const st = getStation(stationId);
      if (st) {
        w.path = buildPathTo(w.x, w.y, st.workX, st.workY);
      }
      break;
    }
  }
}

function updateWorkers(dt) {
  assignIdleWorkers();

  const baseWalkSpeed = 165 * Math.min(1.6, 0.8 + SPEED * 0.28);
  const layout = getCurrentLayout();
  const strollSpots = layout.strollSpots;

  for (const w of workers) {
    if (w.inVan) continue;

    const wt = getWorkerTypeInfo(w.type);
    const walkSpeed = baseWalkSpeed * wt.walkFactor;
    w.animTime += dt * ((w.state === 'walking' || w.state === 'walking_to_van') ? Math.max(0.8, wt.walkFactor) : 1);

    if (w.state === 'walking' || w.state === 'strolling' || w.state === 'walking_to_van') {
      const target = w.path[0];
      if (!target) {
        if (w.state === 'walking_to_van' && w.deliveryId != null) {
          const del = (state.outgoingDeliveries || []).find(d => d.id === w.deliveryId);
          if (del && del.status === 'walking_to_van') {
            w.inVan = true;
            w.state = 'delivering';
            w.carryItem = null;
            w.bubbleKey = null;
            w.bubbleWood = null;
            w.bubbleLacquered = false;
            del.status = 'driving_out';
            del.vanProgress = 1;
            Sound.vanDrive(false);
            const vs = layout.vanSpot;
            addFloatingText(vs.x, vs.y - 96, `🚐 ${w.name} liefert aus!`, '#ffe98a', 20);
            updateHud();
            safeRefreshOpenModal(['orders', 'shop']);
            saveState(true);
          } else {
            w.deliveryId = null;
            w.inVan = false;
            w.state = 'idle';
            w.bubbleKey = null;
            w.bubbleWood = null;
          }
        } else if (w.state === 'walking' && w.assignedStation) {
          const job = state.stationJobs[w.assignedStation];
          if (job) {
            const st = getStation(w.assignedStation);
            w.state = 'working';
            w.carryItem = null;
            // Blickrichtung zur Maschine hin ausrichten
            w.facing = (st.x >= w.x) ? 1 : -1;
            w.bubbleKey = null; // Sprechblase erscheint jetzt direkt über der Station
            w.bubbleWood = null;
            job.phase = w.assignedStation === 'drying' ? 'loading' : 'working';
          } else {
            w.state = 'idle';
            w.assignedStation = null;
            w.bubbleKey = null;
            w.bubbleWood = null;
          }
        } else {
          w.state = 'idle';
          w.idleTimer = 2.2 + Math.random() * 3.0;
        }
        continue;
      }

      const dx = target.x - w.x;
      const dy = target.y - w.y;
      const dist = Math.hypot(dx, dy);
      const step = walkSpeed * dt;

      if (Math.abs(dx) > 2) {
        w.facing = dx >= 0 ? 1 : -1;
      }

      if (dist <= step) {
        w.x = target.x;
        w.y = target.y;
        w.path.shift();
      } else {
        w.x += (dx / dist) * step;
        w.y += (dy / dist) * step;
        if (Math.random() < dt * 4.5) {
          spawnParticle('dust', w.x, w.y + 2);
        }
      }
    } else if (w.state === 'idle') {
      w.bubbleKey = null;
      w.bubbleWood = null;
      w.idleTimer -= dt;
      if (w.idleTimer <= 0) {
        const spot = strollSpots[Math.floor(Math.random() * strollSpots.length)];
        w.path = [{
          x: spot.x + (Math.random() - 0.5) * 28,
          y: spot.y + (Math.random() - 0.5) * 18
        }];
        w.state = 'strolling';
      }
    }
  }
}

function updateWorkshopTransition(dt) {
  if (!workshopTransition) return;
  const tr = workshopTransition;
  tr.elapsed += dt;

  // Staubwolken & Funken während dem Umbau
  if (tr.elapsed < 0.72) {
    if (Math.random() < dt * 36) {
      spawnParticle('dustCloud', 300 + Math.random() * 760, 380 + Math.random() * 260);
    }
    if (Math.random() < dt * 40) {
      spawnParticle('sparkle', 300 + Math.random() * 760, 320 + Math.random() * 300);
    }
  }

  // Konfetti + grosse Meldung sobald das neue Werkstattbild erscheint
  if (!tr.confettiBurstDone && tr.elapsed >= 0.48) {
    tr.confettiBurstDone = true;
    const hub = getCurrentLayout().hub;
    spawnConfettiBurst(hub.x, hub.y - 120, 76);
    for (let i = 0; i < 32; i++) {
      spawnParticle('sparkle', 280 + Math.random() * 800, 260 + Math.random() * 320);
    }
    addFloatingText(hub.x, hub.y - 120, 'Werkstatt ausgebaut!', '#ffe85c', 36);
    const subParts = [`${tr.title}`, `+${tr.bonusPct}% Tempo`, `bis ${tr.maxWorkers} Mitarbeitende`];
    if (tr.unlockedWoodName) subParts.push(`Neu: ${tr.unlockedWoodName}`);
    addFloatingText(hub.x, hub.y - 76, subParts.join(' · '), '#ffffff', 18);
  }

  // Arbeitende Figuren während der Überblendung bei ihrer Station halten
  for (const w of workers) {
    if (w.state === 'working' && w.assignedStation) {
      const st = getStation(w.assignedStation);
      w.x = st.workX;
      w.y = st.workY;
    }
  }

  if (tr.elapsed >= tr.duration) {
    workshopTransition = null;
  }
}

function updateStations(dt) {
  let changed = false;

  // Upgrade-Bau-Animationen aktualisieren
  for (const stationId of Object.keys(upgradeAnims)) {
    const anim = upgradeAnims[stationId];
    anim.elapsed += dt;
    const st = getStation(stationId);

    if (anim.elapsed < 0.45 && Math.random() < dt * 28) {
      spawnParticle('dustCloud', st.x + (Math.random() - 0.5) * 75, st.y - 32 + (Math.random() - 0.5) * 35);
    }

    if (!anim.swapped && anim.elapsed >= 0.42) {
      anim.swapped = true;
      spawnUpgradeDustBurst(st.x, st.y - 42, 14);
      addFloatingText(st.x, st.y - 120, `${anim.title}!`, '#ffe45c', 24);
      for (let i = 0; i < 20; i++) {
        spawnParticle('sparkle', st.x + (Math.random() - 0.5) * 110, st.y - 50 + (Math.random() - 0.5) * 60);
      }
    }

    if (anim.elapsed >= anim.duration) {
      delete upgradeAnims[stationId];
    }
  }

  if (logPilePop > 0) {
    logPilePop = Math.max(0, logPilePop - dt * 2.2);
  }
  if (panelPilePop > 0) {
    panelPilePop = Math.max(0, panelPilePop - dt * 2.2);
  }

  for (const stationId of ALL_JOB_STATION_IDS) {
    const job = state.stationJobs[stationId];
    if (!job) continue;

    const st = getStation(stationId);
    if (!st) continue;

    if (stationId === 'drying' && job.phase === 'loading') {
      job.loadElapsed = (job.loadElapsed || 0) + dt;
      if (Math.random() < dt * 5) {
        spawnParticle('dust', st.x + (Math.random() - 0.5) * 40, st.y - 25);
      }
      if (job.loadElapsed >= job.loadDuration) {
        const w = workers.find(x => x.id === job.workerId);
        if (w) {
          w.assignedStation = null;
          w.state = 'idle';
          w.bubbleKey = null;
          w.bubbleWood = null;
          w.bubbleLacquered = false;
          w.idleTimer = 1.4;
        }
        job.workerId = null;
        job.phase = 'drying';
        assignIdleWorkers();
      }
      continue;
    }

    if (job.phase === 'working' || (stationId === 'drying' && job.phase === 'drying')) {
      job.elapsed += dt;
      const jobWood = job.wood || 'fichte';

      // Sichtbare Arbeitspartikel pro Station (in passender Holz- oder Sprühnebelfarbe)
      if (stationId === 'saw' && Math.random() < dt * 18) {
        spawnParticle('sawdust', st.x + (Math.random() - 0.5) * 46, st.y - 44, jobWood);
      } else if (stationId === 'drying' && Math.random() < dt * (state.machines.drying >= 2 ? 12 : 5.5)) {
        const offsetY = state.machines.drying >= 2 ? -115 : -68;
        const offsetX = state.machines.drying >= 2 ? -10 + (Math.random() - 0.5) * 28 : (Math.random() - 0.5) * 46;
        spawnParticle('steam', st.x + offsetX, st.y + offsetY);
      } else if (stationId === 'planer' && Math.random() < dt * 15) {
        spawnParticle('shaving', st.x + (Math.random() - 0.5) * 42, st.y - 46, jobWood);
      } else if (stationId === 'panelSaw' && Math.random() < dt * 16) {
        spawnParticle('sawdust', st.x + (Math.random() - 0.5) * 46, st.y - 54, 'platte');
      } else if (stationId === 'paintBooth') {
        if (Math.random() < dt * 20) {
          spawnParticle('sprayMist', st.x + (Math.random() - 0.5) * 52, st.y - 58 + (Math.random() - 0.5) * 26);
        }
        if (Math.random() < dt * 6) {
          spawnParticle('sparkle', st.x + (Math.random() - 0.5) * 44, st.y - 62 + (Math.random() - 0.5) * 22);
        }
      } else if (stationId === 'workbench' && Math.random() < dt * 12) {
        spawnParticle((state.machines.workbench >= 4 || job.jobMode === 'cnc') ? 'sparkle' : 'sawdust', st.x + (Math.random() - 0.5) * 50, st.y - 52, jobWood);
      }

      if (job.elapsed >= job.duration) {
        const isLacq = Boolean(job.outputLacquered);
        addItem(job.outputKey, job.outputQty, jobWood, isLacq);
        addXp(job.xp);

        if (stationId === 'workbench' && (FURNITURE_BY_ID[job.outputKey] || PANEL_FURNITURE_BY_ID[job.outputKey])) {
          state.stats.furnitureBuilt += 1;
          if (PANEL_FURNITURE_BY_ID[job.outputKey]) {
            state.stats.panelFurnitureBuilt = (state.stats.panelFurnitureBuilt || 0) + 1;
          }
          const targetWorld = getHudSlotWorldPos('furniture');
          spawnFlyingImage(
            getItemImageKey(job.outputKey, jobWood),
            st.x,
            st.y - 68,
            targetWorld.x,
            targetWorld.y,
            jobWood,
            false
          );
        } else if (stationId === 'paintBooth') {
          state.stats.furnitureLacquered = (state.stats.furnitureLacquered || 0) + 1;
          const targetWorld = getHudSlotWorldPos('furniture');
          spawnFlyingImage(
            getItemImageKey(job.outputKey, jobWood),
            st.x,
            st.y - 72,
            targetWorld.x,
            targetWorld.y,
            jobWood,
            true
          );
        }
        Sound.complete();

        const itemLabel = formatWoodItemName(job.outputKey, jobWood, job.outputQty > 1);
        const label = isLacq ? `✨ ${itemLabel} (lackiert)` : `+${job.outputQty} ${itemLabel}`;
        addFloatingText(st.x, st.y - 105, label, isLacq ? '#ffe66d' : '#fff394', 20);
        for (let i = 0; i < (isLacq ? 18 : 12); i++) {
          spawnParticle('sparkle', st.x + (Math.random() - 0.5) * 76, st.y - 54 + (Math.random() - 0.5) * 44);
        }

        if (job.workerId !== null) {
          const w = workers.find(x => x.id === job.workerId);
          if (w) {
            w.assignedStation = null;
            w.state = 'idle';
            w.bubbleKey = null;
            w.bubbleWood = null;
            w.bubbleLacquered = false;
            w.idleTimer = 1.6;
          }
        }
        state.stationJobs[stationId] = null;
        changed = true;
      }
    }
  }

  if (changed) {
    assignIdleWorkers();
    updateHud();
    safeRefreshOpenModal(['station', 'orders', 'furniture', 'shop', 'deliveries']);
    saveState(true);
  }
}

// ==========================================================================
// EINGEHENDE LIEFERZEITEN («UNTERWEGS») & KUNDEN-AUSLIEFERUNG (LIEFERWAGEN)
// ==========================================================================
function updateIncomingDeliveries(dt) {
  if (!Array.isArray(state.incomingDeliveries) || state.incomingDeliveries.length === 0) return;

  const hasIncomingTruck = trucks.some(
    t => t.kind === 'delivery' || t.kind === 'panelDelivery' || t.kind === 'supplyDelivery'
  );
  let spawnedOne = false;

  for (const d of state.incomingDeliveries) {
    if (d.arriving) continue;
    d.remaining = Math.max(0, d.remaining - dt);
    if (d.remaining <= 0 && !hasIncomingTruck && !spawnedOne) {
      d.arriving = true;
      spawnedOne = true;
      Sound.horn();
      const truckKind = d.kind === 'panel'
        ? 'panelDelivery'
        : d.kind === 'supply'
          ? 'supplyDelivery'
          : 'delivery';
      spawnTruck(truckKind, d.qty, d.wood || 'fichte', d.id, d.spriteKey, d.itemKey);
    }
  }
}

function updateOutgoingDeliveries(dt) {
  if (!Array.isArray(state.outgoingDeliveries) || state.outgoingDeliveries.length === 0) return;
  const layout = getCurrentLayout();
  let changed = false;

  for (let i = state.outgoingDeliveries.length - 1; i >= 0; i--) {
    const del = state.outgoingDeliveries[i];

    if (del.status === 'driving_out') {
      del.vanProgress = Math.max(0, del.vanProgress - (dt * 0.85) / TIME_SCALE);
      const ease = 1 - Math.pow(1 - del.vanProgress, 1.8);
      const vx = layout.vanOut.x + (layout.vanSpot.x - layout.vanOut.x) * ease;
      const vy = layout.vanOut.y + (layout.vanSpot.y - layout.vanOut.y) * ease;
      if (Math.random() < dt * 7) {
        spawnParticle('steam', vx - 54, vy + 4);
      }
      if (del.vanProgress <= 0) {
        del.status = 'delivering';
        changed = true;
      }
    } else if (del.status === 'delivering') {
      del.remaining = Math.max(0, del.remaining - dt);
      if (del.remaining <= 0) {
        del.status = 'returning';
        del.vanProgress = 0;
        Sound.horn();
        Sound.vanDrive(true);
        changed = true;
      }
    } else if (del.status === 'returning') {
      del.vanProgress = Math.min(1, del.vanProgress + (dt * 0.9) / TIME_SCALE);
      const ease = 1 - Math.pow(1 - del.vanProgress, 2.0);
      const vx = layout.vanOut.x + (layout.vanSpot.x - layout.vanOut.x) * ease;
      const vy = layout.vanOut.y + (layout.vanSpot.y - layout.vanOut.y) * ease;
      if (del.vanProgress > 0.15 && del.vanProgress < 0.95 && Math.random() < dt * 5) {
        spawnParticle('steam', vx - 54, vy + 4);
      }
      if (del.vanProgress >= 1) {
        // Auslieferung abgeschlossen -> Geld + XP + Münz-Animation + Mitarbeiter kehrt zurück!
        const totalMoney = del.rewardMoney || 0;
        const totalXp = del.rewardXp || 0;
        state.money += totalMoney;
        state.stats.ordersCompleted += 1;
        addXp(totalXp);

        const vs = layout.vanSpot;
        const driverLabel = del.workerName || 'Lieferwagen';
        Sound.deliveryChime();
        spawnCoinAnimation(totalMoney);
        addFloatingText(vs.x, vs.y - 95, `+${totalMoney} CHF${del.bonusMoney > 0 ? ' ✨' : ''}`, '#ffe047', 24);
        addFloatingText(vs.x, vs.y - 66, `+${totalXp} XP`, '#9bf06b', 17);

        if (del.bonusMoney > 0) {
          for (let k = 0; k < 16; k++) {
            spawnParticle('sparkle', vs.x + (Math.random() - 0.5) * 100, vs.y - 65 + (Math.random() - 0.5) * 60);
          }
          showToast(`✨ ${driverLabel} ist zurück! +${totalMoney} CHF (+${del.bonusMoney} Lack-Bonus, +${del.bonusXp} Bonus-XP)!`, 'good');
        } else {
          showToast(`🚐 ${driverLabel} ist zurück! +${totalMoney} CHF & +${totalXp} XP`, 'good');
        }

        const w = workers.find(x => x.id === del.workerId);
        if (w) {
          w.inVan = false;
          w.deliveryId = null;
          w.state = 'idle';
          w.x = layout.vanWorkSpot.x;
          w.y = layout.vanWorkSpot.y;
          w.facing = -1;
          w.path = [];
          w.bubbleKey = null;
          w.bubbleWood = null;
          w.bubbleLacquered = false;
          w.idleTimer = 1.2;
        }

        state.outgoingDeliveries.splice(i, 1);
        changed = true;
      }
    }
  }

  if (changed) {
    assignIdleWorkers();
    updateHud();
    safeRefreshOpenModal(['orders', 'shop']);
    saveState(true);
  }
}

// ==========================================================================
// LASTWAGEN-ANIMATIONEN (DURCH DAS TOR HINTEN RECHTS REIN & RAUS)
// ==========================================================================
function spawnTruck(kind, cargoCount = 1, woodId = 'fichte', deliveryId = null, spriteKey = null, itemKey = null) {
  const layout = getCurrentLayout();
  const isDelivery = kind === 'delivery' || kind === 'panelDelivery' || kind === 'supplyDelivery';
  const stop = isDelivery ? layout.truckStopDelivery : layout.truckStopPickup;
  const start = layout.truckOut;
  trucks.push({
    kind,
    deliveryId,
    spriteKey,
    itemKey,
    wood: kind === 'panelDelivery' ? 'platte' : (WOOD_TYPES[woodId] ? woodId : 'fichte'),
    x: start.x,
    y: start.y,
    startX: start.x,
    startY: start.y,
    stopX: stop.x,
    stopY: stop.y,
    progress: 0, // 0 = draussen hinter Tor, 1 = am Haltepunkt in der Werkstatt
    phase: 'in', // 'in' | 'pause' | 'out'
    pauseTimer: (isDelivery ? 0.9 : 0.75) * TIME_SCALE,
    cargo: cargoCount,
    unloaded: false,
    bob: 0
  });
  Sound.truckDrive(false);
}

function updateTrucks(dt) {
  let deliveredAnything = false;

  for (let i = trucks.length - 1; i >= 0; i--) {
    const t = trucks[i];
    t.bob += dt * 16;

    if (t.phase === 'in') {
      t.progress = Math.min(1, t.progress + (dt * 0.95) / TIME_SCALE);
      // Sanftes Abbremsen vor dem Lager
      const ease = 1 - Math.pow(1 - t.progress, 2.2);
      t.x = t.startX + (t.stopX - t.startX) * ease;
      t.y = t.startY + (t.stopY - t.startY) * ease;

      if (t.progress >= 1) {
        t.phase = 'pause';
        if ((t.kind === 'delivery' || t.kind === 'panelDelivery' || t.kind === 'supplyDelivery') && !t.unloaded) {
          t.unloaded = true;
          deliveredAnything = true;

          // Zugehörige Bestellung aus «Unterwegs» entfernen
          let delObj = null;
          if (t.deliveryId != null && Array.isArray(state.incomingDeliveries)) {
            const dIdx = state.incomingDeliveries.findIndex(d => d.id === t.deliveryId);
            if (dIdx !== -1) {
              delObj = state.incomingDeliveries.splice(dIdx, 1)[0];
            }
          }

          if (t.kind === 'delivery') {
            const wId = (delObj && delObj.wood) || t.wood || 'fichte';
            const qty = (delObj && delObj.qty) || t.cargo || 1;
            addItem('logs', qty, wId);
            logPilePop = 1.0;
            Sound.deliveryChime();
            const ly = getStation('lumberyard');
            if (ly) {
              const woodLabel = formatWoodItemName('logs', wId, qty > 1);
              addFloatingText(ly.x, ly.y - 92, `+${qty} ${woodLabel}`, '#ffe08a', 21);
              spawnUpgradeDustBurst(ly.x, ly.y - 24, 10);
            }
            showToast(`Geliefert: +${qty} ${formatWoodItemName('logs', wId, qty > 1)}!`, 'good');
          } else if (t.kind === 'panelDelivery') {
            const qty = (delObj && delObj.qty) || t.cargo || 1;
            addItem('panels', qty, 'platte');
            panelPilePop = 1.0;
            Sound.deliveryChime();
            const py = getStation('panelYard') || getStation('lumberyard');
            if (py) {
              const pLabel = qty > 1 ? 'Plattenpakete' : 'Plattenpaket';
              addFloatingText(py.x, py.y - 102, `+${qty} ${pLabel}`, '#d8f6ff', 21);
              spawnUpgradeDustBurst(py.x, py.y - 28, 12);
            }
            showToast(`Geliefert: +${qty} ${qty > 1 ? 'Plattenpakete' : 'Plattenpaket'}!`, 'good');
          } else if (t.kind === 'supplyDelivery') {
            const sId = (delObj && delObj.itemKey) || t.itemKey || 'leim';
            const sInfo = SUPPLIES[sId] || SUPPLIES.leim;
            const qty = (delObj && delObj.qty) || t.cargo || sInfo.packQty;
            state.inv.supplies[sInfo.id] = (state.inv.supplies[sInfo.id] || 0) + qty;
            flashInventorySlot(sInfo.id);
            Sound.deliveryChime();
            const ly = getStation('lumberyard');
            if (ly) {
              addFloatingText(ly.x, ly.y - 96, `+${qty} ${sInfo.name}`, '#b8f7a6', 21);
              spawnUpgradeDustBurst(ly.x, ly.y - 24, 10);
            }
            showToast(`Geliefert: +${qty} ${sInfo.shortUnit} ${sInfo.name}!`, 'good');
          }
        }
      }
    } else if (t.phase === 'pause') {
      t.pauseTimer -= dt;
      if (t.pauseTimer <= 0) {
        t.phase = 'out';
        Sound.truckDrive(true);
      }
    } else {
      t.progress = Math.max(0, t.progress - (dt * 0.85) / TIME_SCALE);
      const ease = 1 - Math.pow(1 - t.progress, 1.8);
      t.x = t.startX + (t.stopX - t.startX) * ease;
      t.y = t.startY + (t.stopY - t.startY) * ease;

      if (Math.random() < dt * 8) {
        spawnParticle('steam', t.x - 6, t.y - 94);
      }
      if (t.progress <= 0) {
        trucks.splice(i, 1);
      }
    }
  }

  if (deliveredAnything) {
    updateHud();
    safeRefreshOpenModal(['station', 'shop', 'deliveries']);
    saveState(true);
  }
}

// ==========================================================================
// FLIEGBILDER, PARTIKEL & SCHWEBETEXTE
// ==========================================================================
function spawnFlyingImage(spriteKey, startX, startY, endX, endY, woodId = null, lacquered = false) {
  flyingImages.push({
    spriteKey,
    wood: woodId,
    lacquered: Boolean(lacquered),
    startX,
    startY,
    endX,
    endY,
    ctrlX: (startX + endX) * 0.5,
    ctrlY: Math.min(startY, endY) - 115,
    elapsed: 0,
    duration: 0.95
  });
}

function spawnUpgradeDustBurst(x, y, count = 14) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const speed = 26 + Math.random() * 58;
    particles.push({
      type: 'dustCloud',
      x: x + (Math.random() - 0.5) * 28,
      y: y + (Math.random() - 0.5) * 22,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed * 0.65 - 16,
      g: -8,
      size: 16 + Math.random() * 16,
      life: 0.55 + Math.random() * 0.35,
      maxLife: 0.9,
      color: Math.random() < 0.5 ? '#f5ebd6' : '#e5d3b0'
    });
  }
}

function spawnConfettiBurst(cx, cy, count = 72) {
  const colors = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#ff924c', '#c77dff', '#ffffff'];
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.45;
    const speed = 130 + Math.random() * 280;
    const life = 1.9 + Math.random() * 1.2;
    particles.push({
      type: 'confetti',
      x: cx + (Math.random() - 0.5) * 420,
      y: cy + (Math.random() - 0.5) * 140,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      g: 175,
      drag: 0.985,
      w: 7 + Math.random() * 6,
      h: 4 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 12,
      wobble: Math.random() * Math.PI * 2,
      life,
      maxLife: life,
      color: colors[i % colors.length]
    });
  }
}

function spawnParticle(type, x, y, woodId = 'fichte') {
  if (particles.length > 360) return;
  const isPlatte = woodId === 'platte';
  const wood = isPlatte ? null : (WOOD_TYPES[woodId] || WOOD_TYPES.fichte);
  if (type === 'sawdust') {
    const colA = isPlatte ? '#f5efe2' : wood.sawdustColors[0];
    const colB = isPlatte ? '#dfd3bc' : wood.sawdustColors[1];
    particles.push({
      type, x, y,
      vx: (Math.random() - 0.5) * 65,
      vy: -30 - Math.random() * 50,
      g: 140,
      size: 2.8 + Math.random() * 2.8,
      life: 0.55 + Math.random() * 0.35,
      maxLife: 0.9,
      color: Math.random() < 0.5 ? colA : colB
    });
  } else if (type === 'sprayMist') {
    const mistPalette = ['#fff7d6', '#e6f7ff', '#fff0c2', '#ffffff'];
    particles.push({
      type: 'sprayMist', x, y,
      vx: -18 + (Math.random() - 0.5) * 32,
      vy: -14 - Math.random() * 18,
      g: -4,
      size: 8 + Math.random() * 8,
      life: 0.65 + Math.random() * 0.4,
      maxLife: 1.05,
      color: mistPalette[Math.floor(Math.random() * mistPalette.length)]
    });
  } else if (type === 'shaving') {
    particles.push({
      type, x, y,
      vx: (Math.random() - 0.5) * 80,
      vy: -38 - Math.random() * 44,
      g: 115,
      size: 4.5 + Math.random() * 3,
      life: 0.7 + Math.random() * 0.35,
      maxLife: 1.05,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 10,
      color: wood.shavingColor
    });
  } else if (type === 'steam') {
    particles.push({
      type, x, y,
      vx: (Math.random() - 0.5) * 16 + 6,
      vy: -26 - Math.random() * 20,
      g: -6,
      size: 6 + Math.random() * 6,
      life: 1.1 + Math.random() * 0.5,
      maxLife: 1.6,
      color: '#ffffff'
    });
  } else if (type === 'sparkle') {
    particles.push({
      type, x, y,
      vx: (Math.random() - 0.5) * 80,
      vy: -35 - Math.random() * 55,
      g: 42,
      size: 4.5 + Math.random() * 3.5,
      life: 0.65 + Math.random() * 0.4,
      maxLife: 1.05,
      color: Math.random() < 0.5 ? '#fff275' : '#ffffff'
    });
  } else if (type === 'dustCloud') {
    particles.push({
      type: 'dustCloud', x, y,
      vx: (Math.random() - 0.5) * 48,
      vy: -18 - Math.random() * 26,
      g: -5,
      size: 14 + Math.random() * 14,
      life: 0.5 + Math.random() * 0.3,
      maxLife: 0.8,
      color: '#f2e4c8'
    });
  } else {
    particles.push({
      type: 'dust', x, y,
      vx: (Math.random() - 0.5) * 24,
      vy: -10 - Math.random() * 14,
      g: 0,
      size: 3.5 + Math.random() * 3,
      life: 0.45 + Math.random() * 0.25,
      maxLife: 0.7,
      color: '#e5d4b1'
    });
  }
}

function addFloatingText(x, y, text, color = '#fff7cc', size = 20) {
  floatingTexts.push({ x, y, text, color, size, life: 1.5, maxLife: 1.5 });
}

function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    p.vy += (p.g || 0) * dt;
    if (p.drag) {
      const f = Math.pow(p.drag, dt * 60);
      p.vx *= f;
      p.vy *= f;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.type === 'confetti') {
      p.wobble += dt * 7;
      p.x += Math.sin(p.wobble) * 28 * dt;
    }
    if (p.rot !== undefined) p.rot += p.vrot * dt;
    if (p.type === 'steam') p.size += dt * 8;
    if (p.type === 'sprayMist') p.size += dt * 11;
    if (p.type === 'dustCloud') p.size += dt * 16;
  }

  for (let i = flyingImages.length - 1; i >= 0; i--) {
    const f = flyingImages[i];
    f.elapsed += dt;
    if (f.elapsed >= f.duration) {
      flyingImages.splice(i, 1);
    }
  }

  for (let i = floatingTexts.length - 1; i >= 0; i--) {
    const f = floatingTexts[i];
    f.life -= dt;
    f.y -= 30 * dt;
    if (f.life <= 0) floatingTexts.splice(i, 1);
  }

  for (let i = tapRipples.length - 1; i >= 0; i--) {
    const r = tapRipples[i];
    r.life -= dt;
    r.radius += 120 * dt;
    if (r.life <= 0) tapRipples.splice(i, 1);
  }
}

// ==========================================================================
// KAMERA (PAN, PINCH-ZOOM, MAUSRAD, TRÄGHEIT, KEIN SCHWARZER RAND)
// ==========================================================================
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const CAMERA_MIN_ZOOM = 0.6;
const CAMERA_MAX_ZOOM = 2.5;
const TAP_MOVE_THRESHOLD = 10; // Tap nur, wenn < 10 px bewegt

const camera = {
  x: WORLD_W * 0.5,
  y: WORLD_H * 0.5,
  zoom: 1,
  vx: 0,
  vy: 0,
  baseScale: 1,
  viewportW: WORLD_W,
  viewportH: WORLD_H,
  initialized: false,
  target: null
};

function getMinZoom() {
  // Bildfüllend (cover) + untere Grenze 0.6 -> nie ein schwarzer Rand sichtbar
  return Math.max(CAMERA_MIN_ZOOM, camera.baseScale);
}

function getMaxZoom() {
  return Math.max(CAMERA_MAX_ZOOM, camera.baseScale * CAMERA_MAX_ZOOM);
}

function clampCamera() {
  const minZ = getMinZoom();
  const maxZ = getMaxZoom();
  camera.zoom = Math.max(minZ, Math.min(maxZ, camera.zoom));

  const halfW = (camera.viewportW * 0.5) / camera.zoom;
  const halfH = (camera.viewportH * 0.5) / camera.zoom;

  if (halfW * 2 >= WORLD_W - 0.5) {
    camera.x = WORLD_W * 0.5;
  } else {
    camera.x = Math.max(halfW, Math.min(WORLD_W - halfW, camera.x));
  }

  if (halfH * 2 >= WORLD_H - 0.5) {
    camera.y = WORLD_H * 0.5;
  } else {
    camera.y = Math.max(halfH, Math.min(WORLD_H - halfH, camera.y));
  }
}

function resetCameraView(animate = true) {
  const target = {
    x: WORLD_W * 0.5,
    y: WORLD_H * 0.5,
    zoom: getMinZoom()
  };
  camera.vx = 0;
  camera.vy = 0;
  if (animate) {
    camera.target = target;
  } else {
    camera.target = null;
    camera.x = target.x;
    camera.y = target.y;
    camera.zoom = target.zoom;
    clampCamera();
  }
}

function zoomCameraAt(clientX, clientY, nextZoom, nextClientX = clientX, nextClientY = clientY) {
  const rect = canvas.getBoundingClientRect();
  const sx = clientX - rect.left;
  const sy = clientY - rect.top;
  const nsx = nextClientX - rect.left;
  const nsy = nextClientY - rect.top;

  const wx = (sx - camera.viewportW * 0.5) / camera.zoom + camera.x;
  const wy = (sy - camera.viewportH * 0.5) / camera.zoom + camera.y;

  const clampedZoom = Math.max(getMinZoom(), Math.min(getMaxZoom(), nextZoom));
  camera.zoom = clampedZoom;
  camera.x = wx - (nsx - camera.viewportW * 0.5) / clampedZoom;
  camera.y = wy - (nsy - camera.viewportH * 0.5) / clampedZoom;
  clampCamera();
}

function updateCamera(dt) {
  if (camera.target) {
    const k = 1 - Math.exp(-6.5 * dt);
    camera.x += (camera.target.x - camera.x) * k;
    camera.y += (camera.target.y - camera.y) * k;
    camera.zoom += (camera.target.zoom - camera.zoom) * k;
    clampCamera();
    if (
      Math.abs(camera.x - camera.target.x) < 0.8 &&
      Math.abs(camera.y - camera.target.y) < 0.8 &&
      Math.abs(camera.zoom - camera.target.zoom) < 0.004
    ) {
      camera.x = camera.target.x;
      camera.y = camera.target.y;
      camera.zoom = camera.target.zoom;
      camera.target = null;
      clampCamera();
    }
    return;
  }

  if (activePointers.size === 0 && (Math.abs(camera.vx) > 2 || Math.abs(camera.vy) > 2)) {
    const prevX = camera.x;
    const prevY = camera.y;
    const stepX = camera.vx * dt;
    const stepY = camera.vy * dt;
    camera.x += stepX;
    camera.y += stepY;
    clampCamera();

    // Wenn Bildrand erreicht, Trägheit auf dieser Achse sanft stoppen
    if (Math.abs(stepX) > 0.01 && Math.abs(camera.x - prevX) < Math.abs(stepX) * 0.25) {
      camera.vx = 0;
    }
    if (Math.abs(stepY) > 0.01 && Math.abs(camera.y - prevY) < Math.abs(stepY) * 0.25) {
      camera.vy = 0;
    }

    const damp = Math.exp(-6.2 * dt);
    camera.vx *= damp;
    camera.vy *= damp;
    if (Math.hypot(camera.vx, camera.vy) < 8) {
      camera.vx = 0;
      camera.vy = 0;
    }
  }
}

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, window.innerWidth);
  const h = Math.max(1, window.innerHeight);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const prevBase = camera.baseScale || 1;
  const relZoom = camera.initialized ? (camera.zoom / prevBase) : 1;
  camera.viewportW = w;
  camera.viewportH = h;
  camera.baseScale = Math.max(w / WORLD_W, h / WORLD_H);

  if (!camera.initialized) {
    camera.zoom = getMinZoom();
    camera.x = WORLD_W * 0.5;
    camera.y = WORLD_H * 0.5;
    camera.initialized = true;
  } else {
    camera.zoom = camera.baseScale * relZoom;
  }
  clampCamera();
}

function screenToWorld(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const sx = clientX - rect.left;
  const sy = clientY - rect.top;
  return {
    x: (sx - camera.viewportW * 0.5) / camera.zoom + camera.x,
    y: (sy - camera.viewportH * 0.5) / camera.zoom + camera.y
  };
}

function getHudSlotWorldPos(itemKey) {
  const slot = document.querySelector(`.inv-slot[data-item="${itemKey}"]`);
  if (!slot) return { x: WORLD_W * 0.65, y: 70 };
  const r = slot.getBoundingClientRect();
  return screenToWorld(r.left + r.width * 0.5, r.top + r.height * 0.5);
}

function drawRoundedRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSoftShadow(x, y, rx, ry, alpha = 0.34) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / Math.max(1, rx));
  const grad = ctx.createRadialGradient(0, 0, rx * 0.12, 0, 0, rx);
  grad.addColorStop(0, `rgba(38, 20, 6, ${alpha})`);
  grad.addColorStop(0.65, `rgba(38, 20, 6, ${alpha * 0.5})`);
  grad.addColorStop(1, 'rgba(38, 20, 6, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBackground() {
  if (workshopTransition) {
    const fromImg = IMAGES[workshopTransition.fromBgKey];
    const toImg = IMAGES[workshopTransition.toBgKey];
    const fade = smoothstep01((workshopTransition.elapsed - 0.18) / 0.88);

    if (fromImg && fromImg.complete && fromImg.naturalWidth > 0) {
      ctx.drawImage(fromImg, 0, 0, WORLD_W, WORLD_H);
    } else {
      ctx.fillStyle = '#e7cfa6';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    }

    if (toImg && toImg.complete && toImg.naturalWidth > 0 && fade > 0.005) {
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.drawImage(toImg, 0, 0, WORLD_W, WORLD_H);
      ctx.restore();
    }

    // Sanfter goldener Umbau-Glanz in der Mitte der Überblendung
    const flashPhase = Math.max(0, Math.min(1, (workshopTransition.elapsed - 0.15) / 0.75));
    const flashAlpha = Math.sin(flashPhase * Math.PI) * 0.24;
    if (flashAlpha > 0.005) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 246, 200, ${flashAlpha})`;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.restore();
    }
    return;
  }

  const ws = getWorkshopInfo();
  const bg = IMAGES[ws.bgKey] || IMAGES.bg_werkstatt;
  if (bg && bg.complete && bg.naturalWidth > 0) {
    ctx.drawImage(bg, 0, 0, WORLD_W, WORLD_H);
  } else {
    ctx.fillStyle = '#e7cfa6';
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  }
}

function drawFloorHighlights(time) {
  const guided = getGuidedStationId();

  for (const id of getActiveStationIds()) {
    const st = getStation(id);
    if (!st) continue;
    const isHovered = hoveredStationId === id;
    const isGuided = guided === id;
    if (!isHovered && !isGuided) continue;

    ctx.save();
    const pulse = Math.sin(time * 4.5) * 4;
    ctx.strokeStyle = isHovered
      ? 'rgba(255, 246, 150, 0.95)'
      : `rgba(255, 232, 95, ${0.58 + Math.sin(time * 5) * 0.32})`;
    ctx.lineWidth = isHovered ? 4.5 : 4;
    ctx.beginPath();
    ctx.ellipse(st.x, st.y + 4, 74 + pulse, 30 + pulse * 0.4, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = isHovered ? 'rgba(255, 245, 165, 0.16)' : 'rgba(255, 236, 120, 0.11)';
    ctx.fill();
    ctx.restore();
  }

  for (const r of tapRipples) {
    const a = Math.max(0, r.life / r.maxLife);
    ctx.strokeStyle = `rgba(255, 244, 155, ${a * 0.85})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.46, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawSpriteAnchored(spriteKey, x, y, opts = {}) {
  const img = IMAGES[spriteKey];
  if (!img || !img.complete || img.naturalWidth === 0) return null;
  const sz = getSpriteDrawSize(spriteKey);
  const scaleX = opts.scaleX != null ? opts.scaleX : 1;
  const scaleY = opts.scaleY != null ? opts.scaleY : 1;
  const flipX = opts.flipX ? -1 : 1;
  const rot = opts.rot || 0;
  const alpha = opts.alpha != null ? opts.alpha : 1;
  const offsetY = opts.offsetY || 0;

  if (!opts.noShadow) {
    drawSoftShadow(
      x,
      y + 4,
      sz.shadowW * 0.52 * Math.abs(scaleX),
      sz.shadowH * 0.52 * Math.abs(scaleY),
      (opts.shadowAlpha != null ? opts.shadowAlpha : 0.34) * alpha
    );
  }

  ctx.save();
  ctx.translate(x, y + offsetY);
  if (rot) ctx.rotate(rot);
  ctx.scale(flipX * scaleX, scaleY);
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, -sz.w * 0.5, -sz.h * sz.anchorY, sz.w, sz.h);
  ctx.restore();

  return {
    topY: y + offsetY - sz.h * sz.anchorY * scaleY,
    w: sz.w * Math.abs(scaleX),
    h: sz.h * scaleY
  };
}

function drawStationSprite(stationId, time) {
  const st = getStation(stationId);
  if (!st) return;
  const job = state.stationJobs[stationId];
  const anim = upgradeAnims[stationId];

  // --- UNGEBAUTER BAUPLATZ (Plattenlager, Plattenfräse, Lackieranlage ab St. 2) ---
  if (!isStationBuilt(stationId)) {
    const b = BUILDINGS[stationId];
    const canAfford = b && state.money >= b.cost;
    ctx.save();
    ctx.fillStyle = canAfford ? 'rgba(255, 242, 178, 0.30)' : 'rgba(245, 232, 200, 0.22)';
    ctx.strokeStyle = canAfford ? 'rgba(210, 145, 24, 0.85)' : 'rgba(110, 68, 28, 0.55)';
    ctx.lineWidth = 2.8;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.ellipse(st.x, st.y + 2, 72, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    drawSpriteAnchored(b ? b.sprite : 'plattenlager', st.x, st.y, {
      alpha: 0.34,
      shadowAlpha: 0.14
    });

    // Schloss-Medaillon in der Mitte des Bauplatzes
    const lockY = st.y - 54 + Math.sin(time * 3 + st.x * 0.01) * 2;
    ctx.save();
    ctx.fillStyle = canAfford ? 'rgba(255, 245, 196, 0.95)' : 'rgba(242, 230, 204, 0.92)';
    ctx.strokeStyle = canAfford ? '#c27e10' : '#6e4521';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(st.x, lockY, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = '18px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🔒', st.x, lockY + 1);
    ctx.restore();
    return;
  }

  // --- PLATTENLAGER (GEBAUT) ---
  if (stationId === 'panelYard') {
    const popBoost = panelPilePop > 0 ? Math.sin(panelPilePop * Math.PI) * 0.12 : 0;
    let scaleX = 1 + popBoost;
    let scaleY = 1 + popBoost;
    if (anim) {
      const p = Math.min(1, anim.elapsed / anim.duration);
      const elastic = 1 + Math.sin(p * Math.PI) * 0.18 * (1 - p * 0.5) - (1 - p) * 0.25;
      scaleX = elastic;
      scaleY = elastic;
    }
    drawSpriteAnchored('plattenlager', st.x, st.y, { scaleX, scaleY });
    const visualPanels = Math.max(0, getItemCount('panels') - getInFlightDeliveryPanels());
    if (visualPanels > 0) {
      drawSpriteAnchored('platten', st.x - 42, st.y + 12, {
        scaleX: 0.72 * scaleX,
        scaleY: 0.72 * scaleY,
        shadowAlpha: 0.24
      });
    }
    return;
  }

  // --- HOLZLAGER (Stamm-Stapel pro Holzart neben dem Tor) ---
  if (stationId === 'lumberyard') {
    const visualByWood = {};
    let totalVisual = 0;
    for (const wId of WOOD_IDS) {
      const cnt = Math.max(0, getItemCount('logs', wId) - getInFlightDeliveryLogs(wId));
      visualByWood[wId] = cnt;
      totalVisual += cnt;
    }

    if (totalVisual <= 0) {
      // Dezente Bodenmarkierung + sanfte Vorschau, damit das Holzlager immer antippbar & erkennbar bleibt
      ctx.save();
      ctx.strokeStyle = 'rgba(110, 62, 22, 0.35)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.ellipse(st.x, st.y, 64, 24, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      drawSpriteAnchored('stamm', st.x, st.y, { alpha: 0.22, shadowAlpha: 0.12 });
      return;
    }

    const popBoost = logPilePop > 0 ? Math.sin(logPilePop * Math.PI) * 0.14 : 0;
    const scale = 1 + popBoost;
    const presentWoods = WOOD_IDS.filter(wId => visualByWood[wId] > 0);

    if (presentWoods.length === 1) {
      const wId = presentWoods[0];
      const spKey = WOOD_TYPES[wId].logSprite;
      if (visualByWood[wId] >= 4) {
        drawSpriteAnchored(spKey, st.x + 28, st.y - 20, {
          scaleX: 0.82 * scale,
          scaleY: 0.82 * scale,
          shadowAlpha: 0.25
        });
      }
      drawSpriteAnchored(spKey, st.x, st.y, {
        scaleX: scale,
        scaleY: scale
      });
    } else {
      // Mehrere Holzarten gleichzeitig sauber gestaffelt nebeneinander anzeigen
      const offsets = presentWoods.length === 2
        ? [{ dx: 24, dy: -18, sc: 0.84 }, { dx: -14, dy: 6, sc: 0.94 }]
        : [{ dx: 34, dy: -24, sc: 0.78 }, { dx: -24, dy: -8, sc: 0.84 }, { dx: 12, dy: 12, sc: 0.90 }];
      for (let i = 0; i < presentWoods.length; i++) {
        const wId = presentWoods[i];
        const off = offsets[i] || { dx: 0, dy: 0, sc: 0.88 };
        drawSpriteAnchored(WOOD_TYPES[wId].logSprite, st.x + off.dx, st.y + off.dy, {
          scaleX: off.sc * scale,
          scaleY: off.sc * scale,
          shadowAlpha: 0.26
        });
      }
    }
    return;
  }

  // --- MASCHINEN-STATIONEN ---
  let spriteKey = getStationSpriteKey(stationId);
  let scaleX = 1;
  let scaleY = 1;
  let rot = 0;

  if (anim) {
    spriteKey = anim.swapped ? anim.newKey : anim.oldKey;
    if (!anim.swapped) {
      const p = Math.min(1, anim.elapsed / 0.42);
      scaleX = 1 + Math.sin(anim.elapsed * 46) * 0.06;
      scaleY = 1 - p * 0.16;
      rot = Math.sin(anim.elapsed * 40) * 0.04;
    } else {
      const p = Math.min(1, (anim.elapsed - 0.42) / (anim.duration - 0.42));
      // Elastisches Aufploppen der neuen Maschine
      const elastic = 1 + Math.sin(p * Math.PI) * 0.16 * (1 - p * 0.5) - (1 - p) * 0.26;
      scaleX = elastic;
      scaleY = elastic;
    }
  } else if (job && (job.phase === 'working' || job.phase === 'drying')) {
    // Lebendiges leichtes Arbeiten der Maschine
    const vib = Math.sin(time * (stationId === 'drying' ? 5 : 18));
    scaleX = 1 + vib * 0.014;
    scaleY = 1 - vib * 0.014;
  }

  drawSpriteAnchored(spriteKey, st.x, st.y, { scaleX, scaleY, rot });
}

function drawWorkerSprite(w, time) {
  if (w.inVan) return;
  const isMoving = w.state === 'walking' || w.state === 'strolling' || w.state === 'walking_to_van';
  const isWorking = w.state === 'working';

  const walkBounce = isMoving ? Math.abs(Math.sin(w.animTime * 11)) * 7 : 0;
  const tilt = isMoving
    ? Math.sin(w.animTime * 11) * 0.065
    : isWorking
      ? Math.sin(w.animTime * 15) * 0.07
      : Math.sin(time * 2.2 + w.id * 1.7) * 0.012;

  const workSquash = isWorking ? Math.sin(w.animTime * 15) * 0.03 : 0;
  const spKey = w.spriteKey || getWorkerSpriteKey(w);

  const info = drawSpriteAnchored(spKey, w.x, w.y, {
    flipX: w.facing < 0,
    rot: tilt,
    offsetY: -walkBounce,
    scaleX: 1 + workSquash,
    scaleY: 1 - workSquash
  });

  // Kleines Abzeichen + Name über dem Kopf (Lehrling = 🎓, Jung = ⭐, Erfahren = 👑)
  const wt = getWorkerTypeInfo(w.type);
  const tagText = `${wt.badge} ${w.name || 'Schreiner'}`;
  const tagH = 22;
  const tagBottomY = (info ? info.topY : (w.y - 106 - walkBounce)) - 4;
  const tagTopY = tagBottomY - tagH;
  ctx.save();
  ctx.font = 'bold 12px Trebuchet MS, sans-serif';
  const tw = Math.max(46, Math.ceil(ctx.measureText(tagText).width) + 14);
  ctx.fillStyle = 'rgba(255, 250, 232, 0.94)';
  ctx.strokeStyle = '#6c3b15';
  ctx.lineWidth = 1.9;
  drawRoundedRect(w.x - tw * 0.5, tagTopY, tw, tagH, 11);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#3d210b';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tagText, w.x, tagTopY + tagH * 0.5 + 0.5);
  ctx.restore();
}

function drawTruckSprite(t) {
  const bounce = t.phase === 'pause' ? 0 : Math.sin(t.bob) * 1.8;
  // Sanftes Ein-/Ausblenden ganz aussen vor dem Tor
  const edgeFade = Math.min(1, t.progress * 5.5);
  const clipPoly = getCurrentLayout().gateClipPoly;

  ctx.save();
  // Clip auf Innenraum + Toröffnung, damit der Laster sauber durchs Tor fährt
  ctx.beginPath();
  ctx.moveTo(clipPoly[0][0], clipPoly[0][1]);
  for (let i = 1; i < clipPoly.length; i++) {
    ctx.lineTo(clipPoly[i][0], clipPoly[i][1]);
  }
  ctx.closePath();
  ctx.clip();

  // Gespiegelt (flipX: true), damit das Führerhaus nach links-unten in die Werkstatt schaut
  drawSpriteAnchored('lastwagen', t.x, t.y, {
    flipX: true,
    offsetY: bounce,
    alpha: edgeFade,
    shadowAlpha: 0.36
  });

  // Bei Anlieferung: passendes Stamm-, Platten- oder Kleinmaterialbild sichtbar auf der Ladefläche!
  if (t.kind === 'delivery' && !t.unloaded) {
    const wInfo = WOOD_TYPES[t.wood] || WOOD_TYPES.fichte;
    drawSpriteAnchored(wInfo.logSprite, t.x + 24, t.y - 62 + bounce, {
      scaleX: 0.72,
      scaleY: 0.72,
      alpha: edgeFade,
      noShadow: true
    });
  } else if (t.kind === 'panelDelivery' && !t.unloaded) {
    drawSpriteAnchored('platten', t.x + 24, t.y - 60 + bounce, {
      scaleX: 0.86,
      scaleY: 0.86,
      alpha: edgeFade,
      noShadow: true
    });
  } else if (t.kind === 'supplyDelivery' && !t.unloaded) {
    const spKey = t.spriteKey || (SUPPLIES[t.itemKey] ? SUPPLIES[t.itemKey].sprite : 'mat_leim');
    drawSpriteAnchored(spKey, t.x + 24, t.y - 58 + bounce, {
      scaleX: 0.92,
      scaleY: 0.92,
      alpha: edgeFade,
      noShadow: true
    });
  }
  ctx.restore();
}

function drawDeliveryVanSprite(x, y, progress, moving, time, driverName = '') {
  const bounce = moving ? Math.sin(time * 18) * 1.6 : 0;
  const edgeFade = Math.min(1, progress * 5.5);
  const clipPoly = getCurrentLayout().gateClipPoly;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(clipPoly[0][0], clipPoly[0][1]);
  for (let i = 1; i < clipPoly.length; i++) {
    ctx.lineTo(clipPoly[i][0], clipPoly[i][1]);
  }
  ctx.closePath();
  ctx.clip();

  // Ungeflippt (flipX: false): Motorhaube/Front zeigt Richtung Tor aussen, Hecktüren zur Werkstatt!
  // Fährt vorwärts hinaus und rangiert rückwärts wieder korrekt in die obere Spur ein.
  drawSpriteAnchored('lieferwagen', x, y, {
    flipX: false,
    offsetY: bounce,
    alpha: edgeFade,
    shadowAlpha: 0.34
  });

  if (driverName && edgeFade > 0.35) {
    const tag = `🚐 ${driverName}`;
    ctx.font = 'bold 12px Trebuchet MS, sans-serif';
    const tw = ctx.measureText(tag).width + 16;
    const by = y - 114 + bounce;
    ctx.globalAlpha = edgeFade;
    ctx.fillStyle = 'rgba(42, 92, 26, 0.92)';
    ctx.strokeStyle = '#d8f5a2';
    ctx.lineWidth = 1.6;
    drawRoundedRect(x - tw * 0.5, by, tw, 21, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(tag, x, by + 14.5);
  }
  ctx.restore();
}

function drawSpeechBubble(x, y, spriteKey, time, phaseOffset = 0, woodId = null, lacquered = false) {
  const bob = Math.sin(time * 5 + phaseOffset) * 2.5;
  const by = y + bob;
  const isPlatte = woodId === 'platte';
  const wood = (!isPlatte && woodId) ? WOOD_TYPES[woodId] : null;

  ctx.save();
  ctx.fillStyle = lacquered ? '#fffbe2' : '#fffdf5';
  ctx.strokeStyle = lacquered ? '#d99814' : (isPlatte ? '#3a6b7d' : (wood ? wood.borderColor : '#6c3e18'));
  ctx.lineWidth = lacquered ? 2.8 : 2.4;

  // Runde Sprechblase
  ctx.beginPath();
  ctx.arc(x, by, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Kleines Dreieck unten
  ctx.beginPath();
  ctx.moveTo(x - 6, by + 18);
  ctx.lineTo(x, by + 27);
  ctx.lineTo(x + 6, by + 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Naht innen überdecken
  ctx.fillStyle = lacquered ? '#fffbe2' : '#fffdf5';
  ctx.beginPath();
  ctx.arc(x, by, 19.5, 0, Math.PI * 2);
  ctx.fill();

  // Mini-Bild in der Sprechblase
  const img = IMAGES[spriteKey];
  if (img && img.complete && img.naturalWidth > 0) {
    const maxDim = 28;
    const ratio = Math.min(maxDim / img.naturalWidth, maxDim / img.naturalHeight);
    const dw = img.naturalWidth * ratio;
    const dh = img.naturalHeight * ratio;
    ctx.drawImage(img, x - dw * 0.5, by - dh * 0.5, dw, dh);
  }

  // Farbton-Punkt der Holzart oder Platte
  if (wood || isPlatte) {
    ctx.fillStyle = isPlatte ? '#e5f2f7' : wood.color;
    ctx.strokeStyle = isPlatte ? '#3a6b7d' : '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 15, by + 13, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Glanz-Sternchen bei Lackieranlage
  if (lacquered) {
    ctx.font = '13px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✨', x - 14, by - 14);
  }
  ctx.restore();
}

function drawStationOverlays(time) {
  for (const id of getActiveStationIds()) {
    const st = getStation(id);
    if (!st) continue;
    const built = isStationBuilt(id);
    const bInfo = BUILDINGS[id] || null;
    const lvl = state.machines[id] || 1;
    const spriteKey = getStationSpriteKey(id);
    const sz = getSpriteDrawSize(spriteKey);
    const topY = st.y - sz.h * sz.anchorY;

    // --- NAMENSSCHILD UNTER DER STATION / DEM BAUPLATZ ---
    let labelText = '';
    if (!built && bInfo) {
      labelText = `🔒 ${bInfo.name} · ${bInfo.cost} CHF`;
    } else if (MACHINES[id]) {
      labelText = `${st.name} · St.${lvl}`;
    } else if (id === 'lumberyard') {
      labelText = `${st.name} (${getItemCount('logs')})`;
    } else if (id === 'panelYard') {
      labelText = `${st.name} (${getItemCount('panels')})`;
    } else {
      labelText = st.name;
    }

    ctx.save();
    ctx.font = 'bold 13.5px Trebuchet MS, sans-serif';
    const tw = ctx.measureText(labelText).width + 20;
    const ly = st.y + 14;
    if (!built) {
      const canAfford = bInfo && state.money >= bInfo.cost;
      ctx.fillStyle = canAfford ? 'rgba(130, 74, 12, 0.90)' : 'rgba(72, 46, 24, 0.80)';
      ctx.strokeStyle = canAfford ? '#ffe074' : '#c9aa76';
    } else {
      ctx.fillStyle = 'rgba(72, 38, 14, 0.88)';
      ctx.strokeStyle = '#e7bd75';
    }
    ctx.lineWidth = 1.8;
    drawRoundedRect(st.x - tw * 0.5, ly, tw, 23, 11.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff5dc';
    ctx.textAlign = 'center';
    ctx.fillText(labelText, st.x, ly + 16);
    ctx.restore();

    if (!built) continue;

    // --- FORTSCHRITTSBALKEN & SPRECHBLASE ÜBER DER AKTIVEN STATION ---
    const job = state.stationJobs[id];
    if (!job) continue;

    let pct = 0;
    let remText = 'Wartet…';
    if (job.phase === 'loading') {
      pct = Math.min(1, (job.loadElapsed || 0) / job.loadDuration) * 0.15;
      remText = 'Stapeln…';
    } else if (job.phase === 'working' || job.phase === 'drying') {
      pct = Math.min(1, job.elapsed / job.duration);
      const rem = Math.max(0.1, job.duration - job.elapsed);
      remText = formatSeconds(rem);
    }

    const activePulse = Math.sin(time * 7) * 1.5;
    const barW = 104;
    const barH = 20;
    const bx = st.x - barW * 0.5;
    const by = topY - 26 + activePulse;

    ctx.save();
    ctx.fillStyle = 'rgba(60, 32, 10, 0.92)';
    drawRoundedRect(bx - 3, by - 3, barW + 6, barH + 6, 10);
    ctx.fill();

    ctx.fillStyle = '#d9c29c';
    drawRoundedRect(bx, by, barW, barH, 7);
    ctx.fill();

    if (pct > 0.01) {
      const fillGrad = ctx.createLinearGradient(bx, by, bx, by + barH);
      if (id === 'paintBooth') {
        fillGrad.addColorStop(0, '#ffe366');
        fillGrad.addColorStop(1, '#df9a18');
      } else if (id === 'panelSaw' || job.wood === 'platte') {
        fillGrad.addColorStop(0, '#6bd3dc');
        fillGrad.addColorStop(1, '#2b8fa3');
      } else {
        fillGrad.addColorStop(0, '#78e051');
        fillGrad.addColorStop(1, '#3b9c28');
      }
      ctx.fillStyle = fillGrad;
      drawRoundedRect(bx, by, Math.max(12, barW * pct), barH, 7);
      ctx.fill();
    }

    ctx.fillStyle = '#2c1705';
    ctx.font = 'bold 12px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(remText, st.x, by + 14.5);
    ctx.restore();

    // Sprechblase mit Bild + Holzart/Platte-Punkt über dem Fortschrittsbalken der Station
    const jobWood = job.wood || 'fichte';
    const bubbleSprite = job.bubbleKey || getItemImageKey(job.outputKey, jobWood);
    drawSpeechBubble(st.x, by - 32, bubbleSprite, time, st.x * 0.01, jobWood, Boolean(job.bubbleLacquered || job.outputLacquered));
  }

  // Sprechblase über laufenden Arbeitern (oberhalb des Namensschilds!)
  for (const w of workers) {
    if (!w.inVan && (w.state === 'walking' || w.state === 'walking_to_van') && w.bubbleKey) {
      drawSpeechBubble(w.x, w.y - 172, w.bubbleKey, time, w.id * 1.4, w.bubbleWood, Boolean(w.bubbleLacquered));
    }
  }
}

function drawParticlesAndFX() {
  for (const p of particles) {
    const a = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = p.type === 'steam'
      ? a * 0.65
      : (p.type === 'sprayMist' ? a * 0.58 : (p.type === 'dustCloud' ? a * 0.85 : a));
    ctx.translate(p.x, p.y);
    if (p.type === 'shaving') {
      ctx.rotate(p.rot || 0);
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.7, 0, Math.PI * 1.4);
      ctx.stroke();
    } else if (p.type === 'sprayMist') {
      const grad = ctx.createRadialGradient(0, 0, p.size * 0.1, 0, 0, p.size);
      grad.addColorStop(0, p.color);
      grad.addColorStop(0.55, 'rgba(255, 248, 220, 0.45)');
      grad.addColorStop(1, 'rgba(255, 248, 220, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === 'sparkle') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.lineTo(p.size * 0.35, -p.size * 0.35);
      ctx.lineTo(p.size, 0);
      ctx.lineTo(p.size * 0.35, p.size * 0.35);
      ctx.lineTo(0, p.size);
      ctx.lineTo(-p.size * 0.35, p.size * 0.35);
      ctx.lineTo(-p.size, 0);
      ctx.lineTo(-p.size * 0.35, -p.size * 0.35);
      ctx.closePath();
      ctx.fill();
    } else if (p.type === 'confetti') {
      ctx.rotate(p.rot || 0);
      const flip = Math.cos((p.wobble || 0) * 1.4);
      ctx.fillStyle = p.color;
      ctx.fillRect(-(p.w || 8) * 0.5, -(p.h || 5) * 0.5 * flip, p.w || 8, Math.max(1.5, Math.abs((p.h || 5) * flip)));
    } else if (p.type === 'dustCloud') {
      const grad = ctx.createRadialGradient(0, 0, p.size * 0.1, 0, 0, p.size);
      grad.addColorStop(0, p.color);
      grad.addColorStop(1, 'rgba(242, 228, 200, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Fliegbilder (fertige Möbel fliegen sichtbar zur Lageranzeige / Lieferung!)
  for (const f of flyingImages) {
    const img = IMAGES[f.spriteKey];
    if (!img || !img.complete || img.naturalWidth === 0) continue;
    const t = Math.min(1, f.elapsed / f.duration);
    const inv = 1 - t;
    const x = inv * inv * f.startX + 2 * inv * t * f.ctrlX + t * t * f.endX;
    const y = inv * inv * f.startY + 2 * inv * t * f.ctrlY + t * t * f.endY;
    const scale = 0.65 + Math.sin(t * Math.PI) * 0.55 - t * 0.25;
    const alpha = t > 0.78 ? Math.max(0, (1 - t) / 0.22) : 1;
    const target = 72 * scale;
    const ratio = Math.min(target / img.naturalWidth, target / img.naturalHeight);
    const dw = img.naturalWidth * ratio;
    const dh = img.naturalHeight * ratio;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * Math.PI * 2) * 0.14);
    ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
    if (f.wood && WOOD_TYPES[f.wood]) {
      ctx.fillStyle = WOOD_TYPES[f.wood].color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dw * 0.34, -dh * 0.34, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (f.lacquered) {
      ctx.font = '18px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✨', -dw * 0.34, -dh * 0.36);
    }
    ctx.restore();
  }

  for (const f of floatingTexts) {
    const a = Math.max(0, Math.min(1, f.life / 0.45));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = `900 ${f.size}px Trebuchet MS, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = 'rgba(56, 28, 6, 0.92)';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
    ctx.restore();
  }
}

function render(time) {
  ctx.clearRect(0, 0, camera.viewportW, camera.viewportH);
  ctx.save();
  ctx.translate(camera.viewportW * 0.5, camera.viewportH * 0.5);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);

  // 1. Werkstatt-Innenraum (Stufe 1–3, inkl. Ausbau-Überblendung)
  drawBackground();

  // 2. Boden-Markierungen & Tippeffekte
  drawFloorHighlights(time);

  // 3. Tiefensortierte Liste streng nach y (Bodenkontakt)
  const drawables = [];

  for (const id of getActiveStationIds()) {
    const st = getStation(id);
    if (st) drawables.push({ y: st.y, draw: () => drawStationSprite(id, time) });
  }

  // Bei grösserer Werkstatt (Stufe 2/3): alle freigeschalteten Vorgänger-Maschinen ebenfalls sichtbar
  for (const ex of getExtraMachineDrawList()) {
    drawables.push({
      y: ex.y,
      draw: () => drawSpriteAnchored(ex.spriteKey, ex.x, ex.y, {
        scaleX: ex.scale,
        scaleY: ex.scale,
        shadowAlpha: 0.28
      })
    });
  }

  // Fertiges Möbelstück als Deko-Vorschau neben der Möbelwerkstatt, wenn Bestand > 0
  const dispFurn = getDisplayFurnitureInfo();
  if (dispFurn) {
    const dispSpot = getCurrentLayout().furnitureDisplaySpot;
    drawables.push({
      y: dispSpot.y,
      draw: () => {
        drawSpriteAnchored(dispFurn.spriteKey, dispSpot.x, dispSpot.y);
        if (dispFurn.lacquered) {
          ctx.save();
          const pulse = 0.72 + Math.sin(time * 5.2) * 0.28;
          ctx.globalAlpha = pulse;
          ctx.font = '18px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('✨', dispSpot.x + 22, dispSpot.y - 48 + Math.sin(time * 4) * 3);
          ctx.restore();
        }
      }
    });
  }

  for (const w of workers) {
    if (!w.inVan) {
      drawables.push({ y: w.y, draw: () => drawWorkerSprite(w, time) });
    }
  }

  // Lieferwagen am Tor (geparkt oder bei Auslieferung rein-/rausfahrend)
  const layout = getCurrentLayout();
  const outgoing = state.outgoingDeliveries || [];
  let hasMovingOrAwayVan = false;
  let hasBoardingVan = false;
  for (const del of outgoing) {
    if (del.status === 'walking_to_van' || del.status === 'waiting_worker') {
      hasBoardingVan = true;
    } else if (del.status === 'driving_out' || del.status === 'returning') {
      hasMovingOrAwayVan = true;
      const ease = 1 - Math.pow(1 - del.vanProgress, del.status === 'returning' ? 2.0 : 1.8);
      const vx = layout.vanOut.x + (layout.vanSpot.x - layout.vanOut.x) * ease;
      const vy = layout.vanOut.y + (layout.vanSpot.y - layout.vanOut.y) * ease;
      const dName = del.workerName || '';
      drawables.push({
        y: vy,
        draw: () => drawDeliveryVanSprite(vx, vy, del.vanProgress, true, time, dName)
      });
    } else if (del.status === 'delivering') {
      hasMovingOrAwayVan = true;
    }
  }
  // Geparkten Lieferwagen am Tor zeigen, wenn kein Wagen unterwegs ist ODER ein Mitarbeiter gerade einsteigt
  if ((!hasMovingOrAwayVan || hasBoardingVan) && layout.vanSpot) {
    const vs = layout.vanSpot;
    drawables.push({
      y: vs.y,
      draw: () => drawDeliveryVanSprite(vs.x, vs.y, 1, false, time, '')
    });
  }

  for (const t of trucks) {
    drawables.push({ y: t.y, draw: () => drawTruckSprite(t) });
  }

  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.draw();

  // 4. Partikel, Konfetti, Fliegbilder & Schwebetexte
  drawParticlesAndFX();

  // 5. Schilder, Fortschrittsbalken & Sprechblasen (immer gut lesbar obenauf)
  drawStationOverlays(time);

  ctx.restore();
}

// ==========================================================================
// EINSTIEGS-TIPP (HILFT KINDERN DURCH DEN ERSTEN DURCHLAUF)
// ==========================================================================
function getGuidedStationId() {
  if (state.stats.ordersCompleted >= 1) return null;
  if (countReadyOrders() > 0) return null;
  if (getItemCount('planed') >= 2 && !state.stationJobs.workbench) return 'workbench';
  if (getItemCount('dried') >= 1 && !state.stationJobs.planer) return 'planer';
  if (getItemCount('rough') >= 1 && !state.stationJobs.drying) return 'drying';
  if (getItemCount('logs') >= 1 && !state.stationJobs.saw) return 'saw';
  return null;
}

function updateHintBanner() {
  const banner = document.getElementById('hint-banner');
  const textEl = document.getElementById('hint-text');
  if (!banner || !textEl) return;

  if (state.stats.ordersCompleted >= 2) {
    banner.classList.add('hidden');
    return;
  }

  let msg = '';
  const hasIncoming = state.incomingDeliveries && state.incomingDeliveries.length > 0;
  const hasOutgoing = state.outgoingDeliveries && state.outgoingDeliveries.length > 0;
  if (countReadyOrders() > 0) {
    msg = 'Super! Ein Auftrag ist bereit – tippe unten auf «Aufträge» zum Ausliefern!';
  } else if (hasOutgoing) {
    const waiting = state.outgoingDeliveries.some(d => d.status === 'waiting_worker');
    msg = waiting
      ? 'Ein Auftrag wartet auf einen freien Jungschreiner/Erfahrenen zur Auslieferung!'
      : '🚐 Dein Lieferwagen bringt den Auftrag zum Kunden – gleich gibt es Geld & XP!';
  } else if (state.stats.ordersCompleted === 1 && state.machines.saw === 1 && state.money >= 400) {
    msg = 'Klasse verdient! Schau im «Shop» vorbei und hol dir die Bandsäge!';
  } else if (Object.values(state.stationJobs).some(Boolean)) {
    msg = 'Dein Schreiner ist fleissig an der Arbeit…';
  } else if (getItemCount('planed') >= 2) {
    msg = 'Tippe auf die Möbelwerkstatt und baue deinen ersten Hocker!';
  } else if (getItemCount('dried') >= 1) {
    msg = 'Jetzt auf die Hobelstation tippen, um die Bretter glatt zu hobeln!';
  } else if (getItemCount('rough') >= 1) {
    msg = 'Tippe auf die Trocknung, damit die Klotzbretter trocknen können!';
  } else if (getItemCount('logs') >= 1) {
    msg = 'Super! Tippe jetzt auf die Sägerei, um Klotzbretter zu sägen!';
  } else if (hasIncoming) {
    msg = '🚚 Deine Bestellung ist unterwegs – gleich fährt der Lastwagen durchs Tor!';
  } else if (state.stats.logsBought === 0) {
    msg = 'Willkommen im Holzwerk! Tippe unten auf «Stamm kaufen»!';
  }

  if (msg) {
    textEl.textContent = msg;
    banner.classList.remove('hidden');
  } else {
    banner.classList.add('hidden');
  }
}

// ==========================================================================
// UI-AKTUALISIERUNG, TOASTS & FLIEGENDE MÜNZEN
// ==========================================================================
const elMoney = document.getElementById('hud-money');
const elMoneyPill = document.getElementById('money-pill');
const elLevel = document.getElementById('hud-level');
const elXpText = document.getElementById('hud-xp-text');
const elXpFill = document.getElementById('hud-xp-fill');
const elInvLogs = document.getElementById('inv-logs');
const elInvRough = document.getElementById('inv-rough');
const elInvDried = document.getElementById('inv-dried');
const elInvPlaned = document.getElementById('inv-planed');
const elInvPanels = document.getElementById('inv-panels');
const elInvPanelCuts = document.getElementById('inv-panelCuts');
const elInvCncParts = document.getElementById('inv-cncParts');
const elSlotPanels = document.getElementById('inv-slot-panels');
const elSlotPanelCuts = document.getElementById('inv-slot-panelCuts');
const elSlotCncParts = document.getElementById('inv-slot-cncParts');
const elInvLeim = document.getElementById('inv-leim');
const elInvSchrauben = document.getElementById('inv-schrauben');
const elInvDuebel = document.getElementById('inv-duebel');
const elSlotLeim = document.getElementById('inv-slot-leim');
const elSlotSchrauben = document.getElementById('inv-slot-schrauben');
const elSlotDuebel = document.getElementById('inv-slot-duebel');
const elInvImgFurniture = document.getElementById('inv-img-furniture');
const elTransitBar = document.getElementById('transit-bar');
const elBtnTransitIncoming = document.getElementById('btn-transit-incoming');
const elTransitIncomingTitle = document.getElementById('transit-incoming-title');
const elTransitIncomingSub = document.getElementById('transit-incoming-sub');
const elBtnTransitOutgoing = document.getElementById('btn-transit-outgoing');
const elTransitOutgoingTitle = document.getElementById('transit-outgoing-title');
const elTransitOutgoingSub = document.getElementById('transit-outgoing-sub');
const elInventoryBar = document.getElementById('inventory-bar');
const elInvFurniture = document.getElementById('inv-furniture');
const elInvDotsLogs = document.getElementById('inv-dots-logs');
const elInvDotsRough = document.getElementById('inv-dots-rough');
const elInvDotsDried = document.getElementById('inv-dots-dried');
const elInvDotsPlaned = document.getElementById('inv-dots-planed');
const elInvDotsFurniture = document.getElementById('inv-dots-furniture');
const elInvImgLogs = document.getElementById('inv-img-logs');
const elInvImgRough = document.getElementById('inv-img-rough');
const elInvImgDried = document.getElementById('inv-img-dried');
const elInvImgPlaned = document.getElementById('inv-img-planed');
const elBadgeOrders = document.getElementById('badge-orders');
const elOrdersSub = document.getElementById('btn-orders-sub');
const elBadgeShop = document.getElementById('badge-shop');
const elBtnBuyLog = document.getElementById('btn-buy-log');
const elBtnBuyLogSub = document.getElementById('btn-buy-log-sub');
const elBtnBuyPanel = document.getElementById('btn-buy-panel');
const elHudShopName = document.getElementById('hud-shop-name');
const elGameShell = document.getElementById('game-shell');
const elMainMenu = document.getElementById('main-menu');
const elMenuViewHome = document.getElementById('menu-view-home');
const elMenuViewNew = document.getElementById('menu-view-new');
const elMenuViewSaves = document.getElementById('menu-view-saves');
const elMenuBtnContinue = document.getElementById('menu-btn-continue');
const elMenuContinueSub = document.getElementById('menu-continue-sub');
const elMenuBtnNew = document.getElementById('menu-btn-new');
const elMenuMusicHint = document.getElementById('menu-music-hint');
const elMenuNewInput = document.getElementById('menu-new-name-input');
const elMenuNewCharCount = document.getElementById('menu-new-char-count');
const elMenuNewDice = document.getElementById('menu-new-dice');
const elMenuNewError = document.getElementById('menu-new-error');
const elMenuNewBack = document.getElementById('menu-new-back');
const elMenuNewCancel = document.getElementById('menu-new-cancel');
const elMenuNewStart = document.getElementById('menu-new-start');
const elMenuSavesSub = document.getElementById('menu-saves-sub');
const elMenuSavesList = document.getElementById('menu-saves-list');
const elMenuSavesBack = document.getElementById('menu-saves-back');
const elMenuSavesNew = document.getElementById('menu-saves-new');

function syncAudioButtonsUI() {
  const musicPairs = [
    {
      btn: document.getElementById('btn-music'),
      on: document.getElementById('icon-music-on'),
      off: document.getElementById('icon-music-off')
    },
    {
      btn: document.getElementById('menu-btn-music'),
      on: document.getElementById('menu-icon-music-on'),
      off: document.getElementById('menu-icon-music-off')
    }
  ];
  for (const p of musicPairs) {
    if (p.on) p.on.classList.toggle('hidden', !Sound.musicEnabled);
    if (p.off) p.off.classList.toggle('hidden', Sound.musicEnabled);
    if (p.btn) {
      p.btn.classList.toggle('is-muted', !Sound.musicEnabled);
      p.btn.setAttribute('aria-pressed', Sound.musicEnabled ? 'true' : 'false');
      p.btn.title = Sound.musicEnabled ? 'Musik ausstellen' : 'Musik einschalten';
    }
  }

  const soundPairs = [
    {
      btn: document.getElementById('btn-sound'),
      on: document.getElementById('icon-sound-on'),
      off: document.getElementById('icon-sound-off')
    },
    {
      btn: document.getElementById('menu-btn-sound'),
      on: document.getElementById('menu-icon-sound-on'),
      off: document.getElementById('menu-icon-sound-off')
    }
  ];
  for (const p of soundPairs) {
    if (p.on) p.on.classList.toggle('hidden', !Sound.enabled);
    if (p.off) p.off.classList.toggle('hidden', Sound.enabled);
    if (p.btn) {
      p.btn.classList.toggle('is-muted', !Sound.enabled);
      p.btn.setAttribute('aria-pressed', Sound.enabled ? 'true' : 'false');
      p.btn.title = Sound.enabled ? 'Geräusche ausstellen' : 'Geräusche einschalten';
    }
  }

  if (elMenuMusicHint) {
    const hideHint = !Sound.musicEnabled || Sound.musicStarted;
    elMenuMusicHint.classList.toggle('hidden', hideHint);
  }
}

function toggleMusicSetting() {
  const nextOn = !Sound.musicEnabled;
  Sound.setMusicEnabled(nextOn);
  if (state) state.musicEnabled = Sound.musicEnabled;
  if (Sound.enabled) {
    Sound.unlock(true);
    Sound.tap();
  }
  syncAudioButtonsUI();
  if (appMode === 'playing') {
    saveState(true);
  }
}

function toggleSoundSetting() {
  Sound.enabled = !Sound.enabled;
  writeStoredSoundEnabled(Sound.enabled);
  if (state) state.soundEnabled = Sound.enabled;
  if (Sound.enabled) {
    Sound.unlock();
    Sound.tap();
  } else {
    Sound.stopAllSfx();
  }
  syncAudioButtonsUI();
  if (appMode === 'playing') {
    saveState(true);
  }
}

function renderHudWoodDots(container, countsByWood) {
  if (!container) return;
  const visibleWoods = WOOD_IDS.filter(wId => isWoodUnlocked(wId) || (countsByWood[wId] || 0) > 0);
  container.innerHTML = visibleWoods.map(wId => {
    const cnt = countsByWood[wId] || 0;
    const wInfo = WOOD_TYPES[wId];
    return `<span class="wood-dot-item ${cnt === 0 ? 'zero' : ''}" title="${wInfo.name}: ${cnt}"><i class="wood-dot wood-${wId}"></i>${cnt}</span>`;
  }).join('');
}

function pickDominantWood(countsByWood) {
  let best = 'fichte';
  let bestCnt = 0;
  for (const wId of WOOD_IDS) {
    const c = countsByWood[wId] || 0;
    if (c > bestCnt) {
      bestCnt = c;
      best = wId;
    }
  }
  return best;
}

function updateHud() {
  if (elHudShopName) {
    elHudShopName.textContent = sanitizeShopName(state && state.shopName, 'Meine Schreinerei');
  }
  elMoney.textContent = state.money;
  elLevel.textContent = state.level;

  const prevLvlXp = getXpForLevel(state.level - 1);
  const nextLvlXp = getXpForLevel(state.level);
  const curXp = Math.max(0, state.xp - prevLvlXp);
  const span = Math.max(1, nextLvlXp - prevLvlXp);
  const pct = Math.min(100, Math.round((curXp / span) * 100));
  elXpText.textContent = `${curXp} / ${span} XP`;
  elXpFill.style.width = `${pct}%`;

  const furnByWood = {
    fichte: getTotalFurnitureCount('fichte'),
    eiche: getTotalFurnitureCount('eiche'),
    nuss: getTotalFurnitureCount('nuss')
  };

  elInvLogs.textContent = getItemCount('logs');
  elInvRough.textContent = getItemCount('rough');
  elInvDried.textContent = getItemCount('dried');
  elInvPlaned.textContent = getItemCount('planed');
  elInvFurniture.textContent = getTotalFurnitureCount();

  const panelCount = getItemCount('panels');
  const cutCount = getItemCount('panelCuts');
  const cncCount = getItemCount('cncParts');
  const panelFurnCount = getTotalPanelFurnitureCount();
  const totalLacq = getTotalLacqueredCount();
  const showPanelSlots = state.workshopLevel >= 2 || panelCount > 0 || cutCount > 0 || cncCount > 0 || panelFurnCount > 0;

  if (elInvPanels) elInvPanels.textContent = panelCount;
  if (elInvPanelCuts) elInvPanelCuts.textContent = cutCount;
  if (elInvCncParts) elInvCncParts.textContent = cncCount;
  if (elSlotPanels) elSlotPanels.classList.toggle('hidden', !showPanelSlots);
  if (elSlotPanelCuts) elSlotPanelCuts.classList.toggle('hidden', !showPanelSlots);
  if (elSlotCncParts) elSlotCncParts.classList.toggle('hidden', !showPanelSlots);
  if (elInventoryBar) elInventoryBar.classList.toggle('has-panels', showPanelSlots);

  renderHudWoodDots(elInvDotsLogs, state.inv.logs);
  renderHudWoodDots(elInvDotsRough, state.inv.rough);
  renderHudWoodDots(elInvDotsDried, state.inv.dried);
  renderHudWoodDots(elInvDotsPlaned, state.inv.planed);
  renderHudWoodDots(elInvDotsFurniture, furnByWood);
  if (elInvDotsFurniture) {
    if (panelFurnCount > 0) {
      elInvDotsFurniture.innerHTML += `<span class="wood-dot-item" title="Plattenmöbel: ${panelFurnCount}"><i class="wood-dot wood-platte"></i>${panelFurnCount}</span>`;
    }
    if (totalLacq > 0) {
      elInvDotsFurniture.innerHTML += `<span class="hud-lacquer-chip" title="Lackierte Massivholzmöbel: ${totalLacq}">✨${totalLacq}</span>`;
    }
  }

  // Kleinmaterial-Bestand oben (rot blinkend, wenn < 10)
  const leimCnt = getSupplyCount('leim');
  const schrCnt = getSupplyCount('schrauben');
  const duebCnt = getSupplyCount('duebel');
  if (elInvLeim) elInvLeim.textContent = leimCnt;
  if (elInvSchrauben) elInvSchrauben.textContent = schrCnt;
  if (elInvDuebel) elInvDuebel.textContent = duebCnt;
  if (elSlotLeim) elSlotLeim.classList.toggle('low-stock', leimCnt < SUPPLY_LOW_THRESHOLD);
  if (elSlotSchrauben) elSlotSchrauben.classList.toggle('low-stock', schrCnt < SUPPLY_LOW_THRESHOLD);
  if (elSlotDuebel) elSlotDuebel.classList.toggle('low-stock', duebCnt < SUPPLY_LOW_THRESHOLD);

  // Passende Stamm-, Bretter- & Möbel-Icons je nach Bestand
  if (elInvImgLogs) elInvImgLogs.src = ASSET_FILES[WOOD_TYPES[pickDominantWood(state.inv.logs)].logSprite];
  if (elInvImgRough) elInvImgRough.src = ASSET_FILES[WOOD_TYPES[pickDominantWood(state.inv.rough)].boardSprite];
  if (elInvImgDried) elInvImgDried.src = ASSET_FILES[WOOD_TYPES[pickDominantWood(state.inv.dried)].boardSprite];
  if (elInvImgPlaned) elInvImgPlaned.src = ASSET_FILES[WOOD_TYPES[pickDominantWood(state.inv.planed)].boardSprite];
  if (elInvImgFurniture) {
    const dispF = getDisplayFurnitureInfo();
    elInvImgFurniture.src = ASSET_FILES[dispF ? dispF.spriteKey : 'moebel_hocker'];
  }

  if (elBtnBuyLogSub) {
    if (state.workshopLevel >= 3) elBtnBuyLogSub.textContent = '3 Holzarten';
    else if (state.workshopLevel >= 2) elBtnBuyLogSub.textContent = 'Fichte · Eiche';
    else elBtnBuyLogSub.textContent = 'ab 50 CHF';
  }
  elBtnBuyLog.disabled = false;

  if (elBtnBuyPanel) {
    elBtnBuyPanel.classList.toggle('hidden', !state.buildings.panelYard);
  }

  const ready = countReadyOrders();
  const outList = state.outgoingDeliveries || [];
  const waitingOut = outList.filter(d => d.status === 'waiting_worker').length;
  if (ready > 0) {
    elBadgeOrders.textContent = ready;
    elBadgeOrders.classList.remove('hidden');
    elOrdersSub.textContent = `${ready} bereit!`;
  } else if (outList.length > 0) {
    elBadgeOrders.classList.add('hidden');
    elOrdersSub.textContent = waitingOut > 0
      ? `${waitingOut} wartet`
      : `${outList.length} unterwegs`;
  } else {
    elBadgeOrders.classList.add('hidden');
    elOrdersSub.textContent = `${state.orders.length} offen`;
  }

  const lowSupplyNeedShop = SUPPLY_IDS.some(id => getSupplyCount(id) < SUPPLY_LOW_THRESHOLD && state.money >= SUPPLIES[id].price);
  if (hasAffordableUpgrade() || lowSupplyNeedShop) {
    elBadgeShop.classList.remove('hidden');
  } else {
    elBadgeShop.classList.add('hidden');
  }

  syncAudioButtonsUI();

  updateLiveTransitDom();
  updateHintBanner();
}

function updateLiveTransitDom() {
  const incoming = state.incomingDeliveries || [];
  const outgoing = state.outgoingDeliveries || [];

  if (elTransitBar) {
    elTransitBar.classList.toggle('hidden', incoming.length === 0 && outgoing.length === 0);
  }

  if (elBtnTransitIncoming) {
    if (incoming.length > 0) {
      elBtnTransitIncoming.classList.remove('hidden');
      const next = incoming.reduce((a, b) => (a.remaining <= b.remaining ? a : b));
      if (elTransitIncomingTitle) {
        elTransitIncomingTitle.textContent = `Unterwegs (${incoming.length})`;
      }
      if (elTransitIncomingSub) {
        elTransitIncomingSub.textContent = next.arriving
          ? `${next.label} fährt ein…`
          : `${next.label} · ${formatSeconds(Math.max(0.5, next.remaining))}`;
      }
    } else {
      elBtnTransitIncoming.classList.add('hidden');
    }
  }

  if (elBtnTransitOutgoing) {
    if (outgoing.length > 0) {
      elBtnTransitOutgoing.classList.remove('hidden');
      const waitingCnt = outgoing.filter(d => d.status === 'waiting_worker').length;
      elBtnTransitOutgoing.classList.toggle('waiting', waitingCnt > 0 && waitingCnt === outgoing.length);
      if (elTransitOutgoingTitle) {
        elTransitOutgoingTitle.textContent = waitingCnt === outgoing.length
          ? `Zur Lieferung (${waitingCnt})`
          : `Auslieferung (${outgoing.length})`;
      }
      if (elTransitOutgoingSub) {
        const active = outgoing.find(d => d.status === 'delivering') ||
          outgoing.find(d => d.status === 'returning') ||
          outgoing.find(d => d.status === 'driving_out') ||
          outgoing.find(d => d.status === 'walking_to_van') ||
          outgoing[0];
        if (active.status === 'waiting_worker') {
          elTransitOutgoingSub.textContent = 'Wartet auf Schreiner…';
        } else if (active.status === 'walking_to_van') {
          elTransitOutgoingSub.textContent = `${active.workerName} steigt ein…`;
        } else if (active.status === 'driving_out') {
          elTransitOutgoingSub.textContent = `${active.workerName} fährt los…`;
        } else if (active.status === 'returning') {
          elTransitOutgoingSub.textContent = `${active.workerName} kommt zurück!`;
        } else {
          elTransitOutgoingSub.textContent = `${active.workerName} · ${formatSeconds(Math.max(0.5, active.remaining))}`;
        }
      }
    } else {
      elBtnTransitOutgoing.classList.add('hidden');
    }
  }

  // Live-Countdowns im offenen Modal direkt im DOM aktualisieren (ohne Neuaufbau / ohne Touch-Abbruch!)
  if (!openModal) return;
  for (const d of incoming) {
    const tEl = elModalBody.querySelector(`[data-incoming-timer="${d.id}"]`);
    if (tEl) {
      tEl.textContent = d.arriving ? 'Fährt ins Tor…' : formatSeconds(Math.max(0.5, d.remaining));
    }
    const bEl = elModalBody.querySelector(`[data-incoming-bar="${d.id}"]`);
    if (bEl) {
      const pct = d.arriving ? 100 : Math.max(2, Math.min(100, Math.round(((d.duration - d.remaining) / Math.max(0.1, d.duration)) * 100)));
      bEl.style.width = `${pct}%`;
    }
  }
  for (const del of outgoing) {
    const tEl = elModalBody.querySelector(`[data-outgoing-timer="${del.id}"]`);
    if (tEl) {
      const driver = del.workerName || 'Schreiner';
      if (del.status === 'waiting_worker') tEl.textContent = 'Wartet auf Schreiner';
      else if (del.status === 'walking_to_van') tEl.textContent = `${driver} geht zum Wagen…`;
      else if (del.status === 'driving_out') tEl.textContent = `${driver} fährt raus…`;
      else if (del.status === 'returning') tEl.textContent = `${driver} kommt zurück!`;
      else tEl.textContent = `${driver} · ${formatSeconds(Math.max(0.5, del.remaining))}`;
    }
    const bEl = elModalBody.querySelector(`[data-outgoing-bar="${del.id}"]`);
    if (bEl) {
      let pct = 0;
      if (del.status === 'walking_to_van') pct = 8;
      else if (del.status === 'driving_out') pct = 15;
      else if (del.status === 'returning') pct = 98;
      else if (del.status === 'delivering') {
        pct = Math.max(16, Math.min(96, Math.round(16 + ((del.duration - del.remaining) / Math.max(0.1, del.duration)) * 80)));
      }
      bEl.style.width = `${pct}%`;
    }
  }
}

function flashInventorySlot(itemKey) {
  const slot = document.querySelector(`.inv-slot[data-item="${itemKey}"]`);
  if (!slot) return;
  slot.classList.remove('flash');
  void slot.offsetWidth;
  slot.classList.add('flash');
  setTimeout(() => slot.classList.remove('flash'), 380);
}

function showToast(message, variant = '') {
  const container = document.getElementById('toast-container');
  const div = document.createElement('div');
  div.className = `toast ${variant ? 'toast-' + variant : ''}`;
  div.textContent = message;
  container.appendChild(div);
  setTimeout(() => div.remove(), 3000);
}

function spawnCoinAnimation(amount, compact = false) {
  const overlay = document.getElementById('fx-overlay');
  const targetRect = elMoneyPill.getBoundingClientRect();
  const targetX = targetRect.left + targetRect.width * 0.4;
  const targetY = targetRect.top + targetRect.height * 0.5;
  const startX = window.innerWidth * 0.5;
  const startY = window.innerHeight * 0.52;
  const count = compact
    ? Math.min(6, Math.max(3, Math.round(amount / 60)))
    : Math.min(12, Math.max(5, Math.round(amount / 45)));

  for (let i = 0; i < count; i++) {
    const coin = document.createElement('div');
    coin.className = 'flying-coin';
    coin.textContent = 'Fr';
    const ox = (Math.random() - 0.5) * 90;
    const oy = (Math.random() - 0.5) * 50;
    coin.style.left = `${startX + ox}px`;
    coin.style.top = `${startY + oy}px`;
    overlay.appendChild(coin);

    setTimeout(() => {
      const dx = targetX - (startX + ox);
      const dy = targetY - (startY + oy);
      coin.style.transform = `translate(${dx}px, ${dy}px) scale(0.75)`;
    }, 30 + i * 55);

    setTimeout(() => {
      coin.style.opacity = '0';
      elMoneyPill.classList.add('pop');
      setTimeout(() => elMoneyPill.classList.remove('pop'), 180);
    }, 680 + i * 55);

    setTimeout(() => coin.remove(), 960 + i * 55);
  }
}

// ==========================================================================
// MODALE POP-UPS (MIT PASSENDEN BILDERN AUS assets/)
// ==========================================================================
const elBackdrop = document.getElementById('modal-backdrop');
const elModalTitle = document.getElementById('modal-title');
const elModalSub = document.getElementById('modal-subtitle');
const elModalBody = document.getElementById('modal-body');

function cancelActiveGestures() {
  activePointers.clear();
  gesture.downPointerId = null;
  gesture.isDragging = false;
  gesture.wasMultiTouch = false;
  camera.vx = 0;
  camera.vy = 0;
}

let modalPointerDown = false;
let pendingModalRefresh = false;

function safeRefreshOpenModal(allowedTypes = null) {
  if (!openModal) return;
  if (allowedTypes && !allowedTypes.includes(openModal.type)) return;
  if (openModal.type === 'hire' || openModal.type === 'gameMenu' || openModal.type === 'help') return;
  if (openModal.type === 'shop' && openModal.renamingWorkerId != null) return;
  if (modalPointerDown) {
    pendingModalRefresh = true;
    return;
  }
  const prevScroll = elModalBody ? elModalBody.scrollTop : 0;
  renderModal();
  if (elModalBody) elModalBody.scrollTop = prevScroll;
}

function openStationModal(stationId, tab = null) {
  cancelActiveGestures();
  openModal = { type: 'station', stationId, selectedWood: null, tab: tab || 'massiv' };
  renderModal();
  elBackdrop.classList.remove('hidden');
}

function openNamedModal(type, extra = {}) {
  cancelActiveGestures();
  openModal = { type, ...extra };
  renderModal();
  elBackdrop.classList.remove('hidden');
  if (extra && extra.scrollToId) {
    setTimeout(() => {
      const target = document.getElementById(extra.scrollToId);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  }
}

function openHireModal() {
  cancelActiveGestures();
  const defaultGender = Math.random() < 0.5 ? 'w' : 'm';
  openModal = {
    type: 'hire',
    step: 1,
    selectedType: 'lehrling',
    gender: defaultGender,
    name: pickRandomChName(defaultGender),
    customNameEdited: false
  };
  renderModal();
  elBackdrop.classList.remove('hidden');
}

function closeModal() {
  openModal = null;
  modalPointerDown = false;
  pendingModalRefresh = false;
  elBackdrop.classList.add('hidden');
}

function renderModal() {
  if (!openModal) return;
  elModalBody.innerHTML = '';

  if (openModal.type === 'station') {
    renderStationModal(openModal.stationId);
  } else if (openModal.type === 'orders') {
    renderOrdersModal();
  } else if (openModal.type === 'shop') {
    renderShopModal();
  } else if (openModal.type === 'hire') {
    renderHireModal();
  } else if (openModal.type === 'furniture') {
    renderFurnitureStockModal();
  } else if (openModal.type === 'deliveries') {
    renderDeliveriesModal();
  } else if (openModal.type === 'gameMenu') {
    renderGameMenuModal();
  } else if (openModal.type === 'help') {
    renderHelpModal();
  }
}

function buildIncomingDeliveriesSection(filterKind = null, title = '🚚 Unterwegs (Bestellungen)') {
  const list = (state.incomingDeliveries || []).filter(d => !filterKind || d.kind === filterKind);
  if (list.length === 0) return null;

  const sec = document.createElement('div');
  sec.className = 'transit-section';
  sec.innerHTML = `
    <div class="transit-section-head">
      <h3 class="transit-section-title">${title}</h3>
      <span class="card-badge">${list.length} unterwegs</span>
    </div>
  `;

  const rowsWrap = document.createElement('div');
  rowsWrap.className = 'transit-list';

  for (const d of list) {
    const pct = d.arriving ? 100 : Math.max(2, Math.min(100, Math.round(((d.duration - d.remaining) / Math.max(0.1, d.duration)) * 100)));
    const remTxt = d.arriving ? 'Fährt ins Tor…' : formatSeconds(Math.max(0.5, d.remaining));
    const imgSrc = ASSET_FILES[d.spriteKey] || 'assets/lastwagen.png';
    const row = document.createElement('div');
    row.className = 'transit-row';
    row.innerHTML = `
      <img src="${imgSrc}" class="transit-row-img" alt="${d.label}">
      <div class="transit-row-body">
        <div class="transit-row-top">
          <span>${d.label}</span>
          <span data-incoming-timer="${d.id}">${remTxt}</span>
        </div>
        <div class="transit-progress-track">
          <div class="transit-progress-fill" data-incoming-bar="${d.id}" style="width:${pct}%"></div>
        </div>
      </div>
    `;
    rowsWrap.appendChild(row);
  }
  sec.appendChild(rowsWrap);
  return sec;
}

function renderSupplyReqRowsHtml(reqSupplies) {
  if (!reqSupplies) return '';
  let html = '';
  for (const sId of SUPPLY_IDS) {
    const need = reqSupplies[sId] || 0;
    if (need <= 0) continue;
    const s = SUPPLIES[sId];
    const have = getSupplyCount(sId);
    const ok = have >= need;
    html += `
      <div class="req-row ${ok ? 'ok' : 'missing'}">
        <span class="req-supply-wrap">
          <img src="${ASSET_FILES[s.sprite]}" class="req-supply-icon" alt="">
          <span>${s.name}</span>
        </span>
        <span>${have} / ${need}</span>
      </div>
    `;
  }
  return html;
}

function renderWoodBadgeHtml(woodId, extraClass = '') {
  if (woodId === 'platte') {
    return `<span class="wood-badge wood-badge-platte ${extraClass}"><i class="wood-dot wood-platte"></i>Platte</span>`;
  }
  const w = WOOD_TYPES[woodId] || WOOD_TYPES.fichte;
  return `<span class="wood-badge wood-badge-${w.id} ${extraClass}"><i class="wood-dot wood-${w.id}"></i>${w.name}</span>`;
}

function renderStationModal(stationId) {
  // --- BAUPLATZ (NOCH NICHT GEKAUFTE ANLAGE AB WERKSTATT-STUFE 2) ---
  if (BUILDINGS[stationId] && !isStationBuilt(stationId)) {
    const b = BUILDINGS[stationId];
    const wsOk = state.workshopLevel >= b.reqWorkshop;
    const canBuy = wsOk && state.money >= b.cost;

    elModalTitle.textContent = `Bauplatz – ${b.name}`;
    elModalSub.textContent = 'Kaufe diese Anlage, um sie auf deinem Werkstattboden aufzubauen!';

    const card = document.createElement('div');
    card.className = `game-card ${!wsOk ? 'locked' : (canBuy ? 'ready' : '')}`;
    card.innerHTML = `
      <div class="card-media" style="height: 132px;">
        <img src="${ASSET_FILES[b.sprite]}" alt="${b.name}">
        ${!wsOk ? '<div class="wood-lock-overlay" aria-hidden="true">🔒</div>' : ''}
      </div>
      <div>
        <div class="card-top">
          <h3 class="card-title">🔒 ${b.name}</h3>
          <span class="card-badge ${!wsOk ? 'lock' : ''}">${b.cost} CHF</span>
        </div>
        <p class="card-desc">${b.desc}</p>
      </div>
      <div class="bauplatz-notice">
        <span>🏗️</span>
        <span>${!wsOk ? `Frei ab Werkstatt-Stufe ${b.reqWorkshop}.` : (canBuy ? `Genug Geld vorhanden (${state.money} CHF) – bereit zum Bauen!` : `Du hast ${state.money} CHF – es fehlen noch ${b.cost - state.money} CHF.`)}</span>
      </div>
    `;

    const row = document.createElement('div');
    row.className = 'modal-btn-row';

    const buyBtn = document.createElement('button');
    buyBtn.type = 'button';
    buyBtn.className = 'modal-btn btn-green';
    buyBtn.disabled = !canBuy;
    buyBtn.textContent = !wsOk
      ? `🔒 ab Werkstatt-Stufe ${b.reqWorkshop}`
      : `${b.name} bauen (${b.cost} CHF)`;
    buyBtn.onclick = () => buyBuilding(b.id);
    row.appendChild(buyBtn);

    const shopBtn = document.createElement('button');
    shopBtn.type = 'button';
    shopBtn.className = 'modal-btn btn-blue';
    shopBtn.textContent = 'Alle Anlagen im Shop →';
    shopBtn.onclick = () => openNamedModal('shop');
    row.appendChild(shopBtn);

    card.appendChild(row);
    elModalBody.appendChild(card);
    return;
  }

  // --- PLATTENLAGER (PLATTEN KAUFEN) ---
  if (stationId === 'panelYard') {
    const panelsStock = getItemCount('panels');
    const cutsStock = getItemCount('panelCuts');
    const cncStock = getItemCount('cncParts');
    const canBuy1 = state.money >= PANEL_PRICE;
    const canBuy3 = state.money >= PANEL_PRICE * 3;
    const delivTime = getIncomingDeliveryDuration('panel');
    const panelsTransit = getIncomingCountFor('panel');

    elModalTitle.textContent = 'Platten kaufen – Plattenlager';
    elModalSub.textContent = `Lieferzeit ca. ${formatSeconds(delivTime)} – bestelle rechtzeitig voraus!`;

    const summary = document.createElement('div');
    summary.className = 'station-summary';
    summary.innerHTML = `
      <div class="station-summary-main">
        <img src="assets/plattenlager.png" class="station-preview-img" alt="Plattenlager">
        <div class="station-stats">
          <span class="stat-chip good">Plattenpakete: ${panelsStock}</span>
          ${panelsTransit > 0 ? `<span class="stat-chip">🚚 Unterwegs: +${panelsTransit}</span>` : ''}
          <span class="stat-chip">Zuschnitte: ${cutsStock}</span>
          <span class="stat-chip">CNC-Teile: ${cncStock}</span>
          <span class="stat-chip">Lieferzeit: ${formatSeconds(delivTime)}</span>
        </div>
      </div>
    `;
    elModalBody.appendChild(summary);

    const transitSec = buildIncomingDeliveriesSection('panel', '🚚 Platten unterwegs');
    if (transitSec) elModalBody.appendChild(transitSec);

    const card = document.createElement('div');
    card.className = `game-card ${canBuy1 ? 'ready' : ''}`;
    card.innerHTML = `
      <div class="card-media" style="height: 112px;">
        <img src="assets/platten.png" alt="Plattenpaket">
        ${renderWoodBadgeHtml('platte', 'media-wood-badge')}
      </div>
      <div>
        <div class="card-top">
          <h3 class="card-title">Plattenpaket (Span- &amp; MDF-Platten)</h3>
          <span class="card-badge">${PANEL_PRICE} CHF</span>
        </div>
        <p class="card-desc">Produktionskette: Platten bestellen (${formatSeconds(delivTime)} Lieferzeit) → Plattenfräse (Zuschnitte) → CNC-Fräse → Möbelwerkstatt (Sideboard, Küchenkorpus, Einbauschrank).</p>
      </div>
    `;

    const btnRow = document.createElement('div');
    btnRow.className = 'modal-btn-row';

    const b1 = document.createElement('button');
    b1.type = 'button';
    b1.className = 'modal-btn btn-teal';
    b1.disabled = !canBuy1;
    b1.textContent = `1× Plattenpaket bestellen (${PANEL_PRICE} CHF)`;
    b1.onclick = () => buyPanels(1);
    btnRow.appendChild(b1);

    const b3 = document.createElement('button');
    b3.type = 'button';
    b3.className = 'modal-btn btn-green';
    b3.disabled = !canBuy3;
    b3.textContent = `3× Plattenpakete bestellen (${PANEL_PRICE * 3} CHF)`;
    b3.onclick = () => buyPanels(3);
    btnRow.appendChild(b3);

    card.appendChild(btnRow);
    elModalBody.appendChild(card);

    if (panelsStock > 0 && isStationBuilt('panelSaw')) {
      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'small-skip-btn';
      nextBtn.textContent = 'Weiter zur Plattenfräse →';
      nextBtn.onclick = () => openStationModal('panelSaw');
      elModalBody.appendChild(nextBtn);
    }
    return;
  }

  // --- PLATTENFRÄSE / PLATTENSÄGE (PLATTEN -> ZUSCHNITTE) ---
  if (stationId === 'panelSaw') {
    const job = state.stationJobs.panelSaw;
    const panelsAvail = getItemCount('panels');
    const cutsAvail = getItemCount('panelCuts');
    const workerFactorPreview = getPreviewWorkerTimeFactor();
    const dur = getDuration('panelSaw', PANEL_SAW_BASE_TIME, 'platte', workerFactorPreview);
    const wsInfo = getWorkshopInfo();

    elModalTitle.textContent = 'Plattenfräse / Plattensäge';
    elModalSub.textContent = 'Schneidet Plattenpakete exakt zu Zuschnitten für die CNC-Bearbeitung.';

    const summary = document.createElement('div');
    summary.className = 'station-summary';
    summary.innerHTML = `
      <div class="station-summary-main">
        <img src="assets/plattenfraese.png" class="station-preview-img" alt="Plattenfräse">
        <div class="station-stats">
          <span class="stat-chip ${panelsAvail > 0 ? 'good' : ''}">Plattenpakete: ${panelsAvail}</span>
          <span class="stat-chip">Zuschnitte: ${cutsAvail}</span>
          ${wsInfo.speedBonusPct > 0 ? `<span class="stat-chip good">Werkstatt: +${wsInfo.speedBonusPct}%</span>` : ''}
          <span class="stat-chip">Dauer: ca. ${formatSeconds(dur)}</span>
          <span class="stat-chip ${job ? 'good' : ''}">${job ? 'Aktiv: ' + job.label : 'Bereit'}</span>
        </div>
      </div>
    `;
    elModalBody.appendChild(summary);

    const btnRow = document.createElement('div');
    btnRow.className = 'modal-btn-row';

    const b1 = document.createElement('button');
    b1.type = 'button';
    b1.className = 'modal-btn btn-green';
    b1.disabled = Boolean(job) || panelsAvail < 1;
    b1.textContent = job
      ? 'Schneidet gerade…'
      : panelsAvail < 1
        ? 'Keine Platten vorhanden'
        : `1× Platte zuschneiden → 2 Zuschnitte (${formatSeconds(dur)})`;
    b1.onclick = () => startStationJob('panelSaw', { qty: 1 });
    btnRow.appendChild(b1);

    const b2 = document.createElement('button');
    b2.type = 'button';
    b2.className = 'modal-btn btn-teal';
    b2.disabled = Boolean(job) || panelsAvail < 2;
    b2.textContent = `2× Platten → 4 Zuschnitte (${formatSeconds(dur * 1.65)})`;
    b2.onclick = () => startStationJob('panelSaw', { qty: 2 });
    btnRow.appendChild(b2);

    elModalBody.appendChild(btnRow);

    if (panelsAvail < 1 && !job) {
      const buyHint = document.createElement('button');
      buyHint.type = 'button';
      buyHint.className = 'modal-btn btn-amber';
      buyHint.textContent = isStationBuilt('panelYard') ? 'Platten kaufen öffnen →' : 'Plattenlager bauen (1500 CHF) →';
      buyHint.onclick = () => openStationModal('panelYard');
      elModalBody.appendChild(buyHint);
    } else if (cutsAvail > 0) {
      const cncHint = document.createElement('button');
      cncHint.type = 'button';
      cncHint.className = 'small-skip-btn';
      cncHint.textContent = 'Weiter zur CNC-Bearbeitung (Möbelwerkstatt) →';
      cncHint.onclick = () => openStationModal('workbench', 'panels');
      elModalBody.appendChild(cncHint);
    }
    return;
  }

  // --- LACKIERANLAGE (VEREDELUNG NUR FÜR MASSIVHOLZMÖBEL) ---
  if (stationId === 'paintBooth') {
    const job = state.stationJobs.paintBooth;
    const workerFactorPreview = getPreviewWorkerTimeFactor();
    const totalLacq = getTotalLacqueredCount();

    elModalTitle.textContent = 'Lackieranlage ✨';
    elModalSub.textContent = 'Veredle fertige Massivholzmöbel mit Glanzlack für +40 % CHF & +20 % XP bei Aufträgen!';

    const summary = document.createElement('div');
    summary.className = 'station-summary';
    summary.innerHTML = `
      <div class="station-summary-main">
        <img src="assets/lackieranlage.png" class="station-preview-img" alt="Lackieranlage">
        <div class="station-stats">
          <span class="stat-chip good">Bonus: +40 % CHF &amp; +20 % XP</span>
          <span class="stat-chip">✨ Lackiert auf Lager: ${totalLacq}</span>
          <span class="stat-chip ${job ? 'good' : ''}">${job ? 'Aktiv: ' + job.label : 'Bereit'}</span>
        </div>
      </div>
    `;
    elModalBody.appendChild(summary);

    // Liste aller unlackierten Massivholzmöbel auf Lager
    const candidates = [];
    for (const f of FURNITURE) {
      for (const wId of WOOD_IDS) {
        const cnt = getUnlacqueredFurnitureCount(f.id, wId);
        if (cnt > 0) {
          candidates.push({ furn: f, woodId: wId, count: cnt, lacqCount: getLacqueredFurnitureCount(f.id, wId) });
        }
      }
    }

    if (candidates.length === 0) {
      const emptyBox = document.createElement('div');
      emptyBox.className = 'bauplatz-notice';
      emptyBox.innerHTML = `
        <span>✨</span>
        <span>Aktuell keine unlackierten Massivholzmöbel im Lager. Baue zuerst ein Massivholzmöbel in der Möbelwerkstatt! (Plattenmöbel werden nicht lackiert.)</span>
      `;
      elModalBody.appendChild(emptyBox);

      const goWb = document.createElement('button');
      goWb.type = 'button';
      goWb.className = 'modal-btn btn-green';
      goWb.textContent = 'Zur Möbelwerkstatt →';
      goWb.onclick = () => openStationModal('workbench', 'massiv');
      elModalBody.appendChild(goWb);
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'card-grid';

    for (const item of candidates) {
      const { furn, woodId, count, lacqCount } = item;
      const wInfo = WOOD_TYPES[woodId];
      const title = formatWoodItemName(furn.id, woodId, false);
      const paintDur = getDuration('paintBooth', 18 + furn.planedCost * 1.5, woodId, workerFactorPreview);

      const card = document.createElement('div');
      card.className = `game-card ${!job ? 'ready' : ''}`;
      card.innerHTML = `
        <div class="card-media lacquer-shimmer">
          <img src="${ASSET_FILES[furn.sprite]}" alt="${title}">
          ${renderWoodBadgeHtml(woodId, 'media-wood-badge')}
          <span class="lacquer-star-tag" title="Wird glänzend lackiert">✨</span>
        </div>
        <div>
          <div class="card-top">
            <h3 class="card-title">${title}</h3>
            <span class="card-badge">Roh: ${count}</span>
          </div>
          <p class="card-desc">Glänzender Klarlack auf ${wInfo.name} – bringt +40 % CHF &amp; +20 % XP!</p>
        </div>
        <div class="req-list">
          <div class="req-row">
            <span>Lackierzeit</span>
            <span>ca. ${formatSeconds(paintDur)}</span>
          </div>
          <div class="req-row ok">
            <span>Bereits lackiert</span>
            <span>✨ ${lacqCount}</span>
          </div>
        </div>
      `;

      const paintBtn = document.createElement('button');
      paintBtn.type = 'button';
      paintBtn.className = 'modal-btn btn-amber';
      paintBtn.disabled = Boolean(job);
      paintBtn.textContent = job ? 'Lackiert gerade…' : `✨ ${title} lackieren`;
      paintBtn.onclick = () => startStationJob('paintBooth', { furnitureId: furn.id, wood: woodId });
      card.appendChild(paintBtn);
      grid.appendChild(card);
    }

    elModalBody.appendChild(grid);
    return;
  }

  // --- STAMM KAUFEN / HOLZLAGER (MIT HOLZART-AUSWAHL & LIEFERZEIT) ---
  if (stationId === 'lumberyard') {
    const logDelivTime = getIncomingDeliveryDuration('log');
    elModalTitle.textContent = 'Stamm bestellen – Holzlager';
    elModalSub.textContent = `Lieferzeit ca. ${formatSeconds(logDelivTime)} – danach fährt der Lastwagen durchs Tor!`;

    const summary = document.createElement('div');
    summary.className = 'station-summary';
    summary.innerHTML = `
      <div class="station-summary-main">
        <img src="assets/lastwagen.png" class="station-preview-img" alt="Holz-Lastwagen">
        <div class="station-stats">
          <span class="stat-chip good">Stämme im Lager: ${getItemCount('logs')}</span>
          ${WOOD_IDS.map(wId => {
            const w = WOOD_TYPES[wId];
            const inTr = getIncomingCountFor('log', null, wId);
            return `<span class="stat-chip"><i class="wood-dot wood-${wId}"></i> ${w.name}: ${getItemCount('logs', wId)}${inTr > 0 ? ` (+${inTr} 🚚)` : ''}</span>`;
          }).join('')}
          <span class="stat-chip">Lieferzeit: ${formatSeconds(logDelivTime)}</span>
        </div>
      </div>
    `;
    elModalBody.appendChild(summary);

    const transitSec = buildIncomingDeliveriesSection('log', '🚚 Bestellte Stämme unterwegs');
    if (transitSec) elModalBody.appendChild(transitSec);

    const grid = document.createElement('div');
    grid.className = 'card-grid';

    for (const wId of WOOD_IDS) {
      const w = WOOD_TYPES[wId];
      const unlocked = isWoodUnlocked(wId);
      const stock = getItemCount('logs', wId);
      const inTransit = getIncomingCountFor('log', null, wId);
      const canBuy1 = unlocked && state.money >= w.logPrice;
      const canBuy3 = unlocked && state.money >= w.logPrice * 3;

      const card = document.createElement('div');
      card.className = `game-card ${!unlocked ? 'locked' : (canBuy1 ? 'ready' : '')}`;
      card.innerHTML = `
        <div class="card-media">
          <img src="${ASSET_FILES[w.logSprite]}" alt="${w.name}">
          ${renderWoodBadgeHtml(wId, 'media-wood-badge')}
          ${!unlocked ? '<div class="wood-lock-overlay" aria-hidden="true">🔒</div>' : ''}
        </div>
        <div>
          <div class="card-top">
            <h3 class="card-title">${w.name}</h3>
            <span class="card-badge ${!unlocked ? 'lock' : ''}">
              ${!unlocked ? `🔒 ab Werkst. St.${w.reqWorkshop}` : `Lager: ${stock}${inTransit > 0 ? ` (+${inTransit})` : ''}`}
            </span>
          </div>
          <p class="card-desc">${w.desc}</p>
        </div>
        <div class="req-list">
          <div class="req-row">
            <span>Stamm-Preis</span>
            <span>${w.logPrice} CHF</span>
          </div>
          <div class="req-row">
            <span>Lieferzeit</span>
            <span>${formatSeconds(logDelivTime)}</span>
          </div>
          <div class="req-row">
            <span>Arbeitszeit</span>
            <span>×${w.timeFactor.toFixed(1)}</span>
          </div>
          <div class="req-row ok">
            <span>Auftrags-Ertrag</span>
            <span>×${w.valueFactor}</span>
          </div>
        </div>
      `;

      if (!unlocked) {
        const lockBtn = document.createElement('button');
        lockBtn.type = 'button';
        lockBtn.className = 'modal-btn';
        lockBtn.disabled = true;
        lockBtn.textContent = `🔒 ab Werkstatt-Stufe ${w.reqWorkshop}`;
        card.appendChild(lockBtn);
      } else {
        const b1 = document.createElement('button');
        b1.type = 'button';
        b1.className = 'modal-btn btn-amber';
        b1.disabled = !canBuy1;
        b1.textContent = `1× ${w.name} bestellen (${w.logPrice} CHF)`;
        b1.onclick = () => buyLog(wId, 1);
        card.appendChild(b1);

        const b3 = document.createElement('button');
        b3.type = 'button';
        b3.className = 'modal-btn btn-green';
        b3.disabled = !canBuy3;
        b3.textContent = `3× ${w.name} bestellen (${w.logPrice * 3} CHF)`;
        b3.onclick = () => buyLog(wId, 3);
        card.appendChild(b3);
      }

      grid.appendChild(card);
    }

    elModalBody.appendChild(grid);
    return;
  }

  // --- PRODUKTIONSSTATIONEN (SÄGEN, TROCKNEN, HOBELN, MÖBELBAU) ---
  const m = MACHINES[stationId];
  const info = getMachineInfo(stationId);
  const job = state.stationJobs[stationId];
  const imgSrc = ASSET_FILES[info.sprite] || 'assets/m1_hobelbank.png';
  const inputKeyMap = { saw: 'logs', drying: 'rough', planer: 'dried', workbench: 'planed' };
  const inputKey = inputKeyMap[stationId];
  const availWoods = getAvailableWoodsForInput(inputKey);

  // Gewählte Holzart bestimmen (nur vorhandene; Fallback auf Fichte wenn nichts auf Lager)
  if (!openModal.selectedWood || !availWoods.includes(openModal.selectedWood)) {
    openModal.selectedWood = availWoods.length > 0 ? availWoods[0] : 'fichte';
  }
  const selWood = openModal.selectedWood;
  const selWoodInfo = WOOD_TYPES[selWood] || WOOD_TYPES.fichte;
  const selCount = getItemCount(inputKey, selWood);
  const workerFactorPreview = getPreviewWorkerTimeFactor();

  elModalTitle.textContent = m.title;
  elModalSub.textContent = `Stufe ${info.level}: ${info.name} · ${info.desc}`;

  const summary = document.createElement('div');
  summary.className = 'station-summary';
  const dur = getDuration(stationId, null, selWood, workerFactorPreview);
  const wsInfo = getWorkshopInfo();
  summary.innerHTML = `
    <div class="station-summary-main">
      <img src="${imgSrc}" class="station-preview-img" alt="${info.name}">
      <div class="station-stats">
        <span class="stat-chip">Maschine: ×${info.factor}</span>
        ${wsInfo.speedBonusPct > 0 ? `<span class="stat-chip good">Werkstatt: +${wsInfo.speedBonusPct}%</span>` : ''}
        ${workerFactorPreview !== 1.0 ? `<span class="stat-chip">Team-Faktor: ×${workerFactorPreview}</span>` : ''}
        ${stationId !== 'workbench' ? `<span class="stat-chip">Dauer (${selWoodInfo.name}): ca. ${formatSeconds(dur)}</span>` : ''}
        <span class="stat-chip ${job ? 'good' : ''}">${job ? 'Aktiv: ' + job.label : 'Bereit'}</span>
      </div>
    </div>
  `;

  if (info.level < m.levels.length) {
    const upBtn = document.createElement('button');
    upBtn.type = 'button';
    upBtn.className = 'small-skip-btn';
    upBtn.textContent = 'Im Shop upgraden →';
    upBtn.onclick = () => openNamedModal('shop');
    summary.appendChild(upBtn);
  }
  elModalBody.appendChild(summary);

  // --- MÖBELWERKSTATT: REITER «MASSIVHOLZ» vs. «PLATTEN & CNC» (AB WERKSTATT-STUFE 2) ---
  const showPanelTab = stationId === 'workbench' && (
    state.workshopLevel >= 2 ||
    state.buildings.panelYard ||
    state.buildings.panelSaw ||
    getItemCount('panelCuts') > 0 ||
    getItemCount('cncParts') > 0 ||
    getTotalPanelFurnitureCount() > 0
  );
  if (showPanelTab) {
    const activeTab = openModal.tab === 'panels' ? 'panels' : 'massiv';
    const panelBadgeCount = getItemCount('panelCuts') + getItemCount('cncParts');
    const tabBar = document.createElement('div');
    tabBar.className = 'modal-tabs';

    const tabMassiv = document.createElement('button');
    tabMassiv.type = 'button';
    tabMassiv.className = `modal-tab-btn ${activeTab === 'massiv' ? 'active' : ''}`;
    tabMassiv.innerHTML = `<span>🪵 Massivholz-Möbel</span>`;
    tabMassiv.onclick = () => {
      Sound.tap();
      openModal.tab = 'massiv';
      renderModal();
    };

    const tabPanels = document.createElement('button');
    tabPanels.type = 'button';
    tabPanels.className = `modal-tab-btn ${activeTab === 'panels' ? 'active' : ''}`;
    tabPanels.innerHTML = `<span>📐 Platten &amp; CNC</span>${panelBadgeCount > 0 ? `<span class="tab-count-pill">${panelBadgeCount}</span>` : ''}`;
    tabPanels.onclick = () => {
      Sound.tap();
      openModal.tab = 'panels';
      renderModal();
    };

    tabBar.appendChild(tabMassiv);
    tabBar.appendChild(tabPanels);
    elModalBody.appendChild(tabBar);

    if (activeTab === 'panels') {
      const hasCnc = state.machines.workbench >= 4;
      const cutsAvail = getItemCount('panelCuts');
      const cncAvail = getItemCount('cncParts');
      const cncDur = getDuration('workbench', CNC_PART_BASE_TIME, 'platte', workerFactorPreview);

      // Schritt 1: CNC-Bearbeitung (Zuschnitte -> CNC-Teile)
      const cncBox = document.createElement('div');
      cncBox.className = `cnc-panel-box ${hasCnc ? '' : 'locked'}`;
      cncBox.innerHTML = `
        <div class="station-summary-main">
          <img src="assets/m4_cnc.png" class="station-preview-img" alt="CNC-Fräse">
          <div>
            <h3 class="card-title">Schritt 1: CNC-Bearbeitung (Zuschnitte → CNC-Teile)</h3>
            <p class="card-desc">Fräst exakte Bohrungen und Verbindungen in deine Platten-Zuschnitte.</p>
            <div class="station-stats" style="margin-top:6px;">
              <span class="stat-chip ${cutsAvail > 0 ? 'good' : ''}">Zuschnitte: ${cutsAvail}</span>
              <span class="stat-chip ${cncAvail > 0 ? 'good' : ''}">CNC-Teile: ${cncAvail}</span>
              ${hasCnc ? `<span class="stat-chip">Dauer: ca. ${formatSeconds(cncDur)}</span>` : ''}
            </div>
          </div>
        </div>
      `;

      if (!hasCnc) {
        const lockNotice = document.createElement('div');
        lockNotice.className = 'cnc-lock-notice';
        lockNotice.innerHTML = `<span>🔒 <strong>CNC-Fräse benötigt</strong> – baue die Möbelwerkstatt im Shop auf Stufe 4 aus!</span>`;
        const goShopBtn = document.createElement('button');
        goShopBtn.type = 'button';
        goShopBtn.className = 'small-skip-btn';
        goShopBtn.textContent = 'Zum Shop →';
        goShopBtn.onclick = () => openNamedModal('shop');
        lockNotice.appendChild(goShopBtn);
        cncBox.appendChild(lockNotice);
      } else {
        const cncBtnRow = document.createElement('div');
        cncBtnRow.className = 'modal-btn-row';

        const c1 = document.createElement('button');
        c1.type = 'button';
        c1.className = 'modal-btn btn-blue';
        c1.disabled = Boolean(job) || cutsAvail < 1;
        c1.textContent = job
          ? 'Werkstatt belegt…'
          : cutsAvail < 1
            ? 'Keine Zuschnitte vorhanden'
            : `1× CNC bearbeiten → 1 CNC-Teil (${formatSeconds(cncDur)})`;
        c1.onclick = () => startStationJob('workbench', { mode: 'cnc', qty: 1 });
        cncBtnRow.appendChild(c1);

        const c2 = document.createElement('button');
        c2.type = 'button';
        c2.className = 'modal-btn btn-teal';
        c2.disabled = Boolean(job) || cutsAvail < 2;
        c2.textContent = `2× CNC bearbeiten → 2 CNC-Teile (${formatSeconds(cncDur * 1.65)})`;
        c2.onclick = () => startStationJob('workbench', { mode: 'cnc', qty: 2 });
        cncBtnRow.appendChild(c2);

        cncBox.appendChild(cncBtnRow);
      }
      elModalBody.appendChild(cncBox);

      // Schritt 2: Zusammenbau an der Hobelbank/Möbelwerkstatt -> Plattenmöbel
      const subHeader = document.createElement('div');
      subHeader.className = 'shop-section-header';
      subHeader.innerHTML = `
        <h3 class="shop-section-title">Schritt 2: Plattenmöbel zusammenbauen</h3>
        <span class="card-badge">CNC-Teile: ${cncAvail}</span>
      `;
      elModalBody.appendChild(subHeader);

      const pGrid = document.createElement('div');
      pGrid.className = 'card-grid';

      for (const pf of PANEL_FURNITURE) {
        const lvlLocked = state.level < pf.reqLevel;
        const missingSup = getMissingSupplies(pf.supplies);
        const hasSupplies = missingSup.length === 0;
        const canBuild = !lvlLocked && cncAvail >= pf.cncPartsCost && hasSupplies;
        const buildTime = getDuration('workbench', pf.baseTime, 'platte', workerFactorPreview);
        const stockPf = getItemCount(pf.id);

        const card = document.createElement('div');
        card.className = `game-card ${lvlLocked ? 'locked' : (canBuild && !job ? 'ready' : '')}`;
        card.innerHTML = `
          <div class="card-media">
            <img src="${ASSET_FILES[pf.sprite]}" alt="${pf.name}">
            ${renderWoodBadgeHtml('platte', 'media-wood-badge')}
          </div>
          <div>
            <div class="card-top">
              <h3 class="card-title">${pf.name}</h3>
              <span class="card-badge ${lvlLocked ? 'lock' : ''}">${lvlLocked ? 'Ab Stufe ' + pf.reqLevel : 'Lager: ' + stockPf}</span>
            </div>
            <p class="card-desc">${pf.desc}</p>
          </div>
          <div class="req-list">
            <div class="req-row ${cncAvail >= pf.cncPartsCost ? 'ok' : 'missing'}">
              <span>CNC-Teile</span>
              <span>${cncAvail} / ${pf.cncPartsCost}</span>
            </div>
            ${renderSupplyReqRowsHtml(pf.supplies)}
            <div class="req-row">
              <span>Bauzeit</span>
              <span>${formatSeconds(buildTime)}</span>
            </div>
          </div>
        `;

        if (!lvlLocked && !hasSupplies) {
          const missNames = missingSup.map(m => m.name).join(', ');
          const warnBox = document.createElement('div');
          warnBox.className = 'supply-missing-notice';
          warnBox.innerHTML = `<span>⚠️ ${missNames} fehlt – im Shop bestellen</span>`;
          const goShop = document.createElement('button');
          goShop.type = 'button';
          goShop.className = 'small-skip-btn';
          goShop.textContent = 'Shop →';
          goShop.onclick = () => openNamedModal('shop', { scrollToId: 'shop-section-material' });
          warnBox.appendChild(goShop);
          card.appendChild(warnBox);
        }

        const buildBtn = document.createElement('button');
        buildBtn.type = 'button';
        buildBtn.className = 'modal-btn btn-green';
        buildBtn.disabled = lvlLocked || !canBuild || Boolean(job);
        buildBtn.textContent = lvlLocked
          ? `Gesperrt (Stufe ${pf.reqLevel})`
          : job
            ? 'Werkstatt belegt…'
            : !hasSupplies
              ? `${missingSup[0].name} fehlt – im Shop bestellen`
              : `${pf.name} zusammenbauen`;
        buildBtn.onclick = () => startStationJob('workbench', { mode: 'panelFurniture', furnitureId: pf.id });
        card.appendChild(buildBtn);
        pGrid.appendChild(card);
      }

      elModalBody.appendChild(pGrid);
      return;
    }
  }

  // --- HOLZART-AUSWAHL (NUR VORHANDENE) ---
  const pickerSec = document.createElement('div');
  pickerSec.className = 'wood-picker-section';
  if (availWoods.length > 0) {
    pickerSec.innerHTML = `<div class="wood-picker-label">Holzart wählen (auf Lager):</div>`;
    const row = document.createElement('div');
    row.className = 'wood-picker-row';
    for (const wId of availWoods) {
      const w = WOOD_TYPES[wId];
      const cnt = getItemCount(inputKey, wId);
      const iconPath = getItemImagePath(inputKey, wId);
      const pickBtn = document.createElement('button');
      pickBtn.type = 'button';
      pickBtn.className = `wood-pick-btn ${wId === selWood ? 'active' : ''}`;
      pickBtn.innerHTML = `
        <img src="${iconPath}" alt="${w.name}">
        <span class="wood-pick-info">
          <strong><i class="wood-dot wood-${wId}"></i>${w.name}</strong>
          <small>Vorrat: ${cnt} · Zeit ×${w.timeFactor.toFixed(1)}</small>
        </span>
      `;
      pickBtn.onclick = () => {
        Sound.tap();
        openModal.selectedWood = wId;
        renderModal();
      };
      row.appendChild(pickBtn);
    }
    pickerSec.appendChild(row);
  } else {
    const emptyMsgMap = {
      saw: 'Keine Baumstämme im Lager – kaufe zuerst einen Stamm!',
      drying: 'Keine Klotzbretter vorhanden – säge zuerst einen Stamm!',
      planer: 'Keine trockenen Bretter bereit – trockne zuerst Klotzbretter!',
      workbench: 'Keine gehobelten Bretter bereit – hoble zuerst trockene Bretter!'
    };
    pickerSec.innerHTML = `<div class="wood-picker-label">${emptyMsgMap[stationId]}</div>`;
  }
  elModalBody.appendChild(pickerSec);

  if (stationId === 'saw') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'modal-btn btn-green';
    btn.disabled = Boolean(job) || availWoods.length === 0;
    btn.textContent = job
      ? 'Sägt gerade…'
      : availWoods.length === 0
        ? 'Kein Stamm vorhanden'
        : `${selWoodInfo.name} sägen (1 Stamm → 2 Klotzbretter · ${formatSeconds(dur)})`;
    btn.onclick = () => startStationJob('saw', { wood: selWood });
    elModalBody.appendChild(btn);

    if (availWoods.length === 0 && !job) {
      const buyHint = document.createElement('button');
      buyHint.type = 'button';
      buyHint.className = 'modal-btn btn-amber';
      buyHint.textContent = 'Stamm kaufen öffnen →';
      buyHint.onclick = () => openStationModal('lumberyard');
      elModalBody.appendChild(buyHint);
    }
  } else if (stationId === 'drying') {
    const qty = Math.min(2, selCount);
    const btnRow = document.createElement('div');
    btnRow.className = 'modal-btn-row';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'modal-btn btn-green';
    btn.disabled = Boolean(job) || selCount < 1;
    btn.textContent = job
      ? 'Trocknet gerade…'
      : selCount < 1
        ? 'Keine Klotzbretter vorhanden'
        : qty >= 2
          ? `2× ${selWoodInfo.name} trocknen (${formatSeconds(dur)})`
          : `1× ${selWoodInfo.name} trocknen (${formatSeconds(dur)})`;
    btn.onclick = () => startStationJob('drying', { wood: selWood, qty: Math.max(1, qty) });
    btnRow.appendChild(btn);
    elModalBody.appendChild(btnRow);
  } else if (stationId === 'planer') {
    const btnRow = document.createElement('div');
    btnRow.className = 'modal-btn-row';

    const b1 = document.createElement('button');
    b1.type = 'button';
    b1.className = 'modal-btn btn-green';
    b1.disabled = Boolean(job) || selCount < 1;
    b1.textContent = job
      ? 'Hobelt gerade…'
      : `1× ${selWoodInfo.name} hobeln (${formatSeconds(dur)})`;
    b1.onclick = () => startStationJob('planer', { wood: selWood, qty: 1 });
    btnRow.appendChild(b1);

    const b2 = document.createElement('button');
    b2.type = 'button';
    b2.className = 'modal-btn btn-blue';
    b2.disabled = Boolean(job) || selCount < 2;
    b2.textContent = `2× ${selWoodInfo.name} hobeln (${formatSeconds(dur * 1.65)})`;
    b2.onclick = () => startStationJob('planer', { wood: selWood, qty: 2 });
    btnRow.appendChild(b2);

    elModalBody.appendChild(btnRow);
  } else if (stationId === 'workbench') {
    const grid = document.createElement('div');
    grid.className = 'card-grid';

    for (const f of FURNITURE) {
      const locked = state.level < f.reqLevel;
      const hasWood = availWoods.length > 0 && selCount >= f.planedCost;
      const missingSup = getMissingSupplies(f.supplies);
      const hasSupplies = missingSup.length === 0;
      const canAfford = hasWood && hasSupplies;
      const buildTime = getDuration('workbench', f.baseTime, selWood, workerFactorPreview);
      const stockWood = getItemCount(f.id, selWood);
      const furnImg = ASSET_FILES[f.sprite];
      const furnTitle = formatWoodItemName(f.id, selWood, false);

      const card = document.createElement('div');
      card.className = `game-card ${locked ? 'locked' : (canAfford && !job ? 'ready' : '')}`;
      card.innerHTML = `
        <div class="card-media">
          <img src="${furnImg}" alt="${furnTitle}">
          ${renderWoodBadgeHtml(selWood, 'media-wood-badge')}
        </div>
        <div>
          <div class="card-top">
            <h3 class="card-title">${furnTitle}</h3>
            <span class="card-badge ${locked ? 'lock' : ''}">${locked ? 'Ab Stufe ' + f.reqLevel : 'Lager: ' + stockWood}</span>
          </div>
          <p class="card-desc">${f.desc}</p>
        </div>
        <div class="req-list">
          <div class="req-row ${hasWood ? 'ok' : 'missing'}">
            <span>${selWoodInfo.name} gehobelt</span>
            <span>${availWoods.length > 0 ? selCount : 0} / ${f.planedCost}</span>
          </div>
          ${renderSupplyReqRowsHtml(f.supplies)}
          <div class="req-row">
            <span>Bauzeit (${selWoodInfo.name})</span>
            <span>${formatSeconds(buildTime)}</span>
          </div>
        </div>
      `;

      if (!locked && !hasSupplies) {
        const missNames = missingSup.map(m => m.name).join(', ');
        const warnBox = document.createElement('div');
        warnBox.className = 'supply-missing-notice';
        warnBox.innerHTML = `<span>⚠️ ${missNames} fehlt – im Shop bestellen</span>`;
        const goShop = document.createElement('button');
        goShop.type = 'button';
        goShop.className = 'small-skip-btn';
        goShop.textContent = 'Shop →';
        goShop.onclick = () => openNamedModal('shop', { scrollToId: 'shop-section-material' });
        warnBox.appendChild(goShop);
        card.appendChild(warnBox);
      }

      const buildBtn = document.createElement('button');
      buildBtn.type = 'button';
      buildBtn.className = 'modal-btn btn-green';
      buildBtn.disabled = locked || !canAfford || Boolean(job);
      buildBtn.textContent = locked
        ? `Gesperrt (Stufe ${f.reqLevel})`
        : job
          ? 'Werkstatt belegt…'
          : !hasSupplies
            ? `${missingSup[0].name} fehlt – im Shop bestellen`
            : `${furnTitle} bauen`;
      buildBtn.onclick = () => startStationJob('workbench', { furnitureId: f.id, wood: selWood });
      card.appendChild(buildBtn);
      grid.appendChild(card);
    }

    elModalBody.appendChild(grid);
  }
}

function renderOrdersModal() {
  elModalTitle.textContent = 'Auftragstafel & Auslieferung';
  elModalSub.textContent = 'Fertige Aufträge werden mit dem Lieferwagen zum Kunden gebracht (Jungschreiner/Erfahrener).';

  // Lieferwagen-Status & freie Fahrer anzeigen
  const freeDrivers = workers.filter(w => w.assignedStation === null && w.deliveryId === null && !w.inVan && canWorkerDeliver(w));
  const totalDrivers = state.team.filter(canWorkerDeliver).length;
  const delivTimeJung = getCustomerDeliveryDuration('jung');
  const delivTimeMeister = getCustomerDeliveryDuration('meister');

  const vanBanner = document.createElement('div');
  vanBanner.className = 'delivery-van-banner';
  vanBanner.innerHTML = `
    <img src="assets/lieferwagen.png" alt="Lieferwagen">
    <div>
      <div><strong>Lieferwagen:</strong> ${freeDrivers.length > 0 ? `${freeDrivers.length} Fahrer bereit (${freeDrivers.map(w => `${getWorkerTypeInfo(w.type).badge} ${escapeHtml(w.name)}`).join(', ')})` : `Kein Fahrer frei (${totalDrivers} berechtigt im Team)`}</div>
      <div style="font-size:12px;opacity:0.88;">Lieferzeit: ⭐ Jungschreiner ${formatSeconds(delivTimeJung)} · 👑 Erfahrener ${formatSeconds(delivTimeMeister)} (×0.75) · 🎓 Lehrling darf nicht liefern</div>
    </div>
  `;
  elModalBody.appendChild(vanBanner);

  // v0.7: Hinweis-Zeile für Möbel auf Lager ohne passenden Auftrag
  const unorderedStock = getUnorderedStockFurniture();
  if (unorderedStock.length > 0) {
    const listPreview = unorderedStock
      .slice(0, 4)
      .map(it => `${it.qty}× ${it.label}`)
      .join(', ') + (unorderedStock.length > 4 ? ` (+${unorderedStock.length - 4} weitere)` : '');

    const stockHint = document.createElement('div');
    stockHint.className = 'unordered-stock-banner';

    const hintText = document.createElement('span');
    hintText.className = 'unordered-stock-text';
    hintText.innerHTML = `🏷️ <strong>Auf Lager ohne Auftrag:</strong> ${listPreview}`;
    stockHint.appendChild(hintText);

    const sellLinkBtn = document.createElement('button');
    sellLinkBtn.type = 'button';
    sellLinkBtn.className = 'unordered-stock-btn';
    sellLinkBtn.textContent = '→ im Lager verkaufen';
    sellLinkBtn.addEventListener('click', () => {
      Sound.tap();
      openNamedModal('furniture');
    });
    stockHint.appendChild(sellLinkBtn);
    elModalBody.appendChild(stockHint);
  }

  // Laufende Auslieferungen & «Zur Lieferung bereit»
  const outgoing = state.outgoingDeliveries || [];
  if (outgoing.length > 0) {
    const outSec = document.createElement('div');
    outSec.className = 'transit-section outgoing-section';
    const waitingCnt = outgoing.filter(d => d.status === 'waiting_worker').length;
    outSec.innerHTML = `
      <div class="transit-section-head">
        <h3 class="transit-section-title">🚐 Auslieferung &amp; Zur Lieferung bereit</h3>
        <span class="card-badge ${waitingCnt > 0 ? '' : 'done'}">${outgoing.length} aktiv</span>
      </div>
    `;

    const outList = document.createElement('div');
    outList.className = 'transit-list';

    for (const del of outgoing) {
      const cust = CUSTOMERS[del.customerIndex % CUSTOMERS.length];
      const firstIt = del.items[0] || { key: 'hocker', wood: 'fichte', qty: 1 };
      const imgSrc = getItemImagePath(firstIt.key, firstIt.wood || 'fichte');
      const itemsText = del.items
        .map(it => `${it.qty}× ${formatWoodItemName(it.key, it.wood || 'fichte', it.qty > 1)}`)
        .join(', ');

      let statusLabel = '';
      let subNote = '';
      let pct = 0;
      const driver = del.workerName || 'Schreiner';
      const safeDriver = escapeHtml(driver);
      const driverBadge = getWorkerTypeInfo(del.workerType).badge;
      if (del.status === 'waiting_worker') {
        statusLabel = 'Zur Lieferung bereit';
        subNote = '⏳ Wartet auf freien Jungschreiner (⭐) oder Erfahrenen (👑) – Lehrling darf nicht liefern.';
        pct = 0;
      } else if (del.status === 'walking_to_van') {
        statusLabel = `${safeDriver} geht zum Wagen…`;
        subNote = `Fahrer: ${driverBadge} ${safeDriver} · Belohnung: ${del.rewardMoney} CHF & +${del.rewardXp} XP`;
        pct = 8;
      } else if (del.status === 'driving_out') {
        statusLabel = `${safeDriver} fährt raus…`;
        subNote = `Fahrer: ${driverBadge} ${safeDriver} · Belohnung: ${del.rewardMoney} CHF & +${del.rewardXp} XP`;
        pct = 15;
      } else if (del.status === 'returning') {
        statusLabel = `${safeDriver} kommt zurück!`;
        subNote = `Fahrer: ${driverBadge} ${safeDriver} bringt ${del.rewardMoney} CHF & +${del.rewardXp} XP!`;
        pct = 98;
      } else {
        statusLabel = `${safeDriver} · ${formatSeconds(Math.max(0.5, del.remaining))}`;
        subNote = `🚐 Unterwegs mit ${driverBadge} ${safeDriver} · zahlt bei Rückkehr ${del.rewardMoney} CHF${del.bonusMoney > 0 ? ' ✨' : ''}`;
        pct = Math.max(16, Math.min(96, Math.round(16 + ((del.duration - del.remaining) / Math.max(0.1, del.duration)) * 80)));
      }

      const row = document.createElement('div');
      row.className = `transit-row ${del.status === 'waiting_worker' ? 'waiting' : ''}`;
      row.innerHTML = `
        <img src="${imgSrc}" class="transit-row-img" alt="${itemsText}">
        <div class="transit-row-body">
          <div class="transit-row-top">
            <span>${cust.name}: ${itemsText}</span>
            <span data-outgoing-timer="${del.id}">${statusLabel}</span>
          </div>
          <div class="transit-row-sub">${subNote}</div>
          <div class="transit-progress-track">
            <div class="transit-progress-fill outgoing" data-outgoing-bar="${del.id}" style="width:${pct}%"></div>
          </div>
        </div>
      `;
      outList.appendChild(row);
    }

    outSec.appendChild(outList);
    elModalBody.appendChild(outSec);
  }

  const grid = document.createElement('div');
  grid.className = 'card-grid';

  for (const order of state.orders) {
    const cust = CUSTOMERS[order.customerIndex % CUSTOMERS.length];
    const ready = isOrderReady(order);
    const evalRes = evaluateOrderBonus(order);
    const showMissingAlert = openModal && openModal.missingOrderId === order.id && openModal.missingText;

    const card = document.createElement('div');
    card.className = `game-card ${ready ? 'ready' : ''}`;

    const thumbsHtml = order.items.map((req, idx) => {
      const isPanel = isPanelItem(req.key);
      const woodId = isPanel ? 'platte' : (req.wood || 'fichte');
      const shortLabel = isPanel ? 'Platte' : (WOOD_TYPES[woodId] || WOOD_TYPES.fichte).shortName;
      const imgPath = getItemImagePath(req.key, woodId);
      const name = formatWoodItemName(req.key, woodId, req.qty > 1);
      const baseItemName = req.qty > 1 ? (ITEM_PLURAL[req.key] || req.key) : (ITEM_LABELS[req.key] || req.key);
      const detail = evalRes.itemDetails[idx];
      const hasLacq = detail && detail.usedLacq > 0;
      return `
        <div class="order-thumb-item">
          <div class="order-thumb-badge ${hasLacq ? 'lacquer-shimmer' : ''}" style="${hasLacq ? 'border-radius:10px;border:2px solid #d99b18;padding:3px;' : ''}" title="${req.qty}× ${name}${hasLacq ? ' (✨ lackiert)' : ''}">
            <img src="${imgPath}" alt="${name}">
            <span class="order-wood-tag wood-${woodId}">${shortLabel}</span>
            ${hasLacq ? '<span class="lacquer-star-tag" title="Lackiert-Bonus aktiv!">✨</span>' : ''}
            <span class="order-thumb-qty">${req.qty}×</span>
          </div>
          <span class="order-thumb-caption">${baseItemName}</span>
        </div>
      `;
    }).join('');

    const reqHtml = order.items.map((req, idx) => {
      const isPanel = isPanelItem(req.key);
      const woodId = isPanel ? 'platte' : (req.wood || 'fichte');
      const have = getItemCount(req.key, woodId);
      const ok = have >= req.qty;
      const name = formatWoodItemName(req.key, woodId, req.qty > 1);
      const imgPath = getItemImagePath(req.key, woodId);
      const detail = evalRes.itemDetails[idx];
      const lacqNote = detail && detail.usedLacq > 0 ? ` (✨${detail.usedLacq})` : '';
      return `
        <div class="req-row ${ok ? 'ok' : 'missing'}">
          <span class="req-item-wrap">
            <span class="req-thumb-wrap">
              <img src="${imgPath}" class="req-thumb ${detail && detail.usedLacq > 0 ? 'lacquer-shimmer' : ''}" alt="">
              <i class="req-wood-dot wood-${woodId}" aria-hidden="true"></i>
            </span>
            <span>${req.qty}× ${name}${lacqNote}</span>
          </span>
          <span>${have}/${req.qty} ${ok ? '✓' : ''}</span>
        </div>
      `;
    }).join('');

    let lacquerStripHtml = '';
    if (evalRes.hasMassivFurniture) {
      if (evalRes.bonusMoney > 0) {
        lacquerStripHtml = `
          <div class="lacquer-bonus-strip active">
            <span>✨ Lackiert-Bonus aktiv!</span>
            <span>+${evalRes.bonusMoney} CHF · +${evalRes.bonusXp} XP</span>
          </div>
        `;
      } else {
        lacquerStripHtml = `
          <div class="lacquer-bonus-strip">
            <span>✨ Lackiert-Bonus möglich (+40 % CHF · +20 % XP, nicht nötig)</span>
          </div>
        `;
      }
    }

    card.innerHTML = `
      <div>
        <div class="card-top">
          <div>
            <h3 class="card-title">${cust.name}</h3>
            <p class="card-desc">${cust.title}</p>
          </div>
          <span class="card-badge ${ready ? 'done' : ''}">${ready ? 'Bereit!' : 'Offen'}</span>
        </div>
      </div>
      <div class="order-thumbs">${thumbsHtml}</div>
      <div class="req-list">${reqHtml}</div>
      ${lacquerStripHtml}
      ${showMissingAlert ? `<div class="order-missing-alert"><strong>Noch nicht komplett:</strong>${openModal.missingText}</div>` : ''}
      <div class="reward-strip">
        <span>💰 ${evalRes.totalMoney} CHF${evalRes.bonusMoney > 0 ? ' ✨' : ''}</span>
        <span>⭐ +${evalRes.totalXp} XP</span>
      </div>
    `;

    // Praktischer Sprung zur Lackieranlage, wenn ein unlackiertes Massivholzmöbel bereit liegt
    if (evalRes.hasMassivFurniture && evalRes.unlacqueredMassivAvailable && isStationBuilt('paintBooth')) {
      const strip = card.querySelector('.lacquer-bonus-strip');
      if (strip) {
        const paintShortcut = document.createElement('button');
        paintShortcut.type = 'button';
        paintShortcut.className = 'lacquer-hint-btn';
        paintShortcut.textContent = '✨ Lackieren →';
        paintShortcut.onclick = () => openStationModal('paintBooth');
        strip.appendChild(paintShortcut);
      }
    }

    // «Abgeben»-Knopf immer antippbar! Wenn etwas fehlt, zeigt er klar WAS fehlt.
    const deliverBtn = document.createElement('button');
    deliverBtn.type = 'button';
    deliverBtn.className = ready ? 'modal-btn btn-green' : 'modal-btn btn-not-ready';
    deliverBtn.disabled = false;
    deliverBtn.textContent = ready
      ? (evalRes.bonusMoney > 0 ? `🚐 ✨ Abgeben! (+${evalRes.totalMoney} CHF)` : `🚐 Abgeben! (+${evalRes.totalMoney} CHF)`)
      : 'Abgeben (prüfen was fehlt)';
    deliverBtn.addEventListener('click', () => fulfillOrder(order.id));
    card.appendChild(deliverBtn);

    const skipBtn = document.createElement('button');
    skipBtn.type = 'button';
    skipBtn.className = 'small-skip-btn';
    skipBtn.textContent = 'Anderer Auftrag';
    skipBtn.addEventListener('click', () => skipOrder(order.id));
    card.appendChild(skipBtn);

    grid.appendChild(card);
  }

  elModalBody.appendChild(grid);
}

function renderShopModal() {
  elModalTitle.textContent = 'Shop – Werkstatt, Team & Maschinen';
  elModalSub.textContent = 'Baue deine Werkstatt grösser, bilde dein Team weiter und rüste Maschinen auf!';

  // ------------------------------------------------------------------------
  // 1. KATEGORIE «WERKSTATT» (GANZ OBEN)
  // ------------------------------------------------------------------------
  const wsSectionTitle = document.createElement('div');
  wsSectionTitle.className = 'shop-section-header';
  wsSectionTitle.innerHTML = `
    <h3 class="shop-section-title">Werkstatt</h3>
    <span class="card-badge ${state.workshopLevel >= WORKSHOPS.length ? 'done' : ''}">Stufe ${state.workshopLevel} / ${WORKSHOPS.length}</span>
  `;
  elModalBody.appendChild(wsSectionTitle);

  const curWs = getWorkshopInfo();
  const nextWs = WORKSHOPS[state.workshopLevel] || null;
  const wsLocked = nextWs && state.level < nextWs.reqLevel;
  const wsCanBuy = nextWs && !wsLocked && state.money >= nextWs.cost;
  const wsPreviewImg = ASSET_FILES[(nextWs || curWs).bgKey];
  const nextWood = nextWs && nextWs.unlocksWood ? WOOD_TYPES[nextWs.unlocksWood] : null;

  const stagesHtml = WORKSHOPS.map(w => {
    const cls = w.level < state.workshopLevel
      ? 'done'
      : w.level === state.workshopLevel
        ? 'current'
        : 'future';
    return `<span class="ws-stage-pill ${cls}">${w.level}. ${w.name}${w.level <= state.workshopLevel ? ' ✓' : ''}</span>`;
  }).join('');

  const wsCard = document.createElement('div');
  wsCard.className = `game-card workshop-card ${wsLocked ? 'locked' : (wsCanBuy ? 'ready' : '')}`;
  wsCard.innerHTML = `
    <div class="workshop-card-top">
      <div class="workshop-media">
        <img src="${wsPreviewImg}" alt="${(nextWs || curWs).name}">
        <span class="workshop-media-tag">${nextWs ? 'Nächste Stufe ' + nextWs.level : 'Stufe 3 · Maximum'}</span>
      </div>
      <div class="workshop-details">
        <div class="card-top">
          <div>
            <h3 class="card-title">${nextWs ? nextWs.name : curWs.name}</h3>
            <p class="card-desc">Aktuell: St.${curWs.level} ${curWs.name}${curWs.speedBonusPct > 0 ? ` (+${curWs.speedBonusPct}% Tempo)` : ''}</p>
          </div>
          <span class="card-badge ${!nextWs ? 'done' : (wsLocked ? 'lock' : '')}">
            ${!nextWs ? 'Max. Stufe ✓' : (wsLocked ? 'Ab Stufe ' + nextWs.reqLevel : nextWs.cost + ' CHF')}
          </span>
        </div>
        <p class="card-desc">${nextWs ? nextWs.desc : 'Deine moderne Produktionshalle bietet maximalen Platz, alle 3 Holzarten und +20 % Tempo!'}</p>
        <div class="req-list">
          <div class="req-row ok">
            <span>Mitarbeiter-Plätze</span>
            <span>${nextWs ? `max. ${curWs.maxWorkers} → ${nextWs.maxWorkers}` : `max. ${curWs.maxWorkers} Mitarbeitende`}</span>
          </div>
          <div class="req-row ok">
            <span>Holzarten</span>
            <span>${nextWood ? `Neu: ${nextWood.name} (×${nextWood.valueFactor} Ertrag)` : 'Fichte, Eiche & Nussbaum ✓'}</span>
          </div>
          <div class="req-row ok">
            <span>Werkstatt-Bonus</span>
            <span>${nextWs ? `Alle Arbeiten +${nextWs.speedBonusPct} % schneller` : `Alle Arbeiten +${curWs.speedBonusPct} % schneller`}</span>
          </div>
        </div>
      </div>
    </div>
    <div class="ws-stage-strip">${stagesHtml}</div>
  `;

  const wsBtn = document.createElement('button');
  wsBtn.type = 'button';
  wsBtn.className = 'modal-btn btn-green';
  if (!nextWs) {
    wsBtn.disabled = true;
    wsBtn.textContent = 'Werkstatt voll ausgebaut ✓';
  } else if (wsLocked) {
    wsBtn.disabled = true;
    wsBtn.textContent = `Frei ab Spieler-Stufe ${nextWs.reqLevel}`;
  } else {
    wsBtn.disabled = !wsCanBuy;
    wsBtn.textContent = `${nextWs.name} ausbauen (${nextWs.cost} CHF)`;
    wsBtn.onclick = () => upgradeWorkshop();
  }
  wsCard.appendChild(wsBtn);
  elModalBody.appendChild(wsCard);

  // ------------------------------------------------------------------------
  // 2. KATEGORIE «MATERIAL» (KLEINMATERIAL: LEIM, SCHRAUBEN, DÜBEL)
  // ------------------------------------------------------------------------
  const matDelivTime = getIncomingDeliveryDuration('supply');
  const matHeader = document.createElement('div');
  matHeader.id = 'shop-section-material';
  matHeader.className = 'shop-section-header';
  matHeader.innerHTML = `
    <h3 class="shop-section-title">Material (Kleinmaterial)</h3>
    <span class="card-badge">Lieferzeit: ${formatSeconds(matDelivTime)}</span>
  `;
  elModalBody.appendChild(matHeader);

  const supplyTransitSec = buildIncomingDeliveriesSection('supply', '🚚 Kleinmaterial unterwegs');
  if (supplyTransitSec) elModalBody.appendChild(supplyTransitSec);

  const matGrid = document.createElement('div');
  matGrid.className = 'card-grid';

  for (const sId of SUPPLY_IDS) {
    const s = SUPPLIES[sId];
    const stock = getSupplyCount(sId);
    const inTransit = getIncomingCountFor('supply', sId);
    const isLow = stock < SUPPLY_LOW_THRESHOLD;
    const canBuy = state.money >= s.price;

    const card = document.createElement('div');
    card.className = `game-card ${isLow && canBuy ? 'ready' : ''}`;
    card.innerHTML = `
      <div class="card-media">
        <img src="${ASSET_FILES[s.sprite]}" alt="${s.name}">
      </div>
      <div>
        <div class="card-top">
          <h3 class="card-title">${s.name}</h3>
          <span class="card-badge ${isLow ? '' : 'done'}" style="${isLow ? 'background:#ffd0ca;color:#8e170a;' : ''}">
            Lager: ${stock}${inTransit > 0 ? ` (+${inTransit})` : ''}
          </span>
        </div>
        <p class="card-desc">${s.desc}</p>
      </div>
      <div class="req-list">
        <div class="req-row ok">
          <span>Paket-Inhalt</span>
          <span>+${s.packQty} ${s.unit}</span>
        </div>
        <div class="req-row">
          <span>Lieferzeit</span>
          <span>${formatSeconds(matDelivTime)}</span>
        </div>
      </div>
    `;

    const buyMatBtn = document.createElement('button');
    buyMatBtn.type = 'button';
    buyMatBtn.className = 'modal-btn btn-amber';
    buyMatBtn.disabled = !canBuy;
    buyMatBtn.textContent = `${s.packQty} ${s.shortUnit} ${s.name} bestellen (${s.price} CHF)`;
    buyMatBtn.onclick = () => buySupply(sId, 1);
    card.appendChild(buyMatBtn);
    matGrid.appendChild(card);
  }
  elModalBody.appendChild(matGrid);

  // ------------------------------------------------------------------------
  // 3. KATEGORIE «ANLAGEN & ERWEITERUNGEN» (PLATTENMATERIAL & LACKIERANLAGE)
  // ------------------------------------------------------------------------
  const bldHeader = document.createElement('div');
  bldHeader.className = 'shop-section-header';
  const builtCount = BUILDING_IDS.filter(id => state.buildings[id]).length;
  bldHeader.innerHTML = `
    <h3 class="shop-section-title">Anlagen: Plattenmaterial &amp; Lackieranlage</h3>
    <span class="card-badge ${builtCount >= BUILDING_IDS.length ? 'done' : ''}">${builtCount} / ${BUILDING_IDS.length} gebaut</span>
  `;
  elModalBody.appendChild(bldHeader);

  const bldGrid = document.createElement('div');
  bldGrid.className = 'card-grid';

  for (const bId of BUILDING_IDS) {
    const b = BUILDINGS[bId];
    const owned = Boolean(state.buildings[bId]);
    const wsLockedB = state.workshopLevel < b.reqWorkshop;
    const canBuyB = !owned && !wsLockedB && state.money >= b.cost;

    const card = document.createElement('div');
    card.className = `game-card ${wsLockedB ? 'locked' : (canBuyB ? 'ready' : '')}`;
    card.innerHTML = `
      <div class="card-media">
        <img src="${ASSET_FILES[b.sprite]}" alt="${b.name}">
        ${wsLockedB ? '<div class="wood-lock-overlay" aria-hidden="true">🔒</div>' : ''}
      </div>
      <div>
        <div class="card-top">
          <h3 class="card-title">${b.name}</h3>
          <span class="card-badge ${owned ? 'done' : (wsLockedB ? 'lock' : '')}">
            ${owned ? 'Gebaut ✓' : (wsLockedB ? `Werkst. St.${b.reqWorkshop}` : `${b.cost} CHF`)}
          </span>
        </div>
        <p class="card-desc">${b.desc}</p>
      </div>
    `;

    const bBtn = document.createElement('button');
    bBtn.type = 'button';
    bBtn.className = 'modal-btn btn-green';
    if (owned) {
      bBtn.disabled = true;
      bBtn.textContent = 'Bereits gebaut ✓';
    } else if (wsLockedB) {
      bBtn.disabled = true;
      bBtn.textContent = `🔒 ab Werkstatt-Stufe ${b.reqWorkshop}`;
    } else {
      bBtn.disabled = !canBuyB;
      bBtn.textContent = `${b.name} kaufen (${b.cost} CHF)`;
      bBtn.onclick = () => buyBuilding(bId);
    }
    card.appendChild(bBtn);
    bldGrid.appendChild(card);
  }
  elModalBody.appendChild(bldGrid);

  // ------------------------------------------------------------------------
  // 3. KATEGORIE «TEAM» (ÜBERSICHT, WEITERBILDEN & NEUE MITARBEITENDE)
  // ------------------------------------------------------------------------
  const teamHeader = document.createElement('div');
  teamHeader.className = 'shop-section-header';
  teamHeader.innerHTML = `
    <h3 class="shop-section-title">Team &amp; Weiterbildung</h3>
    <span class="card-badge ${state.team.length >= curWs.maxWorkers ? 'done' : ''}">${state.team.length} / ${curWs.maxWorkers} Plätze</span>
  `;
  elModalBody.appendChild(teamHeader);

  const teamList = document.createElement('div');
  teamList.className = 'team-list';

  for (const member of state.team) {
    const wt = getWorkerTypeInfo(member.type);
    const spKey = getWorkerSpriteKey(member);
    const nextType = wt.trainTo ? WORKER_TYPES[wt.trainTo] : null;
    const canTrain = nextType && state.money >= wt.trainCost;
    const runtimeW = workers.find(x => x.id === member.id);
    const isDelivering = runtimeW && (runtimeW.inVan || runtimeW.deliveryId != null);
    const isWorking = runtimeW && runtimeW.assignedStation != null;
    const driveBadgeHtml = member.type === 'lehrling'
      ? '<span class="worker-status-chip no-drive">Kein Lieferwagen</span>'
      : member.type === 'meister'
        ? '<span class="worker-status-chip delivering">🚐 Liefert ×0.75</span>'
        : '<span class="worker-status-chip">🚐 Darf liefern</span>';
    const liveStatusHtml = isDelivering
      ? '<span class="worker-status-chip delivering">🚐 Auf Auslieferung</span>'
      : isWorking
        ? '<span class="worker-status-chip">🔨 Arbeitet</span>'
        : '<span class="worker-status-chip">✓ Frei</span>';

    const isRenaming = openModal && openModal.type === 'shop' && openModal.renamingWorkerId === member.id;
    const row = document.createElement('div');
    row.className = 'team-member-card';

    const mainWrap = document.createElement('div');
    mainWrap.className = 'team-member-main';

    const avatarWrap = document.createElement('div');
    avatarWrap.className = 'team-avatar-wrap';
    avatarWrap.innerHTML = `
      <img src="${ASSET_FILES[spKey]}" class="team-avatar" alt="">
      <span class="team-badge-chip" title="${wt.name}">${wt.badge}</span>
    `;
    mainWrap.appendChild(avatarWrap);

    const infoWrap = document.createElement('div');
    infoWrap.className = 'team-member-info';

    if (isRenaming) {
      const editRow = document.createElement('div');
      editRow.className = 'team-rename-row';

      const renameInput = document.createElement('input');
      renameInput.type = 'text';
      renameInput.maxLength = WORKER_NAME_MAX_LEN;
      renameInput.required = true;
      renameInput.className = 'team-rename-input';
      renameInput.placeholder = `Name (max. ${WORKER_NAME_MAX_LEN})`;
      renameInput.value = openModal.renameDraft != null ? openModal.renameDraft : member.name;

      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'team-rename-save-btn';
      saveBtn.textContent = '✓ Speichern';
      saveBtn.disabled = renameInput.value.trim().length === 0;

      const diceBtn = document.createElement('button');
      diceBtn.type = 'button';
      diceBtn.className = 'team-rename-icon-btn';
      diceBtn.title = 'Zufälligen Namen vorschlagen';
      diceBtn.textContent = '🎲';
      diceBtn.addEventListener('click', () => {
        Sound.tap();
        const nextName = pickRandomChName(member.gender, renameInput.value).slice(0, WORKER_NAME_MAX_LEN);
        renameInput.value = nextName;
        openModal.renameDraft = nextName;
        saveBtn.disabled = nextName.trim().length === 0;
        renameInput.focus();
      });

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'team-rename-cancel-btn';
      cancelBtn.title = 'Abbrechen';
      cancelBtn.textContent = '✕';
      cancelBtn.addEventListener('click', () => {
        Sound.tap();
        openModal.renamingWorkerId = null;
        openModal.renameDraft = '';
        renderModal();
      });

      renameInput.addEventListener('input', () => {
        openModal.renameDraft = renameInput.value;
        saveBtn.disabled = renameInput.value.trim().length === 0;
      });
      renameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (renameInput.value.trim().length > 0) {
            renameWorker(member.id, renameInput.value);
          }
        } else if (e.key === 'Escape') {
          e.preventDefault();
          openModal.renamingWorkerId = null;
          openModal.renameDraft = '';
          renderModal();
        }
      });
      saveBtn.addEventListener('click', () => renameWorker(member.id, renameInput.value));

      editRow.appendChild(renameInput);
      editRow.appendChild(diceBtn);
      editRow.appendChild(saveBtn);
      editRow.appendChild(cancelBtn);
      infoWrap.appendChild(editRow);

      setTimeout(() => {
        renameInput.focus();
        renameInput.select();
      }, 20);
    } else {
      const nameRow = document.createElement('div');
      nameRow.className = 'team-name-row';

      const nameEl = document.createElement('h4');
      nameEl.className = 'team-member-name';
      nameEl.textContent = `${member.name}${member.isStarter ? ' (Bankschreiner)' : ''}`;
      nameRow.appendChild(nameEl);

      const renameBtn = document.createElement('button');
      renameBtn.type = 'button';
      renameBtn.className = 'team-rename-btn';
      renameBtn.title = `${member.name} umbenennen`;
      renameBtn.textContent = '✏️ Umbenennen';
      renameBtn.addEventListener('click', () => {
        Sound.tap();
        openModal.renamingWorkerId = member.id;
        openModal.renameDraft = member.name;
        renderModal();
      });
      nameRow.appendChild(renameBtn);
      infoWrap.appendChild(nameRow);
    }

    const metaDiv = document.createElement('div');
    metaDiv.className = 'team-member-meta';
    metaDiv.innerHTML = `
      <span class="stat-chip">${wt.badge} ${wt.name}</span>
      <span class="stat-chip ${wt.timeFactor <= 0.5 ? 'good' : ''}">Arbeitszeit ×${wt.timeFactor.toFixed(1)}</span>
      ${driveBadgeHtml}
      ${liveStatusHtml}
    `;
    infoWrap.appendChild(metaDiv);
    mainWrap.appendChild(infoWrap);
    row.appendChild(mainWrap);

    if (nextType) {
      const trainBtn = document.createElement('button');
      trainBtn.type = 'button';
      trainBtn.className = 'team-train-btn';
      trainBtn.disabled = !canTrain;
      trainBtn.textContent = `Weiterbilden → ${nextType.badge} ${nextType.shortName} (${wt.trainCost} CHF)`;
      trainBtn.onclick = () => trainWorker(member.id);
      row.appendChild(trainBtn);
    } else {
      const doneBadge = document.createElement('span');
      doneBadge.className = 'card-badge done';
      doneBadge.textContent = '👑 Meisterstufe ✓';
      row.appendChild(doneBadge);
    }

    teamList.appendChild(row);
  }
  elModalBody.appendChild(teamList);

  // Button «Mitarbeiter einstellen»
  const canHireSlot = state.team.length < curWs.maxWorkers;
  const hireOpenBtn = document.createElement('button');
  hireOpenBtn.type = 'button';
  hireOpenBtn.className = 'modal-btn btn-amber';
  if (canHireSlot) {
    hireOpenBtn.textContent = '+ Mitarbeiter einstellen (ab 400 CHF)';
    hireOpenBtn.onclick = () => {
      Sound.tap();
      openHireModal();
    };
  } else if (nextWs) {
    hireOpenBtn.disabled = true;
    hireOpenBtn.textContent = `Mehr Plätze ab Werkstatt St.${nextWs.level} (${nextWs.name})`;
  } else {
    hireOpenBtn.disabled = true;
    hireOpenBtn.textContent = 'Team komplett (5 / 5 Mitarbeitende) ✓';
  }
  elModalBody.appendChild(hireOpenBtn);

  // ------------------------------------------------------------------------
  // 3. KATEGORIE «MASCHINEN»
  // ------------------------------------------------------------------------
  const machSectionTitle = document.createElement('div');
  machSectionTitle.className = 'shop-section-header';
  machSectionTitle.innerHTML = `<h3 class="shop-section-title">Maschinen</h3>`;
  elModalBody.appendChild(machSectionTitle);

  const grid = document.createElement('div');
  grid.className = 'card-grid';

  for (const id of ['saw', 'drying', 'planer', 'workbench']) {
    const m = MACHINES[id];
    const curLvl = state.machines[id];
    const curInfo = m.levels[curLvl - 1];
    const nextInfo = m.levels[curLvl] || null;
    const locked = nextInfo && state.level < nextInfo.reqLevel;
    const canBuy = nextInfo && !locked && state.money >= nextInfo.cost;
    const previewSprite = nextInfo ? nextInfo.sprite : curInfo.sprite;
    const previewImg = ASSET_FILES[previewSprite];

    const card = document.createElement('div');
    card.className = `game-card ${locked ? 'locked' : (canBuy ? 'ready' : '')}`;

    card.innerHTML = `
      <div class="card-media">
        <img src="${previewImg}" alt="${nextInfo ? nextInfo.name : curInfo.name}">
      </div>
      <div>
        <div class="card-top">
          <div>
            <h3 class="card-title">${m.title}</h3>
            <p class="card-desc">Aktuell: St.${curLvl} ${curInfo.name} (×${curInfo.factor})</p>
          </div>
          <span class="card-badge ${!nextInfo ? 'done' : (locked ? 'lock' : '')}">
            ${!nextInfo ? 'Max. Stufe ✓' : (locked ? 'Stufe ' + nextInfo.reqLevel : 'Stufe ' + nextInfo.level)}
          </span>
        </div>
      </div>
      ${nextInfo ? `
        <div class="req-list">
          <div class="req-row ok">
            <span>Neu: ${nextInfo.name}</span>
            <span>×${nextInfo.factor}</span>
          </div>
          <div class="req-row">
            <span>Vorteil</span>
            <span>${Math.round(curInfo.factor / nextInfo.factor * 10) / 10}× schneller</span>
          </div>
        </div>
        <p class="card-desc">${nextInfo.desc}</p>
      ` : `<p class="card-desc">Deine ${m.title} ist voll ausgebaut!</p>`}
    `;

    const buyBtn = document.createElement('button');
    buyBtn.type = 'button';
    buyBtn.className = 'modal-btn btn-blue';
    if (!nextInfo) {
      buyBtn.disabled = true;
      buyBtn.textContent = 'Voll ausgebaut ✓';
    } else if (locked) {
      buyBtn.disabled = true;
      buyBtn.textContent = `Frei ab Stufe ${nextInfo.reqLevel}`;
    } else {
      buyBtn.disabled = !canBuy;
      buyBtn.textContent = `${nextInfo.name} kaufen (${nextInfo.cost} CHF)`;
      buyBtn.onclick = () => buyMachineUpgrade(id);
    }
    card.appendChild(buyBtn);
    grid.appendChild(card);
  }

  elModalBody.appendChild(grid);
}

function renderHireModal() {
  const curWs = getWorkshopInfo();
  const step = openModal.step || 1;

  if (step === 1) {
    elModalTitle.textContent = 'Mitarbeiter einstellen – Schritt 1/2';
    elModalSub.textContent = `Wähle zuerst den Typ (${state.team.length} / ${curWs.maxWorkers} Plätze belegt):`;

    const topBar = document.createElement('div');
    topBar.className = 'hire-step-bar';
    topBar.innerHTML = `<span class="stat-chip">Dein Geld: ${state.money} CHF</span>`;
    const backShopBtn = document.createElement('button');
    backShopBtn.type = 'button';
    backShopBtn.className = 'small-skip-btn';
    backShopBtn.textContent = '← Zurück zum Shop';
    backShopBtn.onclick = () => openNamedModal('shop');
    topBar.appendChild(backShopBtn);
    elModalBody.appendChild(topBar);

    const grid = document.createElement('div');
    grid.className = 'card-grid';

    for (const typeId of WORKER_TYPE_IDS) {
      const wt = WORKER_TYPES[typeId];
      const canAfford = state.money >= wt.cost;

      const card = document.createElement('div');
      card.className = `game-card ${canAfford ? 'ready' : ''}`;
      card.innerHTML = `
        <div class="hire-type-previews">
          <img src="${ASSET_FILES[wt.sprites.w]}" alt="${wt.name} Frau">
          <img src="${ASSET_FILES[wt.sprites.m]}" alt="${wt.name} Mann">
        </div>
        <div>
          <div class="card-top">
            <h3 class="card-title">${wt.badge} ${wt.name}</h3>
            <span class="card-badge">${wt.cost} CHF</span>
          </div>
          <p class="card-desc">${wt.desc}</p>
        </div>
        <div class="req-list">
          <div class="req-row ${wt.timeFactor <= 1 ? 'ok' : ''}">
            <span>Arbeitszeit</span>
            <span>×${wt.timeFactor.toFixed(1)}</span>
          </div>
          <div class="req-row">
            <span>Lauftempo</span>
            <span>${wt.walkFactor < 1 ? 'Gemütlich' : wt.walkFactor > 1 ? 'Sehr flink' : 'Normal'}</span>
          </div>
        </div>
      `;

      const pickBtn = document.createElement('button');
      pickBtn.type = 'button';
      pickBtn.className = 'modal-btn btn-green';
      pickBtn.disabled = !canAfford;
      pickBtn.textContent = canAfford
        ? `${wt.name} wählen →`
        : `Zu wenig Geld (${wt.cost} CHF)`;
      pickBtn.onclick = () => {
        Sound.tap();
        openModal.selectedType = typeId;
        openModal.step = 2;
        renderModal();
      };
      card.appendChild(pickBtn);
      grid.appendChild(card);
    }

    elModalBody.appendChild(grid);
    return;
  }

  // Schritt 2: Frau oder Mann wählen + Namen eingeben (Pflicht, max. 14 Zeichen)
  const wt = getWorkerTypeInfo(openModal.selectedType);
  const gender = openModal.gender === 'm' ? 'm' : 'w';
  const canAfford = state.money >= wt.cost;

  elModalTitle.textContent = 'Mitarbeiter einstellen – Schritt 2/2';
  elModalSub.textContent = `${wt.badge} ${wt.name} (${wt.cost} CHF) – wähle Frau oder Mann und gib einen Namen ein!`;

  const stepBar = document.createElement('div');
  stepBar.className = 'hire-step-bar';
  stepBar.innerHTML = `
    <div class="station-stats">
      <span class="stat-chip good">${wt.badge} ${wt.name}</span>
      <span class="stat-chip">Arbeitszeit ×${wt.timeFactor.toFixed(1)}</span>
      <span class="stat-chip">${wt.cost} CHF</span>
    </div>
  `;
  const backBtn = document.createElement('button');
  backBtn.type = 'button';
  backBtn.className = 'small-skip-btn';
  backBtn.textContent = '← Typ ändern';
  backBtn.onclick = () => {
    Sound.tap();
    openModal.step = 1;
    renderModal();
  };
  stepBar.appendChild(backBtn);
  elModalBody.appendChild(stepBar);

  const genderGrid = document.createElement('div');
  genderGrid.className = 'hire-gender-grid';

  for (const gOpt of [{ id: 'w', label: 'Frau' }, { id: 'm', label: 'Mann' }]) {
    const gBtn = document.createElement('button');
    gBtn.type = 'button';
    gBtn.className = `hire-gender-card ${gender === gOpt.id ? 'selected' : ''}`;
    gBtn.innerHTML = `
      <img src="${ASSET_FILES[wt.sprites[gOpt.id]]}" alt="${wt.name} ${gOpt.label}">
      <strong>${gOpt.label}</strong>
      <span class="card-desc">Nur Optik – gleiches Tempo</span>
    `;
    gBtn.onclick = () => {
      Sound.tap();
      openModal.gender = gOpt.id;
      if (!openModal.customNameEdited) {
        openModal.name = pickRandomChName(gOpt.id);
      }
      renderModal();
    };
    genderGrid.appendChild(gBtn);
  }
  elModalBody.appendChild(genderGrid);

  // Name (Pflicht, Vorschlag vorausgefüllt, max. 14 Zeichen)
  const nameBox = document.createElement('div');
  nameBox.className = 'hire-name-box';

  const nameHead = document.createElement('div');
  nameHead.className = 'hire-name-head';
  const nameLabel = document.createElement('label');
  nameLabel.className = 'wood-picker-label';
  nameLabel.htmlFor = 'hire-name-input';
  nameLabel.textContent = `Name (Pflicht, max. ${WORKER_NAME_MAX_LEN} Zeichen):`;
  const charCounter = document.createElement('span');
  charCounter.className = 'hire-char-count';
  nameHead.appendChild(nameLabel);
  nameHead.appendChild(charCounter);
  nameBox.appendChild(nameHead);

  const nameRow = document.createElement('div');
  nameRow.className = 'hire-name-row';

  const nameInput = document.createElement('input');
  nameInput.id = 'hire-name-input';
  nameInput.type = 'text';
  nameInput.required = true;
  nameInput.maxLength = WORKER_NAME_MAX_LEN;
  nameInput.className = 'hire-name-input';
  nameInput.placeholder = pickRandomChName(gender);
  nameInput.value = (openModal.name || '').slice(0, WORKER_NAME_MAX_LEN);

  const nameErrorHint = document.createElement('div');
  nameErrorHint.className = 'hire-name-error hidden';
  nameErrorHint.textContent = `Bitte gib einen Namen ein (1–${WORKER_NAME_MAX_LEN} Zeichen).`;

  const confirmBtn = document.createElement('button');
  confirmBtn.type = 'button';
  confirmBtn.className = 'modal-btn btn-green';

  function syncHireNameUi() {
    const val = nameInput.value.slice(0, WORKER_NAME_MAX_LEN);
    if (nameInput.value !== val) nameInput.value = val;
    openModal.name = val;
    const trimmed = val.trim();
    charCounter.textContent = `${val.length} / ${WORKER_NAME_MAX_LEN}`;
    nameErrorHint.classList.toggle('hidden', trimmed.length > 0);
    confirmBtn.disabled = !canAfford || trimmed.length === 0;
    confirmBtn.textContent = trimmed
      ? `${trimmed} einstellen (${wt.cost} CHF)`
      : `Bitte Namen eingeben (${wt.cost} CHF)`;
  }

  nameInput.addEventListener('input', () => {
    openModal.customNameEdited = nameInput.value.trim().length > 0;
    syncHireNameUi();
  });
  nameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && canAfford && nameInput.value.trim().length > 0) {
      e.preventDefault();
      hireWorker(wt.id, gender, nameInput.value);
    }
  });

  const diceBtn = document.createElement('button');
  diceBtn.type = 'button';
  diceBtn.className = 'hire-dice-btn';
  diceBtn.title = 'Zufälligen Schweizer Vornamen würfeln';
  diceBtn.textContent = '🎲';
  diceBtn.onclick = () => {
    Sound.tap();
    openModal.name = pickRandomChName(gender, openModal.name).slice(0, WORKER_NAME_MAX_LEN);
    openModal.customNameEdited = false;
    nameInput.value = openModal.name;
    syncHireNameUi();
  };

  nameRow.appendChild(nameInput);
  nameRow.appendChild(diceBtn);
  nameBox.appendChild(nameRow);
  nameBox.appendChild(nameErrorHint);
  elModalBody.appendChild(nameBox);

  confirmBtn.onclick = () => hireWorker(wt.id, gender, nameInput.value);
  syncHireNameUi();
  elModalBody.appendChild(confirmBtn);
}

function renderFurnitureStockModal() {
  elModalTitle.textContent = 'Lager & Direktverkauf';
  elModalSub.textContent = 'Verkaufe fertige Möbel oder Holz direkt an Laufkundschaft (60 % des Auftragspreises, sofort ohne Lieferfahrt).';

  const orderedMap = getOrderedQtyMap();

  const saleBanner = document.createElement('div');
  saleBanner.className = 'direct-sale-banner';
  saleBanner.innerHTML = `
    <span>🏪</span>
    <span><strong>Laufkundschaft-Direktverkauf:</strong> Jede vorrätige Ware lässt sich sofort für <strong>60 %</strong> des Auftragspreises verkaufen – ganz ohne Lieferwagen!</span>
  `;
  elModalBody.appendChild(saleBanner);

  // ------------------------------------------------------------------------
  // 1. MASSIVHOLZMÖBEL (MIT DIREKTVERKAUF PRO HOLZART & LACKIERUNG)
  // ------------------------------------------------------------------------
  const massivHeader = document.createElement('div');
  massivHeader.className = 'shop-section-header';
  massivHeader.innerHTML = `
    <h3 class="shop-section-title">Massivholzmöbel</h3>
    <span class="lacquer-badge">✨ Lackiert: ${getTotalLacqueredCount()}</span>
  `;
  elModalBody.appendChild(massivHeader);

  const massivStockRows = [];
  for (const f of FURNITURE) {
    for (const wId of WOOD_IDS) {
      const qUn = getUnlacqueredFurnitureCount(f.id, wId);
      const qLa = getLacqueredFurnitureCount(f.id, wId);
      const orderedQty = orderedMap.get(`${f.id}::${wId}`) || 0;
      const hasSurplus = (qUn + qLa) > orderedQty;
      if (qUn > 0) {
        massivStockRows.push({
          key: f.id,
          wood: wId,
          qty: qUn,
          lacquered: false,
          sprite: f.sprite,
          title: formatWoodItemName(f.id, wId, false),
          noOrder: hasSurplus
        });
      }
      if (qLa > 0) {
        massivStockRows.push({
          key: f.id,
          wood: wId,
          qty: qLa,
          lacquered: true,
          sprite: f.sprite,
          title: formatWoodItemName(f.id, wId, false),
          noOrder: hasSurplus
        });
      }
    }
  }

  if (massivStockRows.length > 0) {
    const stockList = document.createElement('div');
    stockList.className = 'stock-sell-list';

    for (const item of massivStockRows) {
      const price = getDirectSalePrice(item.key, item.wood, item.lacquered);
      const row = document.createElement('div');
      row.className = `stock-sell-row ${item.noOrder ? 'no-order' : ''}`;
      row.innerHTML = `
        <div class="stock-sell-main">
          <span class="req-thumb-wrap">
            <img src="${ASSET_FILES[item.sprite]}" class="req-thumb ${item.lacquered ? 'lacquer-shimmer' : ''}" alt="${item.title}">
            <i class="req-wood-dot wood-${item.wood}" aria-hidden="true"></i>
          </span>
          <div class="stock-sell-info">
            <div class="stock-sell-title">
              <strong>${item.qty}× ${item.title}</strong>
              ${item.lacquered ? '<span class="lacquer-badge">✨ lackiert</span>' : ''}
              ${item.noOrder ? '<span class="no-order-chip">ohne Auftrag</span>' : ''}
            </div>
            <div class="stock-sell-sub">${renderWoodBadgeHtml(item.wood)} · Direktverkauf (60 %)</div>
          </div>
        </div>
      `;

      const sellBtn = document.createElement('button');
      sellBtn.type = 'button';
      sellBtn.className = 'stock-sell-btn';
      sellBtn.textContent = `💰 Verkaufen (+${price} CHF)`;
      sellBtn.addEventListener('click', () => sellStockItem(item.key, item.wood, item.lacquered));
      row.appendChild(sellBtn);
      stockList.appendChild(row);
    }
    elModalBody.appendChild(stockList);
  } else {
    const emptyBox = document.createElement('div');
    emptyBox.className = 'bauplatz-notice';
    emptyBox.innerHTML = '<span>🪑</span><span>Aktuell keine fertigen Massivholzmöbel im Lager.</span>';
    elModalBody.appendChild(emptyBox);
  }

  // ------------------------------------------------------------------------
  // 2. PLATTENMÖBEL (AB WERKSTATTSTUFE 2 ODER BEI BESTAND)
  // ------------------------------------------------------------------------
  if (state.workshopLevel >= 2 || getTotalPanelFurnitureCount() > 0) {
    const pfHeader = document.createElement('div');
    pfHeader.className = 'shop-section-header';
    pfHeader.innerHTML = `
      <h3 class="shop-section-title">Plattenmöbel (CNC &amp; Zusammenbau)</h3>
      <span class="wood-badge wood-badge-platte"><i class="wood-dot wood-platte"></i>${getTotalPanelFurnitureCount()} Stück</span>
    `;
    elModalBody.appendChild(pfHeader);

    const pfList = document.createElement('div');
    pfList.className = 'stock-sell-list';
    for (const pf of PANEL_FURNITURE) {
      const q = getItemCount(pf.id);
      const orderedQty = orderedMap.get(`${pf.id}::platte`) || 0;
      const noOrder = q > orderedQty;
      const price = getDirectSalePrice(pf.id, 'platte', false);
      const row = document.createElement('div');
      row.className = `stock-sell-row ${q > 0 ? (noOrder ? 'no-order' : '') : 'empty-stock'}`;
      row.innerHTML = `
        <div class="stock-sell-main">
          <span class="req-thumb-wrap">
            <img src="${ASSET_FILES[pf.sprite]}" class="req-thumb" alt="${pf.name}">
            <i class="req-wood-dot wood-platte" aria-hidden="true"></i>
          </span>
          <div class="stock-sell-info">
            <div class="stock-sell-title">
              <strong>${q}× ${pf.name}</strong>
              ${state.level < pf.reqLevel ? `<span class="card-badge lock">ab Stufe ${pf.reqLevel}</span>` : ''}
              ${noOrder ? '<span class="no-order-chip">ohne Auftrag</span>' : ''}
            </div>
            <div class="stock-sell-sub">${renderWoodBadgeHtml('platte')}</div>
          </div>
        </div>
      `;
      if (q > 0) {
        const sellBtn = document.createElement('button');
        sellBtn.type = 'button';
        sellBtn.className = 'stock-sell-btn';
        sellBtn.textContent = `💰 Verkaufen (+${price} CHF)`;
        sellBtn.addEventListener('click', () => sellStockItem(pf.id, 'platte', false));
        row.appendChild(sellBtn);
      } else {
        const zeroBadge = document.createElement('span');
        zeroBadge.className = 'card-badge lock';
        zeroBadge.textContent = '0 im Lager';
        row.appendChild(zeroBadge);
      }
      pfList.appendChild(row);
    }
    elModalBody.appendChild(pfList);
  }

  // ------------------------------------------------------------------------
  // 3. HOLZ, BRETTER & PLATTENMATERIAL (JEDE VORRÄTIGE WARE VERKAUFBAR)
  // ------------------------------------------------------------------------
  const rawHeader = document.createElement('div');
  rawHeader.className = 'shop-section-header';
  rawHeader.innerHTML = `<h3 class="shop-section-title">Holz, Bretter &amp; Plattenmaterial</h3>`;
  elModalBody.appendChild(rawHeader);

  const rawItems = [];
  for (const key of ['planed', 'dried', 'rough', 'logs']) {
    for (const wId of WOOD_IDS) {
      const q = getItemCount(key, wId);
      if (q > 0) {
        rawItems.push({
          key,
          wood: wId,
          qty: q,
          title: formatWoodItemName(key, wId, false),
          imgPath: getItemImagePath(key, wId)
        });
      }
    }
  }
  for (const key of ['cncParts', 'panelCuts', 'panels']) {
    const q = getItemCount(key);
    if (q > 0) {
      rawItems.push({
        key,
        wood: 'platte',
        qty: q,
        title: ITEM_LABELS[key] || key,
        imgPath: getItemImagePath(key, 'platte')
      });
    }
  }

  if (rawItems.length > 0) {
    const rawList = document.createElement('div');
    rawList.className = 'stock-sell-list';
    for (const item of rawItems) {
      const price = getDirectSalePrice(item.key, item.wood, false);
      const row = document.createElement('div');
      row.className = 'stock-sell-row';
      row.innerHTML = `
        <div class="stock-sell-main">
          <span class="req-thumb-wrap">
            <img src="${item.imgPath}" class="req-thumb" alt="${item.title}">
            <i class="req-wood-dot wood-${item.wood}" aria-hidden="true"></i>
          </span>
          <div class="stock-sell-info">
            <div class="stock-sell-title"><strong>${item.qty}× ${item.title}</strong></div>
            <div class="stock-sell-sub">${renderWoodBadgeHtml(item.wood)} · Direktverkauf (60 %)</div>
          </div>
        </div>
      `;
      const sellBtn = document.createElement('button');
      sellBtn.type = 'button';
      sellBtn.className = 'stock-sell-btn';
      sellBtn.textContent = `💰 Verkaufen (+${price} CHF)`;
      sellBtn.addEventListener('click', () => sellStockItem(item.key, item.wood, false));
      row.appendChild(sellBtn);
      rawList.appendChild(row);
    }
    elModalBody.appendChild(rawList);
  } else {
    const emptyRaw = document.createElement('div');
    emptyRaw.className = 'bauplatz-notice';
    emptyRaw.innerHTML = '<span>🪵</span><span>Aktuell keine Stämme, Bretter oder Platten im Lager.</span>';
    elModalBody.appendChild(emptyRaw);
  }

  // Kompakte Übersicht aller Massivholzmöbel-Arten
  const allFurnHeader = document.createElement('div');
  allFurnHeader.className = 'shop-section-header';
  allFurnHeader.innerHTML = `<h3 class="shop-section-title">Alle Möbel-Arten (Übersicht)</h3>`;
  elModalBody.appendChild(allFurnHeader);

  const list = document.createElement('div');
  list.className = 'req-list';
  for (const f of FURNITURE) {
    const totalQty = getItemCount(f.id);
    const hasLacq = getLacqueredFurnitureCount(f.id) > 0;
    const unlockedWoods = WOOD_IDS.filter(wId => isWoodUnlocked(wId) || getItemCount(f.id, wId) > 0);
    const dotsHtml = unlockedWoods.map(wId => {
      const qUn = getUnlacqueredFurnitureCount(f.id, wId);
      const qLa = getLacqueredFurnitureCount(f.id, wId);
      const wInfo = WOOD_TYPES[wId];
      let html = `<span class="wood-badge wood-badge-${wId}" style="opacity:${(qUn + qLa) > 0 ? 1 : 0.45}"><i class="wood-dot wood-${wId}"></i>${wInfo.shortName}: ${qUn + qLa}</span>`;
      if (qLa > 0) {
        html += `<span class="lacquer-badge" title="${qLa}× lackiert (+40 % CHF / +20 % XP)">✨ ${qLa}</span>`;
      }
      return html;
    }).join('');

    const row = document.createElement('div');
    row.className = `req-row ${totalQty > 0 ? 'ok' : ''}`;
    row.innerHTML = `
      <span class="req-item-wrap">
        <span class="req-thumb-wrap">
          <img src="${ASSET_FILES[f.sprite]}" class="req-thumb ${hasLacq ? 'lacquer-shimmer' : ''}" alt="">
        </span>
        <span>${f.name} ${state.level < f.reqLevel ? '(ab Stufe ' + f.reqLevel + ')' : ''}</span>
      </span>
      <span class="wood-stock-sub">${dotsHtml}</span>
    `;
    list.appendChild(row);
  }
  elModalBody.appendChild(list);

  const btnRow = document.createElement('div');
  btnRow.className = 'modal-btn-row';

  if (isStationBuilt('paintBooth')) {
    const paintBtn = document.createElement('button');
    paintBtn.type = 'button';
    paintBtn.className = 'modal-btn btn-amber';
    paintBtn.textContent = '✨ Zur Lackieranlage';
    paintBtn.onclick = () => openStationModal('paintBooth');
    btnRow.appendChild(paintBtn);
  }

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'modal-btn btn-green';
  btn.textContent = 'Zur Auftragstafel';
  btn.onclick = () => openNamedModal('orders');
  btnRow.appendChild(btn);

  elModalBody.appendChild(btnRow);
}

function renderDeliveriesModal() {
  elModalTitle.textContent = 'Unterwegs – Lieferungen';
  elModalSub.textContent = 'Alle bestellten Stämme, Platten und Kleinmaterialien fahren nach dem Countdown durchs Tor.';

  const sec = buildIncomingDeliveriesSection(null, '🚚 Laufende Bestellungen');
  if (sec) {
    elModalBody.appendChild(sec);
  } else {
    const emptyBox = document.createElement('div');
    emptyBox.className = 'bauplatz-notice';
    emptyBox.innerHTML = '<span>🚚</span><span>Aktuell sind keine Bestellungen unterwegs. Bestelle rechtzeitig Stämme, Platten oder Kleinmaterial voraus!</span>';
    elModalBody.appendChild(emptyBox);
  }

  const btnRow = document.createElement('div');
  btnRow.className = 'modal-btn-row';

  const bLog = document.createElement('button');
  bLog.type = 'button';
  bLog.className = 'modal-btn btn-amber';
  bLog.textContent = 'Stämme bestellen →';
  bLog.onclick = () => openStationModal('lumberyard');
  btnRow.appendChild(bLog);

  const bMat = document.createElement('button');
  bMat.type = 'button';
  bMat.className = 'modal-btn btn-blue';
  bMat.textContent = 'Kleinmaterial (Shop) →';
  bMat.onclick = () => openNamedModal('shop', { scrollToId: 'shop-section-material' });
  btnRow.appendChild(bMat);

  if (state.buildings.panelYard) {
    const bPan = document.createElement('button');
    bPan.type = 'button';
    bPan.className = 'modal-btn btn-teal';
    bPan.textContent = 'Platten bestellen →';
    bPan.onclick = () => openStationModal('panelYard');
    btnRow.appendChild(bPan);
  }

  elModalBody.appendChild(btnRow);
}

function renderGameMenuModal() {
  const curWs = getWorkshopInfo();
  const shopName = sanitizeShopName(state && state.shopName, 'Meine Schreinerei');
  elModalTitle.textContent = 'Schreinerei-Menü';
  elModalSub.textContent = `${shopName} · Stufe ${state.level} · ${state.money} CHF`;

  const summary = document.createElement('div');
  summary.className = 'game-menu-summary';
  summary.innerHTML = `
    <img src="${ASSET_FILES[curWs.bgKey]}" class="menu-preview-thumb" alt="">
    <div class="menu-preview-info">
      <strong>${escapeHtml(shopName)}</strong>
      <span>St.${curWs.level} ${escapeHtml(curWs.name)} · Team: ${state.team.length} / ${curWs.maxWorkers}</span>
    </div>
  `;
  elModalBody.appendChild(summary);

  if (openModal && openModal.justSaved) {
    const savedBadge = document.createElement('div');
    savedBadge.className = 'game-menu-saved-badge';
    savedBadge.textContent = 'Gespeichert ✓';
    elModalBody.appendChild(savedBadge);
  }

  const actions = document.createElement('div');
  actions.className = 'game-menu-actions';

  const saveBtn = document.createElement('button');
  saveBtn.type = 'button';
  saveBtn.className = 'modal-btn game-menu-btn btn-green';
  saveBtn.textContent = (openModal && openModal.justSaved) ? '💾 Gespeichert ✓' : '💾 Speichern';
  saveBtn.onclick = () => {
    saveState(true);
    Sound.complete();
    showToast('Gespeichert ✓', 'good');
    if (openModal) openModal.justSaved = true;
    renderModal();
  };
  actions.appendChild(saveBtn);

  const menuBtn = document.createElement('button');
  menuBtn.type = 'button';
  menuBtn.className = 'modal-btn game-menu-btn btn-amber';
  menuBtn.textContent = '🏠 Zum Hauptmenü';
  menuBtn.onclick = () => {
    Sound.tap();
    returnToMainMenu();
  };
  actions.appendChild(menuBtn);

  const audioGrid = document.createElement('div');
  audioGrid.className = 'game-menu-audio-grid';

  const musicToggle = document.createElement('button');
  musicToggle.type = 'button';
  musicToggle.className = `game-menu-toggle-btn ${Sound.musicEnabled ? 'is-on' : ''}`;
  musicToggle.dataset.musicToggle = '1';
  musicToggle.innerHTML = `<span>🎵 Musik</span><span class="toggle-pill">${Sound.musicEnabled ? 'AN' : 'AUS'}</span>`;
  musicToggle.onclick = () => {
    toggleMusicSetting();
    renderModal();
  };
  audioGrid.appendChild(musicToggle);

  const soundToggle = document.createElement('button');
  soundToggle.type = 'button';
  soundToggle.className = `game-menu-toggle-btn ${Sound.enabled ? 'is-on' : ''}`;
  soundToggle.dataset.soundToggle = '1';
  soundToggle.innerHTML = `<span>🔊 Geräusche</span><span class="toggle-pill">${Sound.enabled ? 'AN' : 'AUS'}</span>`;
  soundToggle.onclick = () => {
    toggleSoundSetting();
    renderModal();
  };
  audioGrid.appendChild(soundToggle);

  actions.appendChild(audioGrid);

  const helpBtn = document.createElement('button');
  helpBtn.type = 'button';
  helpBtn.className = 'modal-btn btn-blue';
  helpBtn.textContent = '❓ Spielhilfe & Statistik';
  helpBtn.onclick = () => {
    Sound.tap();
    openNamedModal('help');
  };
  actions.appendChild(helpBtn);

  elModalBody.appendChild(actions);
}

function renderHelpModal() {
  elModalTitle.textContent = 'So funktioniert Holzwerk';
  elModalSub.textContent = 'Deine Schreinerei – vom Baumstamm & Plattenmaterial bis zur Kunden-Auslieferung!';

  const steps = document.createElement('div');
  steps.className = 'help-steps';
  steps.innerHTML = `
    <div class="help-step"><strong>1. Vorausplanen &amp; Lieferzeiten</strong>Stämme, Platten &amp; Kleinmaterial (Leim, Schrauben, Dübel) brauchen Lieferzeit («Unterwegs») – der Lastwagen fährt über die vordere Spur ans Holzlager.</div>
    <div class="help-step"><strong>2. Massivholz, Platten &amp; Direktverkauf</strong>Sägen → Trocknen → Hobeln → Möbel bauen. Ware ohne Auftrag kannst du im Lager (oben rechts auf «Möbel») direkt für 60 % verkaufen!</div>
    <div class="help-step"><strong>3. Auslieferung mit Lieferwagen</strong>Beim Abgeben fährt ein freier Jungschreiner (⭐) oder Erfahrener (👑, ×0.75) über die hintere Spur raus – Lehrlinge (🎓) dürfen nicht liefern!</div>
    <div class="help-step"><strong>4. Team, Speichern, Audio &amp; Kamera</strong>Gib deinen Mitarbeitenden eigene Namen (im Shop per ✏️). Über «☰» oben rechts kannst du speichern oder ins Hauptmenü zu anderen Spielständen wechseln. Mit 1 Finger verschieben, mit 2 Fingern zoomen!</div>
  `;
  elModalBody.appendChild(steps);

  const curWs = getWorkshopInfo();
  const statsBox = document.createElement('div');
  statsBox.className = 'station-summary';
  statsBox.innerHTML = `
    <div class="station-stats">
      <span class="stat-chip good">Schreinerei: ${escapeHtml(sanitizeShopName(state.shopName, 'Meine Schreinerei'))}</span>
      <span class="stat-chip good">Werkstatt: St.${curWs.level} ${curWs.name}</span>
      <span class="stat-chip">Team: ${state.team.length} / ${curWs.maxWorkers}</span>
      <span class="stat-chip">Gelieferte Aufträge: ${state.stats.ordersCompleted}</span>
      <span class="stat-chip">Direktverkäufe: ${state.stats.directSales || 0}</span>
      <span class="stat-chip">Gebaute Möbel: ${state.stats.furnitureBuilt}</span>
      <span class="stat-chip">Lackiert: ✨ ${state.stats.furnitureLacquered || 0}</span>
      <span class="stat-chip">Zeitfaktor: ×${TIME_SCALE} (Tempo ×${SPEED})</span>
    </div>
  `;
  elModalBody.appendChild(statsBox);

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'modal-btn btn-red';
  resetBtn.textContent = 'Diesen Spielstand zurücksetzen (Neustart)';
  resetBtn.onclick = () => {
    if (resetBtn.dataset.confirm === '1') {
      resetGame();
    } else {
      resetBtn.dataset.confirm = '1';
      resetBtn.textContent = 'Wirklich neu starten? Nochmals tippen!';
    }
  };
  elModalBody.appendChild(resetBtn);
}

// ==========================================================================
// HAUPTMENÜ-LOGIK & SPIELSTAND-VERWALTUNG (v0.9)
// ==========================================================================
let menuView = 'home'; // 'home' | 'new' | 'saves'
let menuRenamingId = null;
let menuDeletingId = null;
let shopSuggestionIndex = 0;

function formatLastPlayed(timestamp) {
  const ts = Number(timestamp);
  if (!ts || !Number.isFinite(ts)) return 'unbekannt';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return 'unbekannt';
  const pad = n => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function pickNextShopNameSuggestion(currentVal = '') {
  const cur = String(currentVal || '').trim().toLowerCase();
  for (let i = 0; i < SHOP_NAME_SUGGESTIONS.length; i++) {
    const candidate = SHOP_NAME_SUGGESTIONS[(shopSuggestionIndex + i) % SHOP_NAME_SUGGESTIONS.length];
    if (candidate.toLowerCase() !== cur) {
      shopSuggestionIndex = (shopSuggestionIndex + i + 1) % SHOP_NAME_SUGGESTIONS.length;
      return candidate;
    }
  }
  return DEFAULT_SHOP_NAME;
}

function updateNewGameNameUI() {
  if (!elMenuNewInput) return;
  const val = elMenuNewInput.value.slice(0, SHOP_NAME_MAX_LEN);
  if (elMenuNewInput.value !== val) elMenuNewInput.value = val;
  const trimmed = val.trim();
  if (elMenuNewCharCount) {
    elMenuNewCharCount.textContent = `${val.length} / ${SHOP_NAME_MAX_LEN}`;
  }
  const isValid = trimmed.length > 0 && trimmed.length <= SHOP_NAME_MAX_LEN;
  if (elMenuNewStart) elMenuNewStart.disabled = !isValid;
  if (elMenuNewError && isValid) elMenuNewError.classList.add('hidden');
}

function refreshMenuHomeState() {
  const saves = readSavesIndex();
  if (elMenuBtnContinue) {
    elMenuBtnContinue.disabled = saves.length === 0;
  }
  if (elMenuContinueSub) {
    if (saves.length === 0) {
      elMenuContinueSub.textContent = 'Noch kein Spielstand vorhanden';
    } else if (saves.length === 1) {
      elMenuContinueSub.textContent = `«${saves[0].name}» · St. ${saves[0].level} · ${saves[0].money} CHF`;
    } else {
      elMenuContinueSub.textContent = `«${saves[0].name}» · ${saves.length} Spielstände`;
    }
  }
}

function renderSavesList() {
  if (!elMenuSavesList) return;
  const saves = readSavesIndex();
  elMenuSavesList.innerHTML = '';

  if (elMenuSavesSub) {
    if (saves.length === 0) {
      elMenuSavesSub.textContent = 'Noch keine Spielstände gespeichert';
    } else if (saves.length === 1) {
      elMenuSavesSub.textContent = '1 Spielstand – tippe zum Weiterspielen';
    } else {
      elMenuSavesSub.textContent = `${saves.length} Spielstände (neuester oben) – tippe zum Laden`;
    }
  }

  if (saves.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'save-empty-box';
    empty.innerHTML = `<div>Hier ist es noch ganz leer – starte deine erste Schreinerei!</div>`;
    const startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.className = 'modal-btn btn-amber';
    startBtn.textContent = '🪵 Neues Spiel starten';
    startBtn.onclick = () => {
      Sound.tap();
      setMenuView('new');
    };
    empty.appendChild(startBtn);
    elMenuSavesList.appendChild(empty);
    return;
  }

  for (const save of saves) {
    const wsInfo = getWorkshopInfo(save.workshopLevel);
    const thumbSrc = ASSET_FILES[wsInfo.bgKey] || ASSET_FILES.bg_werkstatt;

    const card = document.createElement('div');
    card.className = 'save-card';

    const mainRow = document.createElement('div');
    mainRow.className = 'save-card-main-row';

    const loadArea = document.createElement('button');
    loadArea.type = 'button';
    loadArea.className = 'save-card-load-area';
    loadArea.setAttribute('aria-label', `Spielstand ${save.name} laden`);
    loadArea.innerHTML = `
      <div class="save-thumb-wrap">
        <img src="${thumbSrc}" class="save-thumb-img" alt="">
        <span class="save-ws-badge">Werkstatt St.${wsInfo.level}</span>
      </div>
      <div class="save-info">
        <div class="save-name-line">
          <span class="save-name">${escapeHtml(save.name)}</span>
        </div>
        <div class="save-stats-row">
          <span class="save-chip level">⭐ Stufe ${save.level}</span>
          <span class="save-chip money">💰 ${save.money} CHF</span>
          <span class="save-chip">🏠 ${escapeHtml(wsInfo.name)}</span>
        </div>
        <div class="save-last-played">Zuletzt gespielt am ${escapeHtml(formatLastPlayed(save.lastPlayed))}</div>
      </div>
    `;
    loadArea.onclick = () => {
      Sound.unlock();
      Sound.tap();
      loadSaveSlot(save.id);
    };

    const tools = document.createElement('div');
    tools.className = 'save-card-tools';

    const renameBtn = document.createElement('button');
    renameBtn.type = 'button';
    renameBtn.className = 'save-tool-btn';
    renameBtn.title = 'Schreinerei umbenennen';
    renameBtn.setAttribute('aria-label', `${save.name} umbenennen`);
    renameBtn.textContent = '✏️';
    renameBtn.onclick = (e) => {
      e.stopPropagation();
      Sound.tap();
      menuDeletingId = null;
      menuRenamingId = (menuRenamingId === save.id) ? null : save.id;
      renderSavesList();
    };

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'save-tool-btn danger';
    delBtn.title = 'Spielstand löschen';
    delBtn.setAttribute('aria-label', `${save.name} löschen`);
    delBtn.textContent = '🗑️';
    delBtn.onclick = (e) => {
      e.stopPropagation();
      Sound.tap();
      menuRenamingId = null;
      menuDeletingId = (menuDeletingId === save.id) ? null : save.id;
      renderSavesList();
    };

    tools.appendChild(renameBtn);
    tools.appendChild(delBtn);

    mainRow.appendChild(loadArea);
    mainRow.appendChild(tools);
    card.appendChild(mainRow);

    // Inline Umbenennen
    if (menuRenamingId === save.id) {
      const box = document.createElement('div');
      box.className = 'save-inline-box';

      const head = document.createElement('div');
      head.className = 'hire-name-head';
      const lbl = document.createElement('strong');
      lbl.textContent = 'Neuer Name deiner Schreinerei:';
      const cnt = document.createElement('span');
      cnt.className = 'hire-char-count';
      cnt.textContent = `${save.name.length} / ${SHOP_NAME_MAX_LEN}`;
      head.appendChild(lbl);
      head.appendChild(cnt);

      const row = document.createElement('div');
      row.className = 'team-rename-row';

      const inp = document.createElement('input');
      inp.type = 'text';
      inp.className = 'team-rename-input';
      inp.maxLength = SHOP_NAME_MAX_LEN;
      inp.value = save.name;
      inp.placeholder = DEFAULT_SHOP_NAME;

      const saveRenameBtn = document.createElement('button');
      saveRenameBtn.type = 'button';
      saveRenameBtn.className = 'team-rename-save-btn';
      saveRenameBtn.textContent = '✓ Speichern';

      const cancelRenameBtn = document.createElement('button');
      cancelRenameBtn.type = 'button';
      cancelRenameBtn.className = 'team-rename-cancel-btn';
      cancelRenameBtn.title = 'Abbrechen';
      cancelRenameBtn.textContent = '✕';

      const commitRename = () => {
        const trimmed = inp.value.replace(/\s+/g, ' ').trim().slice(0, SHOP_NAME_MAX_LEN);
        if (!trimmed) {
          Sound.error();
          return;
        }
        renameSaveSlot(save.id, trimmed);
        menuRenamingId = null;
        Sound.complete();
        showToast(`Umbenannt zu «${trimmed}»`, 'good');
        refreshMenuHomeState();
        renderSavesList();
      };

      inp.addEventListener('input', () => {
        if (inp.value.length > SHOP_NAME_MAX_LEN) inp.value = inp.value.slice(0, SHOP_NAME_MAX_LEN);
        cnt.textContent = `${inp.value.length} / ${SHOP_NAME_MAX_LEN}`;
        saveRenameBtn.disabled = inp.value.trim().length === 0;
      });
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          commitRename();
        } else if (e.key === 'Escape') {
          menuRenamingId = null;
          renderSavesList();
        }
      });

      saveRenameBtn.onclick = commitRename;
      cancelRenameBtn.onclick = () => {
        Sound.tap();
        menuRenamingId = null;
        renderSavesList();
      };

      row.appendChild(inp);
      row.appendChild(saveRenameBtn);
      row.appendChild(cancelRenameBtn);

      box.appendChild(head);
      box.appendChild(row);
      card.appendChild(box);

      setTimeout(() => {
        inp.focus();
        inp.select();
      }, 20);
    }

    // Sicherheitsfrage beim Löschen
    if (menuDeletingId === save.id) {
      const delBox = document.createElement('div');
      delBox.className = 'save-inline-box delete-confirm';
      delBox.innerHTML = `<div class="save-confirm-text">Möchtest du «${escapeHtml(save.name)}» wirklich dauerhaft löschen?</div>`;

      const actRow = document.createElement('div');
      actRow.className = 'save-confirm-actions';

      const cancelDelBtn = document.createElement('button');
      cancelDelBtn.type = 'button';
      cancelDelBtn.className = 'modal-btn btn-blue';
      cancelDelBtn.textContent = 'Abbrechen';
      cancelDelBtn.onclick = () => {
        Sound.tap();
        menuDeletingId = null;
        renderSavesList();
      };

      const confirmDelBtn = document.createElement('button');
      confirmDelBtn.type = 'button';
      confirmDelBtn.className = 'modal-btn btn-red';
      confirmDelBtn.textContent = '🗑️ Ja, löschen';
      confirmDelBtn.onclick = () => {
        deleteSaveSlot(save.id);
        menuDeletingId = null;
        Sound.wood();
        showToast(`«${save.name}» wurde gelöscht.`, 'warn');
        refreshMenuHomeState();
        renderSavesList();
      };

      actRow.appendChild(cancelDelBtn);
      actRow.appendChild(confirmDelBtn);
      delBox.appendChild(actRow);
      card.appendChild(delBox);
    }

    elMenuSavesList.appendChild(card);
  }
}

function setMenuView(view) {
  menuView = view;
  menuRenamingId = null;
  menuDeletingId = null;
  if (elMenuViewHome) elMenuViewHome.classList.toggle('hidden', view !== 'home');
  if (elMenuViewNew) elMenuViewNew.classList.toggle('hidden', view !== 'new');
  if (elMenuViewSaves) elMenuViewSaves.classList.toggle('hidden', view !== 'saves');

  if (view === 'home') {
    refreshMenuHomeState();
  } else if (view === 'new') {
    if (elMenuNewInput) {
      elMenuNewInput.value = DEFAULT_SHOP_NAME;
      shopSuggestionIndex = 1;
      updateNewGameNameUI();
      setTimeout(() => {
        elMenuNewInput.focus();
        elMenuNewInput.select();
      }, 30);
    }
    if (elMenuNewError) elMenuNewError.classList.add('hidden');
  } else if (view === 'saves') {
    renderSavesList();
  }
  syncAudioButtonsUI();
}

function showMainMenu(initialView = 'home') {
  appMode = 'menu';
  closeModal();
  cancelActiveGestures();
  Sound.stopAllSfx();
  if (elGameShell) elGameShell.classList.add('in-menu');
  if (elMainMenu) elMainMenu.classList.remove('hidden');
  setMenuView(initialView);
}

function enterGameSession() {
  closeModal();
  cancelActiveGestures();
  resetRuntimeEntities();
  appMode = 'playing';
  if (elMainMenu) elMainMenu.classList.add('hidden');
  if (elGameShell) elGameShell.classList.remove('in-menu');
  syncWorkersWithState();
  resizeCanvas();
  resetCameraView(false);
  updateHud();
  lastFrame = performance.now();
  autoSaveAccum = 0;
}

function returnToMainMenu() {
  if (appMode === 'playing' && activeSaveId) {
    saveState(true);
    showToast('Gespeichert ✓', 'good');
  }
  showMainMenu('home');
}

// ==========================================================================
// EINGABE (TOUCH-PAN, 2-FINGER PINCH-ZOOM, MAUS-ZIEHEN, MAUSRAD & TIPPEN)
// ==========================================================================
function findStationAt(wx, wy) {
  let best = null;
  let bestDist = Infinity;
  for (const id of getActiveStationIds()) {
    const st = getStation(id);
    if (!st) continue;
    const sz = getSpriteDrawSize(getStationSpriteKey(id));
    // Treffer-Mittelpunkt leicht nach oben in die Objektmitte verschieben
    const cy = st.y - sz.h * 0.36;
    const d = Math.hypot(wx - st.x, (wy - cy) * 1.05);
    if (d <= st.hitRadius && d < bestDist) {
      best = id;
      bestDist = d;
    }
  }
  if (best) return best;

  // Auch sichtbare Zweit-Maschinen (Stufe 2/3) sind antippbar
  for (const ex of getExtraMachineDrawList()) {
    const sz = getSpriteDrawSize(ex.spriteKey);
    const cy = ex.y - sz.h * ex.scale * 0.36;
    const d = Math.hypot(wx - ex.x, (wy - cy) * 1.05);
    if (d <= 68 && d < bestDist) {
      best = ex.stationId;
      bestDist = d;
    }
  }
  if (best) return best;

  // Geparkter Lieferwagen am Tor öffnet beim Antippen die Auftragstafel
  const vanSpot = getCurrentLayout().vanSpot;
  if (vanSpot) {
    const dv = Math.hypot(wx - vanSpot.x, (wy - (vanSpot.y - 45)) * 1.1);
    if (dv <= 76) return 'deliveryVan';
  }
  return null;
}

const activePointers = new Map(); // pointerId -> { x, y }
const gesture = {
  downPointerId: null,
  startX: 0,
  startY: 0,
  lastX: 0,
  lastY: 0,
  lastTime: 0,
  isDragging: false,
  wasMultiTouch: false,
  prevPinchDist: 0,
  prevPinchMidX: 0,
  prevPinchMidY: 0
};

function getTwoPointerMetrics() {
  const pts = Array.from(activePointers.values());
  const a = pts[0];
  const b = pts[1];
  return {
    dist: Math.hypot(b.x - a.x, b.y - a.y),
    midX: (a.x + b.x) * 0.5,
    midY: (a.y + b.y) * 0.5
  };
}

canvas.addEventListener('pointerdown', (e) => {
  if (appMode !== 'playing' || !assetsReady || openModal || e.target !== canvas) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  Sound.unlock();

  try {
    canvas.setPointerCapture(e.pointerId);
  } catch (_) {}

  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  camera.vx = 0;
  camera.vy = 0;
  camera.target = null;

  if (activePointers.size === 1) {
    gesture.downPointerId = e.pointerId;
    gesture.startX = e.clientX;
    gesture.startY = e.clientY;
    gesture.lastX = e.clientX;
    gesture.lastY = e.clientY;
    gesture.lastTime = performance.now();
    gesture.isDragging = false;
    gesture.wasMultiTouch = false;
  } else if (activePointers.size === 2) {
    gesture.wasMultiTouch = true;
    gesture.isDragging = true;
    hoveredStationId = null;
    const m = getTwoPointerMetrics();
    gesture.prevPinchDist = Math.max(10, m.dist);
    gesture.prevPinchMidX = m.midX;
    gesture.prevPinchMidY = m.midY;
  }
});

canvas.addEventListener('pointermove', (e) => {
  if (appMode !== 'playing' || !assetsReady || openModal) return;

  if (activePointers.has(e.pointerId)) {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    // 2 Finger = Pinch-Zoom um den Mittelpunkt der Finger (+ gemeinsames Verschieben)
    if (activePointers.size === 2) {
      const m = getTwoPointerMetrics();
      const curDist = Math.max(10, m.dist);
      const scaleRatio = curDist / Math.max(10, gesture.prevPinchDist);
      zoomCameraAt(
        gesture.prevPinchMidX,
        gesture.prevPinchMidY,
        camera.zoom * scaleRatio,
        m.midX,
        m.midY
      );
      gesture.prevPinchDist = curDist;
      gesture.prevPinchMidX = m.midX;
      gesture.prevPinchMidY = m.midY;
      camera.vx = 0;
      camera.vy = 0;
      return;
    }

    // 1 Finger / Maus ziehen = Kamera verschieben (Pan)
    if (activePointers.size === 1 && e.pointerId === gesture.downPointerId) {
      const moveDist = Math.hypot(e.clientX - gesture.startX, e.clientY - gesture.startY);
      if (!gesture.isDragging && moveDist >= TAP_MOVE_THRESHOLD) {
        gesture.isDragging = true;
        hoveredStationId = null;
        canvas.style.cursor = 'grabbing';
      }

      if (gesture.isDragging) {
        const now = performance.now();
        const dtMs = Math.max(4, now - gesture.lastTime);
        const dxWorld = -(e.clientX - gesture.lastX) / camera.zoom;
        const dyWorld = -(e.clientY - gesture.lastY) / camera.zoom;

        camera.x += dxWorld;
        camera.y += dyWorld;
        clampCamera();

        const instVx = (dxWorld / dtMs) * 1000;
        const instVy = (dyWorld / dtMs) * 1000;
        camera.vx = camera.vx * 0.45 + instVx * 0.55;
        camera.vy = camera.vy * 0.45 + instVy * 0.55;

        gesture.lastX = e.clientX;
        gesture.lastY = e.clientY;
        gesture.lastTime = now;
      }
      return;
    }
  }

  // Maus-Hover ohne gedrückte Taste
  if (e.pointerType !== 'touch' && activePointers.size === 0) {
    const pt = screenToWorld(e.clientX, e.clientY);
    hoveredStationId = findStationAt(pt.x, pt.y);
    canvas.style.cursor = hoveredStationId ? 'pointer' : 'grab';
  }
});

function handlePointerEnd(e, isCancel) {
  if (!activePointers.delete(e.pointerId)) return;

  if (activePointers.size === 1) {
    // Übergang von 2 Fingern zurück auf 1 Finger: weiter schieben ohne Sprung, kein Tap
    const [[remainId, remainPt]] = activePointers.entries();
    gesture.downPointerId = remainId;
    gesture.lastX = remainPt.x;
    gesture.lastY = remainPt.y;
    gesture.lastTime = performance.now();
    gesture.wasMultiTouch = true;
    gesture.isDragging = true;
    camera.vx = 0;
    camera.vy = 0;
    return;
  }

  if (activePointers.size === 0) {
    if (!isCancel && !gesture.isDragging && !gesture.wasMultiTouch) {
      // Echter Tap (< 10 px bewegt): Station antippen!
      const pt = screenToWorld(e.clientX, e.clientY);
      tapRipples.push({ x: pt.x, y: pt.y, radius: 12, life: 0.35, maxLife: 0.35 });
      const hit = findStationAt(pt.x, pt.y);
      if (hit) {
        Sound.tap();
        if (hit === 'deliveryVan') {
          openNamedModal('orders');
        } else {
          openStationModal(hit);
        }
      }
      camera.vx = 0;
      camera.vy = 0;
    } else if (!isCancel && gesture.isDragging && !gesture.wasMultiTouch) {
      // Nachgleiten (Trägheit), ausser Finger stand vor dem Loslassen still
      if (performance.now() - gesture.lastTime > 95) {
        camera.vx = 0;
        camera.vy = 0;
      } else {
        const speed = Math.hypot(camera.vx, camera.vy);
        const maxSpeed = 1400;
        if (speed > maxSpeed) {
          camera.vx = (camera.vx / speed) * maxSpeed;
          camera.vy = (camera.vy / speed) * maxSpeed;
        }
      }
    } else {
      camera.vx = 0;
      camera.vy = 0;
    }

    gesture.downPointerId = null;
    gesture.isDragging = false;
    gesture.wasMultiTouch = false;

    if (e.pointerType !== 'touch') {
      const pt = screenToWorld(e.clientX, e.clientY);
      hoveredStationId = findStationAt(pt.x, pt.y);
      canvas.style.cursor = hoveredStationId ? 'pointer' : 'grab';
    }
  }
}

canvas.addEventListener('pointerup', (e) => handlePointerEnd(e, false));
canvas.addEventListener('pointercancel', (e) => handlePointerEnd(e, true));

// PC: Mausrad-Zoom um den Mauszeiger
canvas.addEventListener('wheel', (e) => {
  if (appMode !== 'playing' || !assetsReady || openModal) return;
  e.preventDefault();
  camera.vx = 0;
  camera.vy = 0;
  camera.target = null;
  const delta = e.deltaMode === 1 ? e.deltaY * 18 : e.deltaY;
  const factor = Math.exp(-delta * 0.0014);
  zoomCameraAt(e.clientX, e.clientY, camera.zoom * factor);
}, { passive: false });

// UI-Buttons verbinden
document.getElementById('btn-buy-log').addEventListener('click', () => {
  Sound.unlock(); Sound.tap(); openStationModal('lumberyard');
});
if (elBtnBuyPanel) {
  elBtnBuyPanel.addEventListener('click', () => {
    Sound.unlock(); Sound.tap(); openStationModal('panelYard');
  });
}
document.getElementById('btn-orders').addEventListener('click', () => {
  Sound.unlock(); Sound.tap(); openNamedModal('orders');
});
document.getElementById('btn-shop').addEventListener('click', () => {
  Sound.unlock(); Sound.tap(); openNamedModal('shop');
});
document.getElementById('btn-furniture-stock').addEventListener('click', () => {
  Sound.unlock(); Sound.tap(); openNamedModal('furniture');
});
document.getElementById('btn-help').addEventListener('click', () => {
  Sound.unlock(); Sound.tap(); openNamedModal('help');
});
const elBtnGameMenu = document.getElementById('btn-game-menu');
if (elBtnGameMenu) {
  elBtnGameMenu.addEventListener('click', () => {
    Sound.unlock(); Sound.tap(); openNamedModal('gameMenu');
  });
}
const elShopNameSign = document.getElementById('shop-name-sign');
if (elShopNameSign) {
  elShopNameSign.addEventListener('click', () => {
    Sound.unlock(); Sound.tap(); openNamedModal('gameMenu');
  });
}
const elBtnMusic = document.getElementById('btn-music');
if (elBtnMusic) {
  elBtnMusic.addEventListener('click', () => toggleMusicSetting());
}
const elMenuBtnMusic = document.getElementById('menu-btn-music');
if (elMenuBtnMusic) {
  elMenuBtnMusic.addEventListener('click', () => toggleMusicSetting());
}
document.getElementById('btn-sound').addEventListener('click', () => toggleSoundSetting());
const elMenuBtnSound = document.getElementById('menu-btn-sound');
if (elMenuBtnSound) {
  elMenuBtnSound.addEventListener('click', () => toggleSoundSetting());
}

// Hauptmenü-Buttons verbinden
if (elMenuBtnContinue) {
  elMenuBtnContinue.addEventListener('click', () => {
    Sound.unlock();
    Sound.tap();
    setMenuView('saves');
  });
}
if (elMenuBtnNew) {
  elMenuBtnNew.addEventListener('click', () => {
    Sound.unlock();
    Sound.tap();
    setMenuView('new');
  });
}
if (elMenuNewBack) {
  elMenuNewBack.addEventListener('click', () => {
    Sound.tap();
    setMenuView('home');
  });
}
if (elMenuNewCancel) {
  elMenuNewCancel.addEventListener('click', () => {
    Sound.tap();
    setMenuView('home');
  });
}
if (elMenuNewDice) {
  elMenuNewDice.addEventListener('click', () => {
    Sound.tap();
    if (elMenuNewInput) {
      elMenuNewInput.value = pickNextShopNameSuggestion(elMenuNewInput.value);
      updateNewGameNameUI();
      elMenuNewInput.focus();
    }
  });
}
if (elMenuNewInput) {
  elMenuNewInput.addEventListener('input', updateNewGameNameUI);
  elMenuNewInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (elMenuNewStart && !elMenuNewStart.disabled) elMenuNewStart.click();
    }
  });
}
if (elMenuNewStart) {
  elMenuNewStart.addEventListener('click', () => {
    Sound.unlock();
    const rawName = elMenuNewInput ? elMenuNewInput.value : '';
    const trimmed = rawName.replace(/\s+/g, ' ').trim().slice(0, SHOP_NAME_MAX_LEN);
    if (!trimmed) {
      if (elMenuNewError) elMenuNewError.classList.remove('hidden');
      Sound.error();
      if (elMenuNewInput) elMenuNewInput.focus();
      return;
    }
    Sound.complete();
    createNewSaveSlot(trimmed);
  });
}
if (elMenuSavesBack) {
  elMenuSavesBack.addEventListener('click', () => {
    Sound.tap();
    setMenuView('home');
  });
}
if (elMenuSavesNew) {
  elMenuSavesNew.addEventListener('click', () => {
    Sound.tap();
    setMenuView('new');
  });
}

// Autoplay-Sperre von Browsern: Musik & Audio-Kontext nach der ersten Berührung starten
function handleUserAudioGesture(e) {
  const onMusicBtn = Boolean(e && e.target && e.target.closest && e.target.closest('[data-music-toggle]'));
  Sound.unlock(onMusicBtn);
  setTimeout(syncAudioButtonsUI, 80);
}
document.addEventListener('pointerdown', handleUserAudioGesture, { passive: true });
document.addEventListener('touchstart', handleUserAudioGesture, { passive: true });
document.addEventListener('click', handleUserAudioGesture, { passive: true });
document.addEventListener('keydown', handleUserAudioGesture, { passive: true });
document.addEventListener('visibilitychange', () => {
  Sound.handleVisibilityChange();
  if (document.hidden && appMode === 'playing' && activeSaveId) {
    saveState(true);
  }
});
window.addEventListener('beforeunload', () => {
  if (appMode === 'playing' && activeSaveId) saveState(true);
});
window.addEventListener('pagehide', () => {
  if (appMode === 'playing' && activeSaveId) saveState(true);
});

// Live-Leiste «Unterwegs» & «Auslieferung»
if (elBtnTransitIncoming) {
  elBtnTransitIncoming.addEventListener('click', () => {
    Sound.unlock(); Sound.tap(); openNamedModal('deliveries');
  });
}
if (elBtnTransitOutgoing) {
  elBtnTransitOutgoing.addEventListener('click', () => {
    Sound.unlock(); Sound.tap(); openNamedModal('orders');
  });
}

// Tipp auf Lager-Slots oben öffnet die passende Station oder den Material-Shop
document.querySelectorAll('.inv-slot[data-item]').forEach(slot => {
  const item = slot.dataset.item;
  if (item === 'furniture') return;
  slot.addEventListener('click', () => {
    Sound.unlock();
    Sound.tap();
    if (SUPPLIES[item]) {
      openNamedModal('shop', { scrollToId: 'shop-section-material' });
      return;
    }
    if (item === 'cncParts') {
      openStationModal('workbench', 'panels');
      return;
    }
    const map = {
      logs: 'lumberyard',
      rough: 'saw',
      dried: 'drying',
      planed: 'planer',
      panels: 'panelYard',
      panelCuts: 'panelSaw'
    };
    if (map[item]) openStationModal(map[item]);
  });
});

// Tablet-Touch-Schutz für Modale: keine globalen preventDefault(), keine Canvas-Kollisionen,
// und laufende Finger-Taps werden nicht durch Hintergrund-Re-Renders abgebrochen.
let backdropDownOnSelf = false;
elBackdrop.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  modalPointerDown = true;
  backdropDownOnSelf = (e.target === elBackdrop);
});
function releaseModalPointer() {
  if (!modalPointerDown) return;
  setTimeout(() => {
    modalPointerDown = false;
    if (pendingModalRefresh && openModal) {
      pendingModalRefresh = false;
      safeRefreshOpenModal();
    }
  }, 60);
}
elBackdrop.addEventListener('pointerup', (e) => {
  e.stopPropagation();
  releaseModalPointer();
});
elBackdrop.addEventListener('pointercancel', (e) => {
  e.stopPropagation();
  backdropDownOnSelf = false;
  releaseModalPointer();
});

document.getElementById('modal-close').addEventListener('click', () => {
  Sound.tap();
  closeModal();
});
elBackdrop.addEventListener('click', (e) => {
  if (e.target === elBackdrop && backdropDownOnSelf) {
    Sound.tap();
    closeModal();
  }
  backdropDownOnSelf = false;
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (openModal) {
      closeModal();
    } else if (appMode === 'menu' && menuView !== 'home' && !menuRenamingId && !menuDeletingId) {
      setMenuView('home');
    }
  }
});
window.addEventListener('resize', resizeCanvas);

// ==========================================================================
// HAUPTSCHLEIFE
// ==========================================================================
let lastFrame = performance.now();
let elapsedTime = 0;
let liveUiAccum = 0;
let autoSaveAccum = 0;

function tick(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  elapsedTime += dt;

  Sound.update(dt);

  if (appMode === 'playing') {
    updateCamera(dt);
    updateWorkshopTransition(dt);
    updateIncomingDeliveries(dt);
    updateOutgoingDeliveries(dt);
    updateWorkers(dt);
    updateStations(dt);
    updateTrucks(dt);
    updateParticles(dt);
    render(elapsedTime);

    liveUiAccum += dt;
    if (liveUiAccum >= 0.25) {
      liveUiAccum = 0;
      if ((state.incomingDeliveries && state.incomingDeliveries.length > 0) ||
          (state.outgoingDeliveries && state.outgoingDeliveries.length > 0)) {
        updateLiveTransitDom();
      }
    }

    autoSaveAccum += dt;
    const hasActiveTimers =
      Object.values(state.stationJobs).some(Boolean) ||
      (state.incomingDeliveries && state.incomingDeliveries.length > 0) ||
      (state.outgoingDeliveries && state.outgoingDeliveries.length > 0);
    if (autoSaveAccum >= 5.0) {
      autoSaveAccum = 0;
      saveState(true);
    } else if (hasActiveTimers) {
      saveState(false);
    }
  }

  requestAnimationFrame(tick);
}

// Start: Erst alle Bilder vorladen, dann Hauptmenü anzeigen und Schleife starten
syncAudioButtonsUI();
resizeCanvas();
preloadAssets(() => {
  showMainMenu('home');
  lastFrame = performance.now();
  requestAnimationFrame(tick);
});
