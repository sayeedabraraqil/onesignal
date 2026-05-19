import type { Service, ServiceCategory } from "./types";

const ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];

const CACHE_TTL_MS = 10 * 60 * 1000;

const CATEGORY_QUERY: Partial<Record<ServiceCategory, string>> = {
  hospital: '["amenity"~"^(hospital|clinic)$"]',
  police: '["amenity"="police"]',
  fire: '["amenity"="fire_station"]',
  pharmacy: '["amenity"="pharmacy"]',
};

export const LIVE_CATEGORIES = Object.keys(CATEGORY_QUERY) as ServiceCategory[];

export interface FetchOpts {
  lat: number;
  lng: number;
  radiusKm: number;
  category: ServiceCategory;
  signal?: AbortSignal;
}

function cacheKey(o: Omit<FetchOpts, "signal">) {
  return `osm:${o.category}:${o.lat.toFixed(3)}:${o.lng.toFixed(3)}:${o.radiusKm}`;
}

function readCache(key: string): Service[] | null {
  if (typeof sessionStorage === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const { ts, data } = JSON.parse(raw);
    if (Date.now() - ts > CACHE_TTL_MS) return null;
    return data;
  } catch {
    return null;
  }
}

function writeCache(key: string, data: Service[]) {
  if (typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.setItem(key, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    /* ignore quota */
  }
}

interface OSMElement {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

function elementToService(
  el: OSMElement,
  category: ServiceCategory,
): Service | null {
  const lat = el.lat ?? el.center?.lat;
  const lng = el.lon ?? el.center?.lon;
  if (lat == null || lng == null) return null;
  const tags = el.tags ?? {};
  const name = tags.name || tags["name:en"] || categoryFallbackName(category);
  const nameBn = tags["name:bn"] || tags["name:bn-Latn"] || undefined;
  const phone = (tags.phone || tags["contact:phone"] || "").trim();
  const addressParts = [
    tags["addr:housenumber"],
    tags["addr:street"],
    tags["addr:suburb"],
    tags["addr:city"],
  ].filter(Boolean);
  const address = addressParts.join(", ") || tags["addr:full"] || "—";
  const city = tags["addr:city"] || tags["addr:district"] || "Bangladesh";
  // Only mark 24/7 when OSM explicitly says so. Otherwise leave a generic
  // daytime range so the UI can show "Hours unknown" without lying about
  // every clinic being open.
  const hours: Service["hours"] = tags["opening_hours"]?.includes("24/7")
    ? "24/7"
    : { open: "09:00", close: "18:00" };
  return {
    id: `osm-${el.type}-${el.id}`,
    name,
    nameBn,
    category,
    // Phone is empty when OSM has no number — the UI must hide the "Call"
    // button rather than blindly dialing 999 for every nameless clinic.
    phone,
    address,
    city,
    lat,
    lng,
    hours,
    priority: "normal",
  };
}

function categoryFallbackName(c: ServiceCategory) {
  switch (c) {
    case "hospital": return "Hospital";
    case "police": return "Police Station";
    case "fire": return "Fire Station";
    case "pharmacy": return "Pharmacy";
    default: return "Service";
  }
}

export async function fetchNearbyOSM(opts: FetchOpts): Promise<Service[]> {
  const { lat, lng, radiusKm, category, signal } = opts;
  const filter = CATEGORY_QUERY[category];
  if (!filter) return [];

  const key = cacheKey({ lat, lng, radiusKm, category });
  const cached = readCache(key);
  if (cached) return cached;

  const radiusM = Math.round(radiusKm * 1000);
  const query = `[out:json][timeout:8];
(
  node${filter}(around:${radiusM},${lat},${lng});
  way${filter}(around:${radiusM},${lat},${lng});
);
out center 80;`;

  let lastErr: unknown;
  for (const url of ENDPOINTS) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9000);
    const composed = anySignal(signal, controller.signal);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "data=" + encodeURIComponent(query),
        signal: composed,
      });
      clearTimeout(timeoutId);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as { elements: OSMElement[] };
      const services = (json.elements || [])
        .map((el) => elementToService(el, category))
        .filter((s): s is Service => Boolean(s));
      // Don't cache empty results — empty hits would otherwise lock the user
      // into "no results" for 10 minutes even after they move across town.
      if (services.length > 0) writeCache(key, services);
      return services;
    } catch (e) {
      clearTimeout(timeoutId);
      lastErr = e;
    }
  }
  throw lastErr ?? new Error("Overpass unreachable");
}

function anySignal(...signals: (AbortSignal | undefined)[]): AbortSignal {
  const ctrl = new AbortController();
  for (const s of signals) {
    if (!s) continue;
    if (s.aborted) {
      ctrl.abort();
      break;
    }
    s.addEventListener("abort", () => ctrl.abort(), { once: true });
  }
  return ctrl.signal;
}
