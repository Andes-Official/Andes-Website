// Pune serviceability, locality extraction (mirrors andes_now_user area_extraction_service.dart),
// address quality validation (mirrors address_validator.dart), and 48h pickup/drop slot helpers.

export const PUNE_PINCODE_REGEX = /^411\d{3}$/;

// Approximate Pune & PCMC bounding box
export const PUNE_BOUNDS = {
  minLat: 18.38,
  maxLat: 18.72,
  minLng: 73.68,
  maxLng: 74.05,
};

export const DEFAULT_PUNE_COORDS = {
  latitude: 18.5204,
  longitude: 73.8567,
};

// All 19 dark-store active Pune operational areas + coordinates & pincodes
export const PUNE_AREA_COORDS = {
  Kothrud: { latitude: 18.5074, longitude: 73.8077, pincode: '411038' },
  'Karve Nagar': { latitude: 18.4896, longitude: 73.8165, pincode: '411052' },
  Warje: { latitude: 18.4865, longitude: 73.7968, pincode: '411058' },
  'Burhani Colony': { latitude: 18.4912, longitude: 73.8224, pincode: '411052' },
  'Sinhagad Road': { latitude: 18.4745, longitude: 73.8256, pincode: '411051' },
  Bavdhan: { latitude: 18.5135, longitude: 73.7795, pincode: '411021' },
  'Chandani Chowk': { latitude: 18.5082, longitude: 73.7798, pincode: '411021' },
  'NDA Road': { latitude: 18.4955, longitude: 73.7845, pincode: '411023' },
  Shivane: { latitude: 18.4665, longitude: 73.7842, pincode: '411023' },
  Nanded: { latitude: 18.4585, longitude: 73.7915, pincode: '411041' },
  Erandwane: { latitude: 18.5089, longitude: 73.8313, pincode: '411004' },
  Deccan: { latitude: 18.5158, longitude: 73.8414, pincode: '411004' },
  Shivajinagar: { latitude: 18.5308, longitude: 73.8475, pincode: '411005' },
  'Model Colony': { latitude: 18.5293, longitude: 73.8364, pincode: '411016' },
  'Gokhale Nagar': { latitude: 18.5284, longitude: 73.8295, pincode: '411016' },
  'SB Road': { latitude: 18.5314, longitude: 73.8286, pincode: '411016' },
  'FC Road': { latitude: 18.5229, longitude: 73.8412, pincode: '411004' },
  'JM Road': { latitude: 18.5214, longitude: 73.8458, pincode: '411004' },
  'Sadashiv Peth': { latitude: 18.5094, longitude: 73.8475, pincode: '411030' },
};

export const SERVICEABLE_PINCODES = new Set([
  ...Object.values(PUNE_AREA_COORDS).map((info) => info.pincode),
  '411068', // Nanded City
  '411051', // Sinhagad Road
]);

export const PINCODE_TO_AREA = {
  '411038': 'Kothrud',
  '411052': 'Karve Nagar',
  '411058': 'Warje',
  '411021': 'Bavdhan',
  '411004': 'Deccan',
  '411005': 'Shivajinagar',
  '411016': 'SB Road',
  '411041': 'Nanded',
  '411068': 'Nanded',
  '411051': 'Sinhagad Road',
  '411023': 'Shivane',
  '411030': 'Sadashiv Peth',
};

