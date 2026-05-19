import { jsxs, jsx } from "react/jsx-runtime";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Star, MapPin, Clock, Mail, ShieldAlert, Phone, MessageCircle, Navigation } from "lucide-react";
import { g as getIcon } from "./icon-map-BjhPACAP.js";
import { c as Route, a as CATEGORY_MAP, j as isOpen, u as useLang, t, g as cn, d as catLabel, i as formatHours, k as telHref, w as waHref, m as mapsDirHref } from "./router-DQnymRK8.js";
import { L as LeafletMap } from "./leaflet-map-C2FjkOd9.js";
import "@tanstack/react-query";
import "react";
import "clsx";
import "tailwind-merge";
import "framer-motion";
import "@tanstack/zod-adapter";
import "zod";
const TONE_BG = {
  emergency: "bg-emergency-grad text-emergency-foreground shadow-emergency",
  trust: "bg-trust-grad text-trust-foreground shadow-soft",
  warning: "bg-warning text-warning-foreground shadow-soft",
  success: "bg-success text-success-foreground shadow-soft"
};
function ServicePage() {
  const {
    service
  } = Route.useLoaderData();
  const meta = CATEGORY_MAP[service.category];
  const Icon = getIcon(meta.icon);
  const open = isOpen(service.hours);
  const lang = useLang();
  const displayName = lang === "bn" && service.nameBn ? service.nameBn : service.name;
  const priorityKey = service.priority === "critical" ? "priorityCritical" : service.priority === "high" ? "priorityHigh" : "priorityNormal";
  return /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-5xl px-4 py-10 sm:px-6", children: [
    /* @__PURE__ */ jsxs(Link, { to: "/directory", className: "inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground", children: [
      /* @__PURE__ */ jsx(ArrowLeft, { className: "h-4 w-4" }),
      " ",
      t("backToDirectory", lang)
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mt-6 grid gap-8 lg:grid-cols-[1.4fr_1fr]", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        service.photo && /* @__PURE__ */ jsx("div", { className: "mb-6 aspect-[16/9] overflow-hidden rounded-3xl border border-border shadow-soft", children: /* @__PURE__ */ jsx("img", { src: service.photo, alt: displayName, className: "h-full w-full object-cover" }) }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-4", children: [
          /* @__PURE__ */ jsx("span", { className: cn("grid h-16 w-16 shrink-0 place-items-center rounded-2xl", TONE_BG[meta.tone]), children: /* @__PURE__ */ jsx(Icon, { className: "h-7 w-7" }) }),
          /* @__PURE__ */ jsxs("div", { className: "flex-1", children: [
            /* @__PURE__ */ jsx("p", { className: "text-xs font-semibold uppercase tracking-wider text-trust", children: catLabel(meta, lang) }),
            /* @__PURE__ */ jsx("h1", { className: "mt-1 text-3xl font-bold leading-tight tracking-tight sm:text-4xl", children: displayName }),
            service.rating && /* @__PURE__ */ jsxs("div", { className: "mt-2 flex items-center gap-2 text-sm", children: [
              /* @__PURE__ */ jsx(Star, { className: "h-4 w-4 fill-warning text-warning" }),
              /* @__PURE__ */ jsx("span", { className: "font-semibold", children: service.rating.toFixed(1) }),
              /* @__PURE__ */ jsxs("span", { className: "text-muted-foreground", children: [
                "(",
                service.reviews ?? 0,
                " ",
                t("reviewsLabel", lang),
                ")"
              ] })
            ] })
          ] })
        ] }),
        service.description && /* @__PURE__ */ jsx("p", { className: "mt-5 text-muted-foreground", children: service.description }),
        /* @__PURE__ */ jsxs("div", { className: "mt-8 grid gap-3 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsx(InfoRow, { icon: MapPin, label: t("address", lang), value: `${service.address}, ${service.city}` }),
          /* @__PURE__ */ jsx(InfoRow, { icon: Clock, label: t("hours", lang), value: formatHours(service.hours), sub: open ? t("openNow", lang) : t("closedNow", lang), subTone: open ? "success" : "muted" }),
          service.email && /* @__PURE__ */ jsx(InfoRow, { icon: Mail, label: t("email", lang), value: service.email, href: `mailto:${service.email}` }),
          /* @__PURE__ */ jsx(InfoRow, { icon: ShieldAlert, label: t("priority", lang), value: t(priorityKey, lang) })
        ] })
      ] }),
      /* @__PURE__ */ jsx("aside", { className: "lg:sticky lg:top-24 lg:self-start", children: /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-6 shadow-lift", children: [
        /* @__PURE__ */ jsx("p", { className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground", children: t("phone", lang) }),
        /* @__PURE__ */ jsx("p", { className: "mt-1 text-3xl font-extrabold tracking-tight", children: service.phone }),
        /* @__PURE__ */ jsxs("a", { href: telHref(service.phone), className: "mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-emergency-grad px-5 py-4 text-base font-bold text-emergency-foreground shadow-emergency transition hover:scale-[1.02]", children: [
          /* @__PURE__ */ jsx(Phone, { className: "h-5 w-5" }),
          " ",
          t("callNow", lang)
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "mt-2 grid grid-cols-2 gap-2", children: [
          service.whatsapp && /* @__PURE__ */ jsxs("a", { href: waHref(service.whatsapp), target: "_blank", rel: "noreferrer", className: "flex items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm font-semibold transition hover:bg-accent", children: [
            /* @__PURE__ */ jsx(MessageCircle, { className: "h-4 w-4 text-success" }),
            " ",
            t("whatsapp", lang)
          ] }),
          /* @__PURE__ */ jsxs("a", { href: mapsDirHref(service), target: "_blank", rel: "noreferrer", className: cn("flex items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm font-semibold transition hover:bg-accent", !service.whatsapp && "col-span-2"), children: [
            /* @__PURE__ */ jsx(Navigation, { className: "h-4 w-4 text-trust" }),
            " ",
            t("directions", lang)
          ] })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "mt-5 aspect-[4/3] overflow-hidden rounded-2xl border border-border", children: /* @__PURE__ */ jsx(LeafletMap, { services: [service], center: {
          lat: service.lat,
          lng: service.lng
        }, zoom: 14 }) })
      ] }) })
    ] })
  ] });
}
function InfoRow({
  icon: Icon,
  label,
  value,
  sub,
  subTone,
  href,
  capitalize
}) {
  const content = /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-3 rounded-2xl border border-border bg-card p-4", children: [
    /* @__PURE__ */ jsx(Icon, { className: "mt-0.5 h-4 w-4 text-trust" }),
    /* @__PURE__ */ jsxs("div", { className: "min-w-0", children: [
      /* @__PURE__ */ jsx("p", { className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground", children: label }),
      /* @__PURE__ */ jsx("p", { className: cn("mt-0.5 truncate text-sm font-semibold", capitalize && "capitalize"), children: value }),
      sub && /* @__PURE__ */ jsx("p", { className: cn("mt-0.5 text-xs", subTone === "success" ? "text-success" : "text-muted-foreground"), children: sub })
    ] })
  ] });
  return href ? /* @__PURE__ */ jsx("a", { href, className: "block hover:opacity-90", children: content }) : content;
}
export {
  ServicePage as component
};
