import { jsxs, jsx } from "react/jsx-runtime";
import { useState, useRef, useMemo, useEffect } from "react";
import { Loader2, MapPin, Wifi, Database, Phone, ExternalLink, Navigation } from "lucide-react";
import { g as getIcon } from "./icon-map-BjhPACAP.js";
import { motion } from "framer-motion";
import { L as LeafletMap, g as googleMapsDirUrl } from "./leaflet-map-C2FjkOd9.js";
import { u as useLang, S as SERVICES, h as distanceKm, t, a as CATEGORY_MAP, e as catShort, g as cn, b as CITIES, f as cityLabel, k as telHref } from "./router-DQnymRK8.js";
import { Link } from "@tanstack/react-router";
import "@tanstack/react-query";
import "clsx";
import "tailwind-merge";
import "@tanstack/zod-adapter";
import "zod";
const ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter"
];
const CACHE_TTL_MS = 10 * 60 * 1e3;
const CATEGORY_QUERY = {
  hospital: '["amenity"~"^(hospital|clinic)$"]',
  police: '["amenity"="police"]',
  fire: '["amenity"="fire_station"]',
  pharmacy: '["amenity"="pharmacy"]'
};
const LIVE_CATEGORIES = Object.keys(CATEGORY_QUERY);
function cacheKey(o) {
  return `osm:${o.category}:${o.lat.toFixed(3)}:${o.lng.toFixed(3)}:${o.radiusKm}`;
}
function readCache(key) {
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
function writeCache(key, data) {
  if (typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.setItem(key, JSON.stringify({ ts: Date.now(), data }));
  } catch {
  }
}
function elementToService(el, category) {
  const lat = el.lat ?? el.center?.lat;
  const lng = el.lon ?? el.center?.lon;
  if (lat == null || lng == null) return null;
  const tags = el.tags ?? {};
  const name = tags.name || tags["name:en"] || categoryFallbackName(category);
  const nameBn = tags["name:bn"] || tags["name:bn-Latn"] || void 0;
  const phone = (tags.phone || tags["contact:phone"] || "").trim();
  const addressParts = [
    tags["addr:housenumber"],
    tags["addr:street"],
    tags["addr:suburb"],
    tags["addr:city"]
  ].filter(Boolean);
  const address = addressParts.join(", ") || tags["addr:full"] || "—";
  const city = tags["addr:city"] || tags["addr:district"] || "Bangladesh";
  const hours = tags["opening_hours"]?.includes("24/7") ? "24/7" : { open: "09:00", close: "18:00" };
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
    priority: "normal"
  };
}
function categoryFallbackName(c) {
  switch (c) {
    case "hospital":
      return "Hospital";
    case "police":
      return "Police Station";
    case "fire":
      return "Fire Station";
    case "pharmacy":
      return "Pharmacy";
    default:
      return "Service";
  }
}
async function fetchNearbyOSM(opts) {
  const { lat, lng, radiusKm, category, signal } = opts;
  const filter = CATEGORY_QUERY[category];
  if (!filter) return [];
  const key = cacheKey({ lat, lng, radiusKm, category });
  const cached = readCache(key);
  if (cached) return cached;
  const radiusM = Math.round(radiusKm * 1e3);
  const query = `[out:json][timeout:8];
(
  node${filter}(around:${radiusM},${lat},${lng});
  way${filter}(around:${radiusM},${lat},${lng});
);
out center 80;`;
  let lastErr;
  for (const url of ENDPOINTS) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9e3);
    const composed = anySignal(signal, controller.signal);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "data=" + encodeURIComponent(query),
        signal: composed
      });
      clearTimeout(timeoutId);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const services = (json.elements || []).map((el) => elementToService(el, category)).filter((s) => Boolean(s));
      if (services.length > 0) writeCache(key, services);
      return services;
    } catch (e) {
      clearTimeout(timeoutId);
      lastErr = e;
    }
  }
  throw lastErr ?? new Error("Overpass unreachable");
}
function anySignal(...signals) {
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
const MAP_CATS = ["all", "hospital", "police", "blood_bank", "ambulance", "fire", "pharmacy"];
function NearbyPage() {
  const lang = useLang();
  const [userLoc, setUserLoc] = useState(null);
  const [searchCenter, setSearchCenter] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [locLoading, setLocLoading] = useState(false);
  const [filter, setFilter] = useState("all");
  const [district, setDistrict] = useState("all");
  const [selected, setSelected] = useState(null);
  const [radiusKm, setRadiusKm] = useState(5);
  const [liveServices, setLiveServices] = useState([]);
  const [source, setSource] = useState("curated");
  const [liveLoading, setLiveLoading] = useState(false);
  const liveAbortRef = useRef(null);
  const queryCenter = searchCenter ?? userLoc;
  const liveCatsForFilter = useMemo(() => {
    if (filter === "all") return LIVE_CATEGORIES;
    return LIVE_CATEGORIES.includes(filter) ? [filter] : [];
  }, [filter]);
  useEffect(() => {
    if (!queryCenter || liveCatsForFilter.length === 0) {
      setLiveServices([]);
      setSource("curated");
      return;
    }
    liveAbortRef.current?.abort();
    const ctrl = new AbortController();
    liveAbortRef.current = ctrl;
    setLiveLoading(true);
    Promise.all(liveCatsForFilter.map((c) => fetchNearbyOSM({
      lat: queryCenter.lat,
      lng: queryCenter.lng,
      radiusKm,
      category: c,
      signal: ctrl.signal
    }).catch(() => []))).then((batches) => {
      if (ctrl.signal.aborted) return;
      const merged = batches.flat();
      setLiveServices(merged);
      setSource(merged.length > 0 ? "live" : "curated");
      setLiveLoading(false);
    }).catch(() => {
      if (ctrl.signal.aborted) return;
      setLiveServices([]);
      setSource("curated");
      setLiveLoading(false);
    });
    return () => ctrl.abort();
  }, [queryCenter?.lat, queryCenter?.lng, radiusKm, liveCatsForFilter]);
  const services = useMemo(() => {
    let curated = SERVICES;
    if (filter !== "all") curated = curated.filter((s) => s.category === filter);
    if (district !== "all") curated = curated.filter((s) => s.city === district);
    let combined;
    if (queryCenter && liveServices.length > 0) {
      const liveCovered = new Set(liveCatsForFilter);
      const curatedExtras = curated.filter((s) => !liveCovered.has(s.category));
      combined = [...liveServices, ...curatedExtras];
    } else {
      combined = curated;
    }
    const sortFrom = userLoc ?? queryCenter;
    if (sortFrom) combined = [...combined].sort((a, b) => distanceKm(sortFrom, a) - distanceKm(sortFrom, b));
    return combined;
  }, [filter, district, userLoc, queryCenter, liveServices, liveCatsForFilter]);
  const grabLoc = () => {
    if (!navigator.geolocation) return;
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition((p) => {
      setUserLoc({
        lat: p.coords.latitude,
        lng: p.coords.longitude
      });
      setAccuracy(p.coords.accuracy ?? null);
      setSearchCenter(null);
      setLocLoading(false);
    }, () => setLocLoading(false), {
      enableHighAccuracy: true,
      timeout: 8e3
    });
  };
  const handleMapMoved = (c, r) => {
    setSearchCenter({
      lat: c.lat,
      lng: c.lng
    });
    setRadiusKm(Math.min(25, Math.max(1, Math.round(r))));
  };
  return /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-7xl px-4 py-10 sm:px-6", children: [
    /* @__PURE__ */ jsxs(motion.div, { initial: {
      opacity: 0,
      y: 12
    }, animate: {
      opacity: 1,
      y: 0
    }, children: [
      /* @__PURE__ */ jsx("p", { className: "text-xs font-semibold uppercase tracking-wider text-trust", children: t("nearby", lang) }),
      /* @__PURE__ */ jsx("h1", { className: "mt-1 text-3xl font-bold tracking-tight sm:text-4xl", children: t("nearbyTitle", lang) }),
      /* @__PURE__ */ jsx("p", { className: "mt-2 max-w-2xl text-muted-foreground", children: t("nearbySub", lang) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-6 flex flex-wrap items-center gap-2", children: [
      MAP_CATS.map((c) => {
        const meta = c === "all" ? null : CATEGORY_MAP[c];
        return /* @__PURE__ */ jsx("button", { onClick: () => setFilter(c), className: cn("inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-sm font-semibold transition hover:bg-accent", filter === c && "border-trust bg-trust text-trust-foreground hover:bg-trust"), children: meta ? catShort(meta, lang) : t("all", lang) }, c);
      }),
      /* @__PURE__ */ jsxs("button", { onClick: grabLoc, className: cn("ml-auto inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm font-semibold transition hover:bg-accent", userLoc && "border-trust text-trust"), children: [
        locLoading ? /* @__PURE__ */ jsx(Loader2, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ jsx(MapPin, { className: "h-4 w-4" }),
        userLoc ? t("lockedToYou", lang) : t("useMyLocation", lang)
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-3 flex flex-wrap items-center gap-2", children: [
      /* @__PURE__ */ jsxs("span", { className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground", children: [
        t("district", lang),
        ":"
      ] }),
      /* @__PURE__ */ jsx("button", { onClick: () => setDistrict("all"), className: cn("rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold hover:bg-accent", district === "all" && "border-trust bg-trust text-trust-foreground hover:bg-trust"), children: t("allBangladesh", lang) }),
      CITIES.map((c) => /* @__PURE__ */ jsx("button", { onClick: () => setDistrict(c), className: cn("rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold hover:bg-accent", district === c && "border-trust bg-trust text-trust-foreground hover:bg-trust"), children: cityLabel(c, lang) }, c)),
      userLoc && /* @__PURE__ */ jsxs("div", { className: "ml-auto flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5", children: [
        /* @__PURE__ */ jsxs("span", { className: "text-xs font-semibold text-muted-foreground", children: [
          t("radius", lang),
          ":"
        ] }),
        /* @__PURE__ */ jsx("input", { type: "range", min: 1, max: 25, step: 1, value: radiusKm, onChange: (e) => setRadiusKm(Number(e.target.value)), className: "w-28 accent-[color:var(--trust)]", "aria-label": t("radius", lang) }),
        /* @__PURE__ */ jsxs("span", { className: "font-mono text-xs font-bold tabular-nums", children: [
          radiusKm,
          " ",
          t("km", lang)
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-3 flex items-center gap-2 text-xs", children: [
      source === "live" ? /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1.5 rounded-full bg-success/15 px-2.5 py-1 font-semibold text-success", children: [
        /* @__PURE__ */ jsx(Wifi, { className: "h-3.5 w-3.5" }),
        " ",
        t("liveOSM", lang)
      ] }) : /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 font-semibold text-muted-foreground", children: [
        /* @__PURE__ */ jsx(Database, { className: "h-3.5 w-3.5" }),
        " ",
        t("curated", lang)
      ] }),
      liveLoading && /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1.5 text-muted-foreground", children: [
        /* @__PURE__ */ jsx(Loader2, { className: "h-3.5 w-3.5 animate-spin" }),
        " ",
        t("loadingNearby", lang)
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-5 grid gap-5 lg:grid-cols-[1.6fr_1fr]", children: [
      /* @__PURE__ */ jsx("div", { className: "overflow-hidden rounded-3xl border border-border shadow-soft", children: /* @__PURE__ */ jsx("div", { className: "h-[60vh] min-h-[420px] lg:h-[70vh]", children: /* @__PURE__ */ jsx(LeafletMap, { services, userLoc, userAccuracyM: accuracy, selectedId: selected, onSelect: (id) => setSelected(id), onMapMoved: handleMapMoved, center: queryCenter ?? {
        lat: 23.8103,
        lng: 90.4125
      }, zoom: queryCenter ? 13 : 12 }) }) }),
      /* @__PURE__ */ jsxs("div", { className: "space-y-3 lg:max-h-[70vh] lg:overflow-y-auto lg:pr-1", children: [
        services.length === 0 && !liveLoading && /* @__PURE__ */ jsx("p", { className: "rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground", children: t("noMatch", lang) }),
        services.slice(0, 30).map((s) => {
          const meta = CATEGORY_MAP[s.category];
          const Icon = getIcon(meta?.icon);
          const dist = userLoc ? distanceKm(userLoc, s) : null;
          const active = selected === s.id;
          const isOSM = s.id.startsWith("osm-");
          return /* @__PURE__ */ jsxs("button", { onClick: () => setSelected(s.id), className: cn("w-full rounded-2xl border bg-card p-4 text-left transition hover:shadow-soft", active ? "border-trust shadow-soft" : "border-border"), children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
              /* @__PURE__ */ jsx("span", { className: cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", meta?.tone === "emergency" && "bg-emergency text-emergency-foreground", meta?.tone === "trust" && "bg-trust text-trust-foreground", meta?.tone === "warning" && "bg-warning text-warning-foreground", meta?.tone === "success" && "bg-success text-success-foreground"), children: /* @__PURE__ */ jsx(Icon, { className: "h-5 w-5" }) }),
              /* @__PURE__ */ jsxs("div", { className: "min-w-0 flex-1", children: [
                /* @__PURE__ */ jsx("p", { className: "truncate text-sm font-bold", children: lang === "bn" && s.nameBn ? s.nameBn : s.name }),
                /* @__PURE__ */ jsxs("p", { className: "truncate text-xs text-muted-foreground", children: [
                  s.address,
                  s.city ? `, ${cityLabel(s.city, lang)}` : ""
                ] })
              ] }),
              dist != null && /* @__PURE__ */ jsxs("span", { className: "shrink-0 rounded-full bg-accent px-2 py-0.5 font-mono text-[11px] font-semibold", children: [
                dist.toFixed(1),
                " ",
                t("km", lang)
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "mt-3 flex items-center gap-2", children: [
              /* @__PURE__ */ jsxs("a", { href: telHref(s.phone), onClick: (e) => e.stopPropagation(), className: "inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emergency-grad px-3 py-1.5 text-xs font-semibold text-emergency-foreground", children: [
                /* @__PURE__ */ jsx(Phone, { className: "h-3.5 w-3.5" }),
                " ",
                t("call", lang)
              ] }),
              /* @__PURE__ */ jsxs("a", { href: googleMapsDirUrl(userLoc, s), target: "_blank", rel: "noreferrer", onClick: (e) => e.stopPropagation(), className: "inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold hover:bg-accent", title: t("openInGoogleMaps", lang), children: [
                /* @__PURE__ */ jsx(ExternalLink, { className: "h-3.5 w-3.5 text-trust" }),
                " ",
                t("openInGoogleMaps", lang)
              ] }),
              !isOSM && /* @__PURE__ */ jsx(Link, { to: "/service/$id", params: {
                id: s.id
              }, onClick: (e) => e.stopPropagation(), "aria-label": `View details for ${lang === "bn" && s.nameBn ? s.nameBn : s.name}`, className: "inline-flex items-center justify-center rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold hover:bg-accent", children: /* @__PURE__ */ jsx(Navigation, { className: "h-3.5 w-3.5" }) })
            ] })
          ] }, s.id);
        })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("p", { className: "mt-4 text-center text-xs text-muted-foreground", children: [
      t("mapDataCopy", lang),
      " © ",
      /* @__PURE__ */ jsx("a", { href: "https://www.openstreetmap.org/copyright", className: "underline", children: "OpenStreetMap" }),
      " ",
      t("contributors", lang),
      "."
    ] })
  ] });
}
export {
  NearbyPage as component
};
