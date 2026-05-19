import { useEffect, useRef, useState } from "react";
import type { Service } from "@/lib/types";
import { CATEGORY_MAP, catLabel } from "@/lib/categories";
import { useLang, t } from "@/lib/i18n";
import { getRoute, googleMapsDirUrl, type RouteProfile } from "@/lib/routing";
import { Car, Footprints, X, Locate } from "lucide-react";

export interface LeafletMapProps {
  services: Service[];
  center?: { lat: number; lng: number };
  userLoc?: { lat: number; lng: number } | null;
  userAccuracyM?: number | null;
  zoom?: number;
  height?: string;
  onSelect?: (id: string) => void;
  onMapMoved?: (center: { lat: number; lng: number }, radiusKm: number) => void;
  selectedId?: string | null;
  className?: string;
}

const TONE_HEX: Record<string, string> = {
  emergency: "#e11d48",
  trust: "#1d4ed8",
  warning: "#f59e0b",
  success: "#16a34a",
};

function pinSvg(color: string) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 44' width='32' height='44'>
      <defs><filter id='s' x='-50%' y='-50%' width='200%' height='200%'>
        <feDropShadow dx='0' dy='2' stdDeviation='1.5' flood-opacity='0.35'/></filter></defs>
      <path filter='url(#s)' d='M16 0C7.2 0 0 7 0 15.7 0 27.4 16 44 16 44s16-16.6 16-28.3C32 7 24.8 0 16 0z' fill='${color}'/>
      <circle cx='16' cy='15.5' r='6' fill='white'/>
    </svg>`,
  )}`;
}

const userPinSvg = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' width='28' height='28'>
    <circle cx='16' cy='16' r='13' fill='#1d4ed8' fill-opacity='0.25'/>
    <circle cx='16' cy='16' r='7' fill='#1d4ed8' stroke='white' stroke-width='3'/>
  </svg>`,
)}`;

