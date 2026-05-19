import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import { useEffect, useMemo, useState } from "react";
import { Search, MapPin, Loader2, X } from "lucide-react";
import { motion } from "framer-motion";
import { CATEGORIES, CATEGORY_MAP, catLabel, catShort, cityLabel } from "@/lib/categories";
import { SERVICES, CITIES } from "@/data/services";
import { ServiceCard } from "@/components/service-card";
import { distanceKm, cn } from "@/lib/utils";
import type { ServiceCategory } from "@/lib/types";
import { useLang, t } from "@/lib/i18n";

const searchSchema = z.object({
  q: fallback(z.string(), "").default(""),
  category: fallback(z.string(), "all").default("all"),
  city: fallback(z.string(), "all").default("all"),
});

export const Route = createFileRoute("/directory")({
  head: () => ({
    meta: [
      { title: "Emergency Directory — Browse all services" },
      { name: "description", content: "Search and filter all emergency services by category and city." },
      { property: "og:title", content: "Emergency Directory — Red Signal Bangladesh" },
      { property: "og:description", content: "Browse police, fire, ambulance, hospitals and more." },
      { property: "og:url", content: "https://direct-assist-go.crafted.app/directory" },
    ],
    links: [
      { rel: "canonical", href: "https://direct-assist-go.crafted.app/directory" },
    ],
  }),
  validateSearch: zodValidator(searchSchema),
  component: DirectoryPage,
});

function DirectoryPage() {
  const { q, category, city } = Route.useSearch();
  const navigate = useNavigate({ from: "/directory" });
  const [userLoc, setUserLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [locLoading, setLocLoading] = useState(false);
  const [text, setText] = useState(q);
  const lang = useLang();

  useEffect(() => setText(q), [q]);

  const set = (key: "q" | "category" | "city", value: string) => {
    navigate({ search: (p: Record<string, string>) => ({ ...p, [key]: value }) });
  };

  const grabLoc = () => {
    if (!navigator.geolocation) return;
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      (p) => { setUserLoc({ lat: p.coords.latitude, lng: p.coords.longitude }); setLocLoading(false); },
      () => setLocLoading(false),
    );
  };

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    let list = SERVICES.filter((s) => {
      if (category !== "all" && s.category !== category) return false;
      if (city !== "all" && s.city !== city) return false;
      if (term) {
        const hay = `${s.name} ${s.nameBn ?? ""} ${s.address} ${s.city} ${CATEGORY_MAP[s.category].label} ${CATEGORY_MAP[s.category].labelBn}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
    if (userLoc) {
      list = [...list].sort((a, b) => distanceKm(userLoc, a) - distanceKm(userLoc, b));
    }
    return list;
  }, [q, category, city, userLoc]);

  // autocomplete suggestions
  const suggestions = useMemo(() => {
    if (!text || text === q) return [];
    const term = text.toLowerCase();
    return SERVICES.filter((s) =>
      s.name.toLowerCase().includes(term) || (s.nameBn ?? "").toLowerCase().includes(term)
    ).slice(0, 5);
  }, [text, q]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-xs font-semibold uppercase tracking-wider text-trust">{t("directory", lang)}</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">{t("dirTitle", lang)}</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">{t("dirSub", lang)}</p>
      </motion.div>

      {/* Filters */}
      <div className="mt-6 rounded-3xl border border-border bg-card p-4 shadow-soft">
        <form
          onSubmit={(e) => { e.preventDefault(); set("q", text); }}
          className="relative"
        >
          <div className="flex items-center gap-2 rounded-2xl border border-border bg-background px-3">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t("dirSearchPh", lang)}
              className="w-full bg-transparent py-3 text-sm outline-none"
            />
            {text && (
              <button type="button" aria-label="Clear search" onClick={() => { setText(""); set("q", ""); }} className="rounded-full p-1 hover:bg-accent">
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            )}
          </div>
          {suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full z-10 mt-2 overflow-hidden rounded-2xl border border-border bg-popover shadow-lift">
              {suggestions.map((s) => {
                const meta = CATEGORY_MAP[s.category];
                const display = lang === "bn" && s.nameBn ? s.nameBn : s.name;
                return (
                  <button
                    type="button"
                    key={s.id}
                    onClick={() => { setText(display); set("q", display); }}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm hover:bg-accent"
                  >
                    <span className="text-xs font-medium uppercase text-muted-foreground">{catShort(meta, lang)}</span>
                    <span className="font-medium">{display}</span>
                    <span className="ml-auto text-xs text-muted-foreground">{cityLabel(s.city, lang)}</span>
                  </button>
                );
              })}
            </div>
          )}
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <select
            value={category}
            onChange={(e) => set("category", e.target.value)}
            aria-label={t("allCategories", lang)}
            className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="all">{t("allCategories", lang)}</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{catLabel(c, lang)}</option>
            ))}
          </select>
          <select
            value={city}
            onChange={(e) => set("city", e.target.value)}
            aria-label={t("allDistricts", lang)}
            className="rounded-xl border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="all">{t("allDistricts", lang)}</option>
            {CITIES.map((c) => <option key={c} value={c}>{cityLabel(c, lang)}</option>)}
          </select>
          <button
            onClick={grabLoc}
            className={cn(
              "ml-auto inline-flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-sm font-semibold transition hover:bg-accent",
              userLoc && "border-trust text-trust",
            )}
          >
            {locLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
            {userLoc ? t("sortedByDistance", lang) : t("nearMe", lang)}
          </button>
        </div>

        {/* Active chips */}
        {(category !== "all" || city !== "all" || q) && (
          <div className="mt-3 flex flex-wrap gap-2">
            {q && <Chip label={`"${q}"`} onClear={() => { setText(""); set("q", ""); }} />}
            {category !== "all" && <Chip label={catLabel(CATEGORY_MAP[category as ServiceCategory], lang) ?? category} onClear={() => set("category", "all")} />}
            {city !== "all" && <Chip label={cityLabel(city, lang)} onClear={() => set("city", "all")} />}
          </div>
        )}
      </div>

      {/* Results */}
      <p className="mt-6 text-sm text-muted-foreground">
        {filtered.length} {filtered.length === 1 ? t("result", lang) : t("results", lang)}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-border p-12 text-center">
          <p className="text-lg font-semibold">{t("noMatch", lang)}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t("tryClear", lang)}</p>
        </div>
      ) : (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (
            <ServiceCard key={s.id} service={s} userLoc={userLoc} />
          ))}
        </div>
      )}
    </div>
  );
}

function Chip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-semibold">
      {label}
      <button onClick={onClear} aria-label={`Remove filter ${label}`} className="rounded-full p-0.5 hover:bg-card">
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}
