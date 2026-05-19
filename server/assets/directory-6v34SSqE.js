import { jsxs, jsx } from "react/jsx-runtime";
import { useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { Search, X, Loader2, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import { R as Route, u as useLang, S as SERVICES, a as CATEGORY_MAP, h as distanceKm, t, e as catShort, f as cityLabel, C as CATEGORIES, d as catLabel, b as CITIES, g as cn } from "./router-DQnymRK8.js";
import { S as ServiceCard } from "./service-card-BzWBzcuN.js";
import "@tanstack/react-query";
import "clsx";
import "tailwind-merge";
import "@tanstack/zod-adapter";
import "zod";
function DirectoryPage() {
  const {
    q,
    category,
    city
  } = Route.useSearch();
  const navigate = useNavigate({
    from: "/directory"
  });
  const [userLoc, setUserLoc] = useState(null);
  const [locLoading, setLocLoading] = useState(false);
  const [text, setText] = useState(q);
  const lang = useLang();
  useEffect(() => setText(q), [q]);
  const set = (key, value) => {
    navigate({
      search: (p) => ({
        ...p,
        [key]: value
      })
    });
  };
  const grabLoc = () => {
    if (!navigator.geolocation) return;
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition((p) => {
      setUserLoc({
        lat: p.coords.latitude,
        lng: p.coords.longitude
      });
      setLocLoading(false);
    }, () => setLocLoading(false));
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
  const suggestions = useMemo(() => {
    if (!text || text === q) return [];
    const term = text.toLowerCase();
    return SERVICES.filter((s) => s.name.toLowerCase().includes(term) || (s.nameBn ?? "").toLowerCase().includes(term)).slice(0, 5);
  }, [text, q]);
  return /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-7xl px-4 py-10 sm:px-6", children: [
    /* @__PURE__ */ jsxs(motion.div, { initial: {
      opacity: 0,
      y: 12
    }, animate: {
      opacity: 1,
      y: 0
    }, children: [
      /* @__PURE__ */ jsx("p", { className: "text-xs font-semibold uppercase tracking-wider text-trust", children: t("directory", lang) }),
      /* @__PURE__ */ jsx("h1", { className: "mt-1 text-3xl font-bold tracking-tight sm:text-4xl", children: t("dirTitle", lang) }),
      /* @__PURE__ */ jsx("p", { className: "mt-2 max-w-2xl text-muted-foreground", children: t("dirSub", lang) })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-6 rounded-3xl border border-border bg-card p-4 shadow-soft", children: [
      /* @__PURE__ */ jsxs("form", { onSubmit: (e) => {
        e.preventDefault();
        set("q", text);
      }, className: "relative", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 rounded-2xl border border-border bg-background px-3", children: [
          /* @__PURE__ */ jsx(Search, { className: "h-4 w-4 text-muted-foreground" }),
          /* @__PURE__ */ jsx("input", { value: text, onChange: (e) => setText(e.target.value), placeholder: t("dirSearchPh", lang), className: "w-full bg-transparent py-3 text-sm outline-none" }),
          text && /* @__PURE__ */ jsx("button", { type: "button", "aria-label": "Clear search", onClick: () => {
            setText("");
            set("q", "");
          }, className: "rounded-full p-1 hover:bg-accent", children: /* @__PURE__ */ jsx(X, { className: "h-4 w-4 text-muted-foreground" }) })
        ] }),
        suggestions.length > 0 && /* @__PURE__ */ jsx("div", { className: "absolute left-0 right-0 top-full z-10 mt-2 overflow-hidden rounded-2xl border border-border bg-popover shadow-lift", children: suggestions.map((s) => {
          const meta = CATEGORY_MAP[s.category];
          const display = lang === "bn" && s.nameBn ? s.nameBn : s.name;
          return /* @__PURE__ */ jsxs("button", { type: "button", onClick: () => {
            setText(display);
            set("q", display);
          }, className: "flex w-full items-center gap-3 px-4 py-3 text-left text-sm hover:bg-accent", children: [
            /* @__PURE__ */ jsx("span", { className: "text-xs font-medium uppercase text-muted-foreground", children: catShort(meta, lang) }),
            /* @__PURE__ */ jsx("span", { className: "font-medium", children: display }),
            /* @__PURE__ */ jsx("span", { className: "ml-auto text-xs text-muted-foreground", children: cityLabel(s.city, lang) })
          ] }, s.id);
        }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "mt-4 flex flex-wrap items-center gap-2", children: [
        /* @__PURE__ */ jsxs("select", { value: category, onChange: (e) => set("category", e.target.value), "aria-label": t("allCategories", lang), className: "rounded-xl border border-border bg-background px-3 py-2 text-sm", children: [
          /* @__PURE__ */ jsx("option", { value: "all", children: t("allCategories", lang) }),
          CATEGORIES.map((c) => /* @__PURE__ */ jsx("option", { value: c.id, children: catLabel(c, lang) }, c.id))
        ] }),
        /* @__PURE__ */ jsxs("select", { value: city, onChange: (e) => set("city", e.target.value), "aria-label": t("allDistricts", lang), className: "rounded-xl border border-border bg-background px-3 py-2 text-sm", children: [
          /* @__PURE__ */ jsx("option", { value: "all", children: t("allDistricts", lang) }),
          CITIES.map((c) => /* @__PURE__ */ jsx("option", { value: c, children: cityLabel(c, lang) }, c))
        ] }),
        /* @__PURE__ */ jsxs("button", { onClick: grabLoc, className: cn("ml-auto inline-flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-sm font-semibold transition hover:bg-accent", userLoc && "border-trust text-trust"), children: [
          locLoading ? /* @__PURE__ */ jsx(Loader2, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ jsx(MapPin, { className: "h-4 w-4" }),
          userLoc ? t("sortedByDistance", lang) : t("nearMe", lang)
        ] })
      ] }),
      (category !== "all" || city !== "all" || q) && /* @__PURE__ */ jsxs("div", { className: "mt-3 flex flex-wrap gap-2", children: [
        q && /* @__PURE__ */ jsx(Chip, { label: `"${q}"`, onClear: () => {
          setText("");
          set("q", "");
        } }),
        category !== "all" && /* @__PURE__ */ jsx(Chip, { label: catLabel(CATEGORY_MAP[category], lang) ?? category, onClear: () => set("category", "all") }),
        city !== "all" && /* @__PURE__ */ jsx(Chip, { label: cityLabel(city, lang), onClear: () => set("city", "all") })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("p", { className: "mt-6 text-sm text-muted-foreground", children: [
      filtered.length,
      " ",
      filtered.length === 1 ? t("result", lang) : t("results", lang)
    ] }),
    filtered.length === 0 ? /* @__PURE__ */ jsxs("div", { className: "mt-10 rounded-3xl border border-dashed border-border p-12 text-center", children: [
      /* @__PURE__ */ jsx("p", { className: "text-lg font-semibold", children: t("noMatch", lang) }),
      /* @__PURE__ */ jsx("p", { className: "mt-1 text-sm text-muted-foreground", children: t("tryClear", lang) })
    ] }) : /* @__PURE__ */ jsx("div", { className: "mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3", children: filtered.map((s) => /* @__PURE__ */ jsx(ServiceCard, { service: s, userLoc }, s.id)) })
  ] });
}
function Chip({
  label,
  onClear
}) {
  return /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-semibold", children: [
    label,
    /* @__PURE__ */ jsx("button", { onClick: onClear, "aria-label": `Remove filter ${label}`, className: "rounded-full p-0.5 hover:bg-card", children: /* @__PURE__ */ jsx(X, { className: "h-3 w-3" }) })
  ] });
}
export {
  DirectoryPage as component
};