const AREA_ALIASES = {
  Kothrud: ['kothrud', 'dahanukar', 'mayur colony', 'paud road', 'vanaz', 'karve road', 'mit college', 'bhusari', 'hingne budruk'],
  'Karve Nagar': ['karve nagar', 'karvenagar', 'cummins college'],
  Warje: ['warje', 'warje malwadi', 'atul nagar'],
  'Burhani Colony': ['burhani colony', 'burhani'],
  'Sinhagad Road': ['sinhagad road', 'sinhgad road', 'hingne khurd', 'manik baug', 'sun city', 'anand nagar', 'dhayari'],
  Bavdhan: ['bavdhan'],
  'Chandani Chowk': ['chandani chowk', 'chandni chowk'],
  'NDA Road': ['nda road', 'uttam nagar'],
  Shivane: ['shivane', 'shivne'],
  Nanded: ['nanded', 'nanded city', 'nanded phata', 'kirkatwadi', 'mangal bhairav', 'sargam', 'destination centre', 'lalit nanded', 'pancham nanded', 'asavari nanded', 'bageshree nanded'],
  Erandwane: ['erandwane', 'erandwana', 'law college', 'nal stop', 'prabhat road'],
  Deccan: ['deccan', 'deccan gymkhana', 'garware', 'goodluck'],
  Shivajinagar: ['shivajinagar', 'shivaji nagar', 'bmcc'],
  'Model Colony': ['model colony'],
  'Gokhale Nagar': ['gokhale nagar', 'gokhalenagar'],
  'SB Road': ['sb road', 'senapati bapat', 'jw marriott', 'pavillion'],
  'FC Road': ['fc road', 'fergusson college', 'fergusson'],
  'JM Road': ['jm road', 'jangli maharaj'],
  'Sadashiv Peth': ['sadashiv peth', 'tilak road', 'perugate'],
};

const UNICODE_AREA_ALIASES = {
  'कोथरूड': 'Kothrud',
  'कर्वेनगर': 'Karve Nagar',
  'कर्वे नगर': 'Karve Nagar',
  'शिवाजीनगर': 'Shivajinagar',
  'शिवाजी नगर': 'Shivajinagar',
  'डेक्कन': 'Deccan',
  'वारजे': 'Warje',
  'एरंडवणे': 'Erandwane',
  'बावधन': 'Bavdhan',
  'सदाशिव पेठ': 'Sadashiv Peth',
  'सिंहगड रोड': 'Sinhagad Road',
  'नांदेड सिटी': 'Nanded',
  'नांदेड': 'Nanded',
  'शिवणे': 'Shivane',
  'धायरी': 'Sinhagad Road',
};

const ARTERIAL_ROAD_AREAS = new Set(['Sinhagad Road', 'SB Road', 'FC Road', 'JM Road', 'NDA Road']);

