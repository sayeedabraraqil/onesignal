import { jsxs, jsx } from "react/jsx-runtime";
import * as Icons from "lucide-react";
import { MapPin, Star, Phone, MessageCircle, Navigation } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { a as CATEGORY_MAP, j as isOpen, h as distanceKm, u as useLang, g as cn, d as catLabel, t, f as cityLabel, i as formatHours, k as telHref, w as waHref, m as mapsDirHref } from "./router-DQnymRK8.js";
const TONE = {
  emergency: "bg-emergency text-emergency-foreground",
  trust: "bg-trust text-trust-foreground",
  warning: "bg-warning text-warning-foreground",
  success: "bg-success text-success-foreground"
};
const PRIORITY = {
  critical: "bg-emergency/10 text-emergency border-emergency/30",
  high: "bg-warning/15 text-warning-foreground border-warning/30",
  normal: "bg-accent text-accent-foreground border-border"
};
function ServiceCard({
  service,
  userLoc
}) {
  const meta = CATEGORY_MAP[service.category];
  const Icon = Icons[meta.icon] ?? Icons.AlertCircle;
  const open = isOpen(service.hours);
  const dist = userLoc ? distanceKm(userLoc, service) : null;
  const lang = useLang();
  const displayName = lang === "bn" && service.nameBn ? service.nameBn : service.name;
  return /* @__PURE__ */ jsxs(
    motion.div,
    {
      whileHover: { y: -4 },
      transition: { type: "spring", stiffness: 300, damping: 20 },
      className: "group relative flex flex-col overflow-hidden rounded-3xl border border-border bg-card p-5 shadow-soft transition hover:shadow-lift",
      children: [
        /* @__PURE__ */ jsxs("div", { className: "mb-4 flex items-start justify-between gap-3", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
            /* @__PURE__ */ jsx("span", { className: cn("grid h-12 w-12 place-items-center rounded-2xl shadow-soft", TONE[meta.tone]), children: /* @__PURE__ */ jsx(Icon, { className: "h-6 w-6" }) }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("p", { className: "text-xs font-medium uppercase tracking-wider text-muted-foreground", children: catLabel(meta, lang) }),
              /* @__PURE__ */ jsx("h3", { className: "text-base font-bold leading-tight", children: /* @__PURE__ */ jsx(Link, { to: "/service/$id", params: { id: service.id }, className: "hover:text-trust", children: displayName }) })
            ] })
          ] }),
          /* @__PURE__ */ jsx(
            "span",
            {
              className: cn(
                "shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider",
                PRIORITY[service.priority]
              ),
              children: t(service.priority === "critical" ? "priorityCritical" : service.priority === "high" ? "priorityHigh" : "priorityNormal", lang)
            }
          )
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "space-y-1.5 text-sm text-muted-foreground", children: [
          /* @__PURE__ */ jsxs("p", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsx(MapPin, { className: "h-3.5 w-3.5 shrink-0" }),
            /* @__PURE__ */ jsxs("span", { className: "truncate", children: [
              service.address,
              ", ",
              cityLabel(service.city, lang)
            ] }),
            dist != null && /* @__PURE__ */ jsxs("span", { className: "ml-auto font-mono text-xs text-foreground", children: [
              dist.toFixed(1),
              " ",
              t("km", lang)
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
            /* @__PURE__ */ jsxs("span", { className: cn(
              "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium",
              open ? "bg-success/15 text-success" : "bg-muted text-muted-foreground"
            ), children: [
              /* @__PURE__ */ jsx("span", { className: cn("h-1.5 w-1.5 rounded-full", open ? "bg-success" : "bg-muted-foreground") }),
              open ? t("open", lang) : t("closed", lang)
            ] }),
            /* @__PURE__ */ jsx("span", { className: "text-xs", children: formatHours(service.hours) }),
            service.rating && /* @__PURE__ */ jsxs("span", { className: "ml-auto flex items-center gap-1 text-xs", children: [
              /* @__PURE__ */ jsx(Star, { className: "h-3 w-3 fill-warning text-warning" }),
              /* @__PURE__ */ jsx("span", { className: "font-semibold text-foreground", children: service.rating.toFixed(1) })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "mt-4 grid grid-cols-3 gap-2", children: [
          /* @__PURE__ */ jsxs(
            "a",
            {
              href: telHref(service.phone),
              className: "col-span-2 flex items-center justify-center gap-2 rounded-xl bg-emergency-grad px-3 py-2.5 text-sm font-semibold text-emergency-foreground shadow-soft transition hover:scale-[1.02]",
              children: [
                /* @__PURE__ */ jsx(Phone, { className: "h-4 w-4" }),
                " ",
                t("callPrefix", lang),
                " ",
                service.phone
              ]
            }
          ),
          service.whatsapp ? /* @__PURE__ */ jsx(
            "a",
            {
              href: waHref(service.whatsapp),
              target: "_blank",
              rel: "noreferrer",
              "aria-label": "WhatsApp",
              className: "flex items-center justify-center rounded-xl border border-border bg-card transition hover:bg-accent",
              children: /* @__PURE__ */ jsx(MessageCircle, { className: "h-4 w-4 text-success" })
            }
          ) : /* @__PURE__ */ jsx(
            "a",
            {
              href: mapsDirHref(service),
              target: "_blank",
              rel: "noreferrer",
              "aria-label": "Directions",
              className: "flex items-center justify-center rounded-xl border border-border bg-card transition hover:bg-accent",
              children: /* @__PURE__ */ jsx(Navigation, { className: "h-4 w-4 text-trust" })
            }
          )
        ] })
      ]
    }
  );
}
export {
  ServiceCard as S
};
