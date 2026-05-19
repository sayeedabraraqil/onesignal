import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, MapPin, Phone, Navigation, ExternalLink, Wifi, Database } from "lucide-react";
import { getIcon } from "@/lib/icon-map";
import { motion } from "framer-motion";
import { LeafletMap } from "@/components/leaflet-map";
import { SERVICES, CITIES } from "@/data/services";
import { CATEGORY_MAP, catShort, cityLabel } from "@/lib/categories";
import { distanceKm, telHref, cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import { useLang, t } from "@/lib/i18n";
import { fetchNearbyOSM, LIVE_CATEGORIES } from "@/lib/overpass";
import { googleMapsDirUrl } from "@/lib/routing";
import type { Service, ServiceCategory } from "@/lib/types";

export const Route = createFileRoute("/nearby")({
  head: () => ({
    meta: [
      { title: "Nearby Emergency Services — Map view" },
      { name: "description", content: "Live map of hospitals, police, blood banks and ambulance services nearby — powered by OpenStreetMap." },
      { property: "og:title", content: "Nearby Emergency Services — Red Signal Bangladesh" },
      { property: "og:description", content: "Find help around you on a live OpenStreetMap." },
      { property: "og:url", content: "https://direct-assist-go.crafted.app/nearby" },
    ],
    links: [
      { rel: "canonical", href: "https://direct-assist-go.crafted.app/nearby" },
    ],
  }),
  component: NearbyPage,
});

const MAP_CATS = ["all", "hospital", "police", "blood_bank", "ambulance", "fire", "pharmacy"] as const;

type Source = "live" | "curated";

function NearbyPage() {
  const lang = useLang();
  const [userLoc, setUserLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [searchCenter, setSearchCenter] = useState<{ lat: number; lng: number } | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [locLoading, setLocLoading] = useState(false);
  const [filter, setFilter] = useState<(typeof MAP_CATS)[number]>("all");
  const [district, setDistrict] = useState<string>("all");
  const [selected, setSelected] = useState<string | null>(null);
  const [radiusKm, setRadiusKm] = useState(5);
  const [liveServices, setLiveServices] = useState<Service[]>([]);
  const [source, setSource] = useState<Source>("curated");
  const [liveLoading, setLiveLoading] = useState(false);
  const liveAbortRef = useRef<AbortController | null>(null);

  // The active center used for OSM queries: either the user's GPS location or
  // the location they explicitly chose via "Search this area".
  const queryCenter = searchCenter ?? userLoc;

  // Determine which categories to fetch live based on filter
  const liveCatsForFilter = useMemo<ServiceCategory[]>(() => {
    if (filter === "all") return LIVE_CATEGORIES;
    return LIVE_CATEGORIES.includes(filter as ServiceCategory) ? [filter as ServiceCategory] : [];
  }, [filter]);

  // Fetch live OSM whenever the query center, filter or radius changes.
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
    Promise.all(
      liveCatsForFilter.map((c) =>
        fetchNearbyOSM({ lat: queryCenter.lat, lng: queryCenter.lng, radiusKm, category: c, signal: ctrl.signal })
          .catch(() => [] as Service[])
      ),
    )
      .then((batches) => {
        if (ctrl.signal.aborted) return;
        const merged = batches.flat();
        setLiveServices(merged);
        setSource(merged.length > 0 ? "live" : "curated");
        setLiveLoading(false);
      })
      .catch(() => {
        if (ctrl.signal.aborted) return;
        setLiveServices([]);
        setSource("curated");
        setLiveLoading(false);
      });
    return () => ctrl.abort();
  }, [queryCenter?.lat, queryCenter?.lng, radiusKm, liveCatsForFilter]);

  const services = useMemo(() => {
    // Curated baseline (always include blood_bank/ambulance and fallback when live empty)
    let curated = SERVICES;
    if (filter !== "all") curated = curated.filter((s) => s.category === filter);
    if (district !== "all") curated = curated.filter((s) => s.city === district);

    let combined: Service[];
    if (queryCenter && liveServices.length > 0) {
      // include curated for categories not covered live (e.g. blood_bank, ambulance)
      const liveCovered = new Set(liveCatsForFilter);
      const curatedExtras = curated.filter((s) => !liveCovered.has(s.category));
      combined = [...liveServices, ...curatedExtras];
      // District filter applies only to curated entries — OSM data often lacks
      // an addr:city tag, so filtering by district would hide most live hits.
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
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setUserLoc({ lat: p.coords.latitude, lng: p.coords.longitude });
        setAccuracy(p.coords.accuracy ?? null);
        setSearchCenter(null); // re-anchor to real location
        setLocLoading(false);
      },
      () => setLocLoading(false),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  // Triggered when the user taps "Search this area" inside the map. Does NOT
  // mutate userLoc — the GPS pin stays where it is.
  const handleMapMoved = (c: { lat: number; lng: number }, r: number) => {
    setSearchCenter({ lat: c.lat, lng: c.lng });
    setRadiusKm(Math.min(25, Math.max(1, Math.round(r))));
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-xs font-semibold uppercase tracking-wider text-trust">{t("nearby", lang)}</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">{t("nearbyTitle", lang)}</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">{t("nearbySub", lang)}</p>
      </motion.div>

      {/* Controls */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {MAP_CATS.map((c) => {
          const meta = c === "all" ? null : CATEGORY_MAP[c];
          return (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-sm font-semibold transition hover:bg-accent",
                filter === c && "border-trust bg-trust text-trust-foreground hover:bg-trust",
              )}
            >
              {meta ? catShort(meta, lang) : t("all", lang)}
            </button>
          );
        })}
        <button
          onClick={grabLoc}
          className={cn(
            "ml-auto inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm font-semibold transition hover:bg-accent",
            userLoc && "border-trust text-trust",
          )}
        >
          {locLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
          {userLoc ? t("lockedToYou", lang) : t("useMyLocation", lang)}
        </button>
      </div>

      {/* District + radius row */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("district", lang)}:</span>
        <button
          onClick={() => setDistrict("all")}
          className={cn("rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold hover:bg-accent",
            district === "all" && "border-trust bg-trust text-trust-foreground hover:bg-trust")}
        >
          {t("allBangladesh", lang)}
        </button>
        {CITIES.map((c) => (
          <button
            key={c}
            onClick={() => setDistrict(c)}
            className={cn("rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold hover:bg-accent",
              district === c && "border-trust bg-trust text-trust-foreground hover:bg-trust")}
          >
            {cityLabel(c, lang)}
          </button>
        ))}

        {userLoc && (
          <div className="ml-auto flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5">
            <span className="text-xs font-semibold text-muted-foreground">{t("radius", lang)}:</span>
            <input
              type="range"
              min={1}
              max={25}
              step={1}
              value={radiusKm}
              onChange={(e) => setRadiusKm(Number(e.target.value))}
              className="w-28 accent-[color:var(--trust)]"
              aria-label={t("radius", lang)}
            />
            <span className="font-mono text-xs font-bold tabular-nums">{radiusKm} {t("km", lang)}</span>
          </div>
        )}
      </div>

      {/* Source / status badge */}
      <div className="mt-3 flex items-center gap-2 text-xs">
        {source === "live" ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-success/15 px-2.5 py-1 font-semibold text-success">
            <Wifi className="h-3.5 w-3.5" /> {t("liveOSM", lang)}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 font-semibold text-muted-foreground">
            <Database className="h-3.5 w-3.5" /> {t("curated", lang)}
          </span>
        )}
        {liveLoading && (
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> {t("loadingNearby", lang)}
          </span>
        )}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        {/* Map */}
        <div className="overflow-hidden rounded-3xl border border-border shadow-soft">
          <div className="h-[60vh] min-h-[420px] lg:h-[70vh]">
            <LeafletMap
              services={services}
              userLoc={userLoc}
              userAccuracyM={accuracy}
              selectedId={selected}
              onSelect={(id) => setSelected(id)}
              onMapMoved={handleMapMoved}
              center={queryCenter ?? { lat: 23.8103, lng: 90.4125 }}
              zoom={queryCenter ? 13 : 12}
            />
          </div>
        </div>

        {/* Side list */}
        <div className="space-y-3 lg:max-h-[70vh] lg:overflow-y-auto lg:pr-1">
          {services.length === 0 && !liveLoading && (
            <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              {t("noMatch", lang)}
            </p>
          )}
          {services.slice(0, 30).map((s) => {
            const meta = CATEGORY_MAP[s.category];
            const Icon = getIcon(meta?.icon);
            const dist = userLoc ? distanceKm(userLoc, s) : null;
            const active = selected === s.id;
            const isOSM = s.id.startsWith("osm-");
            return (
              <button
                key={s.id}
                onClick={() => setSelected(s.id)}
                className={cn(
                  "w-full rounded-2xl border bg-card p-4 text-left transition hover:shadow-soft",
                  active ? "border-trust shadow-soft" : "border-border",
                )}
              >
                <div className="flex items-center gap-3">
                  <span className={cn(
                    "grid h-10 w-10 shrink-0 place-items-center rounded-xl",
                    meta?.tone === "emergency" && "bg-emergency text-emergency-foreground",
                    meta?.tone === "trust" && "bg-trust text-trust-foreground",
                    meta?.tone === "warning" && "bg-warning text-warning-foreground",
                    meta?.tone === "success" && "bg-success text-success-foreground",
                  )}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">
                      {lang === "bn" && s.nameBn ? s.nameBn : s.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {s.address}{s.city ? `, ${cityLabel(s.city, lang)}` : ""}
                    </p>
                  </div>
                  {dist != null && (
                    <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 font-mono text-[11px] font-semibold">
                      {dist.toFixed(1)} {t("km", lang)}
                    </span>
                  )}
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <a
                    href={telHref(s.phone)}
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emergency-grad px-3 py-1.5 text-xs font-semibold text-emergency-foreground"
                  >
                    <Phone className="h-3.5 w-3.5" /> {t("call", lang)}
                  </a>
                  <a
                    href={googleMapsDirUrl(userLoc, s)}
                    target="_blank" rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold hover:bg-accent"
                    title={t("openInGoogleMaps", lang)}
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-trust" /> {t("openInGoogleMaps", lang)}
                  </a>
                  {!isOSM && (
                    <Link
                      to="/service/$id" params={{ id: s.id }}
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`View details for ${lang === "bn" && s.nameBn ? s.nameBn : s.name}`}
                      className="inline-flex items-center justify-center rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold hover:bg-accent"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-muted-foreground">
        {t("mapDataCopy", lang)} © <a href="https://www.openstreetmap.org/copyright" className="underline">OpenStreetMap</a> {t("contributors", lang)}.
      </p>
    </div>
  );
}