function haversineKmInternal(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Returns active Pune areas filtered by live `dark_store_config/layout.deliveryAreas`
 * and excluding any areas currently flagged in `store_settings/config.high_demand_areas`.
 */
export function getActivePuneAreas(appConfig = null) {
  const baseNames =
    Array.isArray(appConfig?.activeDeliveryAreas) && appConfig.activeDeliveryAreas.length > 0
      ? appConfig.activeDeliveryAreas
      : Object.keys(PUNE_AREA_COORDS);
  const hdLocs = new Set(
    (appConfig?.highDemandAreas?.localities || []).map((l) => String(l).toLowerCase().replace(/\s+/g, ''))
  );
  const hdPins = new Set(appConfig?.highDemandAreas?.pincodes || []);

  return baseNames.filter((name) => {
    const key = String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (hdLocs.has(key)) return false;
    const preset = PUNE_AREA_COORDS[name];
    if (preset?.pincode && hdPins.has(preset.pincode)) return false;
    return true;
  });
}

export function isValidPunePincode(pincode, appConfig = null) {
  const clean = String(pincode || '').trim();
  if (!PUNE_PINCODE_REGEX.test(clean)) return false;
  if (appConfig?.highDemandAreas?.pincodes?.includes(clean)) return false;
  return true;
}

export function isServiceablePunePincode(pincode, appConfig = null) {
  const clean = String(pincode || '').trim();
  if (!PUNE_PINCODE_REGEX.test(clean)) return false;
  if (appConfig?.highDemandAreas?.pincodes?.includes(clean)) return false;
  return SERVICEABLE_PINCODES.has(clean);
}

export function isValidCoordNumber(v) {
  if (v === null || v === undefined || v === '') return false;
  const n = Number(v);
  return Number.isFinite(n) && n !== 0;
}

export function isFallbackCentroidCoords(lat, lng) {
  if (!isValidCoordNumber(lat) || !isValidCoordNumber(lng)) return false;
  const nLat = Number(lat);
  const nLng = Number(lng);
  const eps = 0.00001;
  if (
    Math.abs(nLat - DEFAULT_PUNE_COORDS.latitude) <= eps &&
    Math.abs(nLng - DEFAULT_PUNE_COORDS.longitude) <= eps
  ) {
    return true;
  }
  return Object.values(PUNE_AREA_COORDS).some(
    (info) =>
      Math.abs(nLat - info.latitude) <= eps &&
      Math.abs(nLng - info.longitude) <= eps
  );
}

/**
 * Mirrors `andes_now_user/lib/utils/address_validator.dart` (Round 8 R11):
 * rejects gibberish ("asdf", "aaaa", "test", keyboard mashing) while allowing
 * genuine short apartment/building tokens like "B-12" or "Flat 4".
 */
const JUNK_WORDS = new Set([
  'test', 'testing', 'asdf', 'asdfg', 'asdfgh', 'qwerty', 'qwert', 'zxcv', 'zxcvb',
  'abcd', 'abcde', 'abcdef', 'aaaa', 'bbbb', 'xxxx', 'yyyy', 'zzzz', 'none', 'null',
  'na', 'n/a', 'sample', 'dummy', 'fake', 'demo', 'hello', 'hi', 'xyz', 'abc',
]);

export function validateMeaningfulAddress(rawAddress) {
  const trimmed = String(rawAddress || '').trim();
  if (trimmed.length < 6) {
    return 'Please enter your complete house/flat number, building, and street.';
  }
  const lettersOnly = trimmed.toLowerCase().replace(/[^a-z]/g, '');
  if (lettersOnly.length < 3) {
    return 'Please include your building, society, or street name.';
  }
  if (/(.)\1{4,}/.test(lettersOnly)) {
    return 'Please enter a valid pickup address.';
  }
  const tokens = trimmed
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  if (tokens.length > 0 && tokens.every((t) => JUNK_WORDS.has(t))) {
    return 'Please enter a real pickup address so our rider can find you.';
  }
  if (tokens.length === 1 && JUNK_WORDS.has(tokens[0])) {
    return 'Please enter a real pickup address so our rider can find you.';
  }
  return null;
}

export function isCoordsInPune(lat, lng) {
  const latitude = Number(lat);
  const longitude = Number(lng);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return false;
  return (
    latitude >= PUNE_BOUNDS.minLat &&
    latitude <= PUNE_BOUNDS.maxLat &&
    longitude >= PUNE_BOUNDS.minLng &&
    longitude <= PUNE_BOUNDS.maxLng
  );
}

export function extractAreaFromText(text) {
  const raw = String(text || '').trim();
  if (!raw) return null;
  for (const [uKey, canonical] of Object.entries(UNICODE_AREA_ALIASES)) {
    if (raw.includes(uKey)) return canonical;
  }
  const lower = raw.toLowerCase();
  const matched = [];
  for (const [canonical, aliases] of Object.entries(AREA_ALIASES)) {
    if (aliases.some((alias) => lower.includes(alias))) {
      matched.push(canonical);
    }
  }
  if (matched.length === 0) return null;
  // Prefer specific neighborhoods (e.g. Nanded) over arterial roads (e.g. Sinhagad Road)
  const specific = matched.find((m) => !ARTERIAL_ROAD_AREAS.has(m));
  return specific || matched[0];
}

/**
 * GPS-first canonical area resolver across the 19 Pune operational areas.
 * Valid Pune GPS coordinates ALWAYS win (border tie-breaker only when the
 * text neighborhood is within 2.2 km of the pin and within 1.0 km of nearest).
 */
export function resolveAreaFromCoordsAndText({ lat, lng, text = '', pincode = '', activeAreas = null } = {}) {
  const candidates =
    Array.isArray(activeAreas) && activeAreas.length > 0
      ? activeAreas.filter((n) => Boolean(PUNE_AREA_COORDS[n]))
      : Object.keys(PUNE_AREA_COORDS);
  const textMatch = extractAreaFromText(text);
  const nLat = Number(lat);
  const nLng = Number(lng);
  if (Number.isFinite(nLat) && Number.isFinite(nLng) && nLat !== 0 && nLng !== 0 && isCoordsInPune(nLat, nLng)) {
    let nearest = null;
    for (const name of candidates) {
      const info = PUNE_AREA_COORDS[name];
      if (!info) continue;
      const dist = haversineKmInternal(nLat, nLng, info.latitude, info.longitude);
      if (!nearest || dist < nearest.dist) nearest = { name, dist, pincode: info.pincode };
    }
    if (nearest) {
      if (textMatch && textMatch !== nearest.name && candidates.includes(textMatch)) {
        const textInfo = PUNE_AREA_COORDS[textMatch];
        if (textInfo) {
          const textDist = haversineKmInternal(nLat, nLng, textInfo.latitude, textInfo.longitude);
          if (textDist <= 2.2 && textDist - nearest.dist <= 1.0) {
            return textMatch;
          }
        }
      }
      return nearest.name;
    }
  }
  if (textMatch && candidates.includes(textMatch)) return textMatch;
  const cleanPin = String(pincode || '').replace(/\D/g, '').slice(0, 6);
  if (cleanPin && PINCODE_TO_AREA[cleanPin] && candidates.includes(PINCODE_TO_AREA[cleanPin])) {
    return PINCODE_TO_AREA[cleanPin];
  }
  return textMatch || PINCODE_TO_AREA[cleanPin] || null;
}

const CONFIRMED_PIN_SOURCES = new Set([
  'web_map_pin',
  'web_gps',
  'web_search',
  'gps_auto',
  'map_pin',
  'map_tap',
  'search_result',
]);

/**
 * Returns true ONLY when the address has real confirmed Pune GPS coordinates
 * from map pin / GPS detection / place search (not missing, zero, outside Pune,
 * legacy website save, or area centroid fallback).
 */
export function hasConfirmedGpsPin(addr) {
  const loc = addr?.location || {};
  const rawLat = loc.latitude ?? loc._lat ?? loc.lat;
  const rawLng = loc.longitude ?? loc._long ?? loc.lng;
  if (!isValidCoordNumber(rawLat) || !isValidCoordNumber(rawLng)) return false;
  const lat = Number(rawLat);
  const lng = Number(rawLng);
  if (!isCoordsInPune(lat, lng)) return false;
  if (loc.hasStoredCoords === false) return false;
  const src = String(loc.selectionSource || '').toLowerCase().trim();
  if (CONFIRMED_PIN_SOURCES.has(src)) return true;
  if (loc.isManual === true) return false;
  if (src === 'website') return false;
  if (isFallbackCentroidCoords(lat, lng)) return false;
  return loc.isManual === false;
}

export function getCoordsForArea(area) {
  if (area && PUNE_AREA_COORDS[area]) {
    return PUNE_AREA_COORDS[area];
  }
  return DEFAULT_PUNE_COORDS;
}

export function formatIsoDate(date) {
  const d = date instanceof Date ? date : new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function formatSlotDateLabel(date, offsetDays = 0) {
  const d = new Date(date);
  const dayPart = `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
  if (offsetDays === 0) return `Today, ${dayPart}`;
  if (offsetDays === 1) return `Tomorrow, ${dayPart}`;
  return `${DAYS_SHORT[d.getDay()]}, ${dayPart}`;
}

export const PICKUP_TIME_WINDOWS = [
  { id: 'evening', label: '18:00 - 22:00', startHour: 18, endHour: 22 },
];

export function formatSlot24h(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  return s.replace(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/gi, (_, hStr, mStr, ap) => {
    let h = Number(hStr);
    const m = mStr ? String(mStr).padStart(2, '0') : '00';
    const upper = String(ap).toUpperCase();
    if (upper === 'PM' && h < 12) h += 12;
    if (upper === 'AM' && h === 12) h = 0;
    return `${String(h).padStart(2, '0')}:${m}`;
  });
}

function parseSlotEndHour(label, fallback = 22) {
  const m12 = String(label || '').match(/-\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i);
  if (m12) {
    let hr = Number(m12[1]);
    const ampm = m12[3].toUpperCase();
    if (ampm === 'PM' && hr < 12) hr += 12;
    if (ampm === 'AM' && hr === 12) hr = 0;
    return hr;
  }
  const m24 = String(label || '').match(/[-–]\s*(\d{1,2})(?::(\d{2}))?/);
  if (m24) {
    const hr = Number(m24[1]);
    if (Number.isFinite(hr) && hr >= 0 && hr <= 24) return hr;
  }
  return fallback;
}

function normalizeConfigSlots(configTimeSlots) {
  if (!Array.isArray(configTimeSlots) || configTimeSlots.length === 0) {
    return PICKUP_TIME_WINDOWS;
  }
  const parsed = configTimeSlots
    .filter((s) => (typeof s === 'string' ? s.trim().length > 0 : s && s.active !== false && (s.label || s.slot)))
    .map((s, idx) => {
      if (typeof s === 'string') {
        const raw = s.trim();
        return {
          id: `slot_${idx}`,
          label: formatSlot24h(raw),
          endHour: parseSlotEndHour(raw, 22),
        };
      }
      const raw = String(s.label || s.slot).trim();
      return {
        id: s.id || `slot_${idx}`,
        label: formatSlot24h(raw),
        startHour: Number.isFinite(Number(s.startHour)) ? Number(s.startHour) : undefined,
        endHour: Number.isFinite(Number(s.endHour))
          ? Number(s.endHour)
          : parseSlotEndHour(raw, 22),
      };
    });
  return parsed.length > 0 ? parsed : PICKUP_TIME_WINDOWS;
}

export function buildPickupDateOptions(isInstant = false, configTimeSlots = null) {
  const now = new Date();
  const baseWindows = normalizeConfigSlots(configTimeSlots);
  const daysCount = isInstant ? 2 : 4;
  return Array.from({ length: daysCount }, (_, offset) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const iso = formatIsoDate(d);
    const windows = baseWindows.map((w) => {
      const passed = offset === 0 && now.getHours() >= (w.endHour || 22) - 1;
      return { ...w, passed };
    });
    const hasOpenSlot = windows.some((w) => !w.passed);
    return {
      offset,
      iso,
      date: d,
      label: formatSlotDateLabel(d, offset),
      windows,
      hasOpenSlot,
    };
  }).filter((d) => d.hasOpenSlot);
}

/**
 * Computes delivery date/label (mirrors `delivery_timeline.dart` Round 9 N2):
 * - Regular (Wash, Iron, Dry Clean, Shoes): 48 hours (+2 days, 6:00 PM - 10:00 PM)
 * - Instant: Express 4h same-day delivery
 */
export function buildDropSlotInfo(pickupDateIso, pickupWindowLabel, isInstant = false) {
  const [y, m, day] = pickupDateIso.split('-').map(Number);
  const pickupDate = new Date(y, (m || 1) - 1, day || 1);
  if (isInstant) {
    return {
      dropDate: pickupDateIso,
      dropTime: `${formatSlotDateLabel(pickupDate, pickupDateIso === formatIsoDate(new Date()) ? 0 : 1)} · Express 4h Delivery`,
    };
  }
  const dropDate = new Date(pickupDate.getFullYear(), pickupDate.getMonth(), pickupDate.getDate() + 2);
  const today = new Date();
  const diffDays = Math.round(
    (dropDate.setHours(0, 0, 0, 0) - new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) /
      86400000
  );
  return {
    dropDate: formatIsoDate(dropDate),
    dropTime: `${formatSlotDateLabel(dropDate, diffDays)} · 18:00 - 22:00`,
  };
}