export function LeafletMap({
  services,
  center,
  userLoc,
  userAccuracyM,
  zoom = 12,
  height = "100%",
  onSelect,
  onMapMoved,
  selectedId,
  className,
}: LeafletMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const clusterRef = useRef<any>(null);
  const markersRef = useRef<Record<string, any>>({});
  const userMarkerRef = useRef<any>(null);
  const accuracyCircleRef = useRef<any>(null);
  const routeLineRef = useRef<any>(null);
  const LRef = useRef<any>(null);
  const hasFitRef = useRef(false);
  const lang = useLang();

  const [profile, setProfile] = useState<RouteProfile>("driving");
  const [routeInfo, setRouteInfo] = useState<{ distanceKm: number; durationMin: number } | null>(null);
  const [routeStatus, setRouteStatus] = useState<"idle" | "loading" | "error">("idle");
  const [showSearchHere, setShowSearchHere] = useState(false);

  // Init map once
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const Lmod = await import("leaflet");
      await import("leaflet/dist/leaflet.css");
      await import("leaflet.markercluster");
      await import("leaflet.markercluster/dist/MarkerCluster.css");
      await import("leaflet.markercluster/dist/MarkerCluster.Default.css");
      if (cancelled || !containerRef.current) return;
      const L = (Lmod as any).default ?? Lmod;
      LRef.current = L;

      const start = center ?? userLoc ?? services[0] ?? { lat: 23.8103, lng: 90.4125 };
      const map = L.map(containerRef.current, {
        center: [start.lat, start.lng],
        zoom,
        scrollWheelZoom: true,
        zoomControl: true,
      });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      const cluster = (L as any).markerClusterGroup({
        maxClusterRadius: 50,
        showCoverageOnHover: false,
        spiderfyOnMaxZoom: true,
      });
      map.addLayer(cluster);
      clusterRef.current = cluster;
      mapRef.current = map;

      addMarkers();
      if (userLoc) addUserMarker(userLoc);
      if (services.length > 0) {
        fitBounds();
        hasFitRef.current = true;
      }

      if (onMapMoved) {
        map.on("moveend", () => {
          // Only show the pill after the user genuinely interacts with the map,
          // not on the initial programmatic fitBounds call.
          if (hasFitRef.current) setShowSearchHere(true);
        });
      }
      map.on("click", () => {
        clearRoute();
      });
    })();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      markersRef.current = {};
      userMarkerRef.current = null;
      accuracyCircleRef.current = null;
      routeLineRef.current = null;
      clusterRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-render markers when services or lang change. Only fit bounds on the
  // first non-empty render so subsequent live OSM fetches don't hijack the
  // user's pan/zoom.
  useEffect(() => {
    if (!mapRef.current || !LRef.current || !clusterRef.current) return;
    clusterRef.current.clearLayers();
    markersRef.current = {};
    addMarkers();
    if (!hasFitRef.current && services.length > 0) {
      fitBounds();
      hasFitRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [services, lang]);

  // User location marker + accuracy circle
  useEffect(() => {
    if (!mapRef.current || !LRef.current) return;
    if (userMarkerRef.current) { userMarkerRef.current.remove(); userMarkerRef.current = null; }
    if (accuracyCircleRef.current) { accuracyCircleRef.current.remove(); accuracyCircleRef.current = null; }
    if (userLoc) addUserMarker(userLoc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userLoc?.lat, userLoc?.lng, userAccuracyM, lang]);

  // Highlight selected + draw route
  useEffect(() => {
    if (!selectedId || !mapRef.current) return;
    const m = markersRef.current[selectedId];
    if (m) {
      mapRef.current.setView(m.getLatLng(), Math.max(mapRef.current.getZoom(), 14), { animate: true });
      m.openPopup();
    }
    const target = services.find((s) => s.id === selectedId);
    if (target && userLoc) drawRoute(target);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, profile]);

  function addMarkers() {
    const L = LRef.current;
    services.forEach((s) => {
      const meta = CATEGORY_MAP[s.category];
      if (!meta) return;
      const color = TONE_HEX[meta.tone] ?? "#1d4ed8";
      const icon = L.icon({
        iconUrl: pinSvg(color),
        iconSize: [32, 44],
        iconAnchor: [16, 44],
        popupAnchor: [0, -38],
      });
      const marker = L.marker([s.lat, s.lng], { icon });
      const displayName = lang === "bn" && s.nameBn ? s.nameBn : s.name;
      const gmapsUrl = googleMapsDirUrl(userLoc ?? null, s, profile === "foot" ? "walking" : "driving");
      const popup = `
        <div style="min-width:240px;font-family:'Hind Siliguri',Inter,system-ui,sans-serif">
          <div style="font-size:11px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.06em">${escapeHtml(catLabel(meta, lang))}</div>
          <div style="font-size:15px;font-weight:700;margin-top:2px;color:#0f172a">${escapeHtml(displayName)}</div>
          <div style="font-size:12px;color:#475569;margin-top:4px">${escapeHtml(s.address)}${s.city ? ", " + escapeHtml(s.city) : ""}</div>
          <div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">
            <a href="tel:${s.phone.replace(/\s+/g, "")}" style="background:${color};color:white;padding:6px 10px;border-radius:8px;font-size:12px;font-weight:600;text-decoration:none">📞 ${escapeHtml(t("callPrefix", lang))} ${escapeHtml(s.phone)}</a>
            <a href="${gmapsUrl}" target="_blank" rel="noreferrer" style="background:#1d4ed8;color:white;padding:6px 10px;border-radius:8px;font-size:12px;font-weight:600;text-decoration:none">↗ ${escapeHtml(t("openInGoogleMaps", lang))}</a>
            ${s.id.startsWith("osm-") ? "" : `<a href="/service/${s.id}" style="background:#f1f5f9;color:#0f172a;padding:6px 10px;border-radius:8px;font-size:12px;font-weight:600;text-decoration:none">${escapeHtml(t("details", lang))}</a>`}
          </div>
        </div>`;
      marker.bindPopup(popup, { maxWidth: 300 });
      marker.on("click", () => onSelect?.(s.id));
      clusterRef.current.addLayer(marker);
      markersRef.current[s.id] = marker;
    });
  }

  function addUserMarker(loc: { lat: number; lng: number }) {
    const L = LRef.current;
    const icon = L.icon({
      iconUrl: userPinSvg,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });
    userMarkerRef.current = L.marker([loc.lat, loc.lng], { icon, zIndexOffset: 1000 })
      .addTo(mapRef.current)
      .bindPopup(`<b>${escapeHtml(t("youAreHere", lang))}</b>`);
    if (userAccuracyM && userAccuracyM > 0) {
      accuracyCircleRef.current = L.circle([loc.lat, loc.lng], {
        radius: Math.min(userAccuracyM, 2000),
        color: "#1d4ed8",
        weight: 1,
        fillColor: "#1d4ed8",
        fillOpacity: 0.08,
      }).addTo(mapRef.current);
    }
  }

  function fitBounds() {
    const L = LRef.current;
    if (!L || !mapRef.current) return;
    const pts = services.map((s) => [s.lat, s.lng]) as [number, number][];
    if (userLoc) pts.push([userLoc.lat, userLoc.lng]);
    if (pts.length > 1) {
      mapRef.current.fitBounds(L.latLngBounds(pts), { padding: [40, 40], maxZoom: 15 });
    } else if (pts.length === 1) {
      mapRef.current.setView(pts[0], zoom);
    }
  }

  async function drawRoute(target: Service) {
    const L = LRef.current;
    if (!L || !mapRef.current || !userLoc) return;
    if (routeLineRef.current) { routeLineRef.current.remove(); routeLineRef.current = null; }
    setRouteStatus("loading");
    setRouteInfo(null);
    try {
      const route = await getRoute(userLoc, { lat: target.lat, lng: target.lng }, profile);
      const line = L.polyline(route.coords, {
        color: "#e11d48",
        weight: 5,
        opacity: 0.85,
      }).addTo(mapRef.current);
      routeLineRef.current = line;
      mapRef.current.fitBounds(line.getBounds(), { padding: [60, 60] });
      setRouteInfo({ distanceKm: route.distanceKm, durationMin: route.durationMin });
      setRouteStatus("idle");
    } catch {
      setRouteStatus("error");
    }
  }

  function clearRoute() {
    if (routeLineRef.current) { routeLineRef.current.remove(); routeLineRef.current = null; }
    setRouteInfo(null);
    setRouteStatus("idle");
  }

  function recenter() {
    if (mapRef.current && userLoc) {
      mapRef.current.setView([userLoc.lat, userLoc.lng], 14, { animate: true });
    }
  }

  function searchHere() {
    if (!mapRef.current || !onMapMoved) return;
    const c = mapRef.current.getCenter();
    const bounds = mapRef.current.getBounds();
    const ne = bounds.getNorthEast();
    // approx radius from center to corner in km
    const R = 6371;
    const toRad = (d: number) => (d * Math.PI) / 180;
    const dLat = toRad(ne.lat - c.lat);
    const dLng = toRad(ne.lng - c.lng);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(c.lat)) * Math.cos(toRad(ne.lat)) * Math.sin(dLng / 2) ** 2;
    const radiusKm = 2 * R * Math.asin(Math.sqrt(a));
    onMapMoved({ lat: c.lat, lng: c.lng }, Math.min(Math.max(radiusKm, 1), 25));
    setShowSearchHere(false);
  }

  return (
    <div className={`relative ${className ?? ""}`} style={{ height, width: "100%" }}>
      <div
        ref={containerRef}
        style={{ height: "100%", width: "100%", borderRadius: "inherit", overflow: "hidden", background: "var(--muted)" }}
      />

      {/* Search-this-area pill */}
      {showSearchHere && onMapMoved && (
        <button
          onClick={searchHere}
          className="absolute left-1/2 top-3 z-[1000] -translate-x-1/2 rounded-full bg-trust px-4 py-2 text-xs font-bold text-trust-foreground shadow-lift hover:scale-105"
        >
          🔍 {t("searchThisArea", lang)}
        </button>
      )}

      {/* Recenter floating button */}
      {userLoc && (
        <button
          onClick={recenter}
          aria-label={t("recenter", lang)}
          title={t("recenter", lang)}
          className="absolute bottom-3 right-3 z-[1000] grid h-10 w-10 place-items-center rounded-full bg-card shadow-lift ring-1 ring-border hover:bg-accent"
        >
          <Locate className="h-4 w-4 text-trust" />
        </button>
      )}

      {/* Route info card */}
      {(routeStatus !== "idle" || routeInfo) && userLoc && (
        <div className="absolute left-3 top-3 z-[1000] flex items-center gap-2 rounded-2xl bg-card/95 p-2 shadow-lift ring-1 ring-border backdrop-blur">
          <div className="flex items-center gap-0.5 rounded-full bg-muted p-0.5">
            <button
              onClick={() => setProfile("driving")}
              className={`grid h-7 w-7 place-items-center rounded-full transition ${profile === "driving" ? "bg-trust text-trust-foreground" : "text-muted-foreground hover:text-foreground"}`}
              aria-label={t("drivingMode", lang)}
              title={t("drivingMode", lang)}
            >
              <Car className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setProfile("foot")}
              className={`grid h-7 w-7 place-items-center rounded-full transition ${profile === "foot" ? "bg-trust text-trust-foreground" : "text-muted-foreground hover:text-foreground"}`}
              aria-label={t("walkingMode", lang)}
              title={t("walkingMode", lang)}
            >
              <Footprints className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="min-w-[110px] text-xs font-semibold">
            {routeStatus === "loading" && <span className="text-muted-foreground">{t("routeLoading", lang)}</span>}
            {routeStatus === "error" && <span className="text-emergency">{t("routeError", lang)}</span>}
            {routeInfo && routeStatus === "idle" && (
              <span>
                {routeInfo.distanceKm.toFixed(1)} {t("km", lang)} ·{" "}
                {Math.max(1, Math.round(routeInfo.durationMin))} {t("min", lang)}
              </span>
            )}
          </div>
          <button
            onClick={clearRoute}
            className="grid h-7 w-7 place-items-center rounded-full hover:bg-accent"
            aria-label={t("clearRoute", lang)}
            title={t("clearRoute", lang)}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}
