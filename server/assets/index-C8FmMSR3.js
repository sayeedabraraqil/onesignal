import { jsx, jsxs } from "react/jsx-runtime";
import { useNavigate, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { AlertTriangle, Sparkles, Search, Phone, MapPin, CloudRain, ArrowRight, ShieldCheck, Clock } from "lucide-react";
import { g as getIcon } from "./icon-map-BjhPACAP.js";
import { useState } from "react";
import { u as useLang, t, S as SERVICES, a as CATEGORY_MAP, g as cn, e as catShort, C as CATEGORIES, d as catLabel } from "./router-DQnymRK8.js";
import { S as ServiceCard } from "./service-card-BzWBzcuN.js";
import "@tanstack/react-query";
import "clsx";
import "tailwind-merge";
import "@tanstack/zod-adapter";
import "zod";
const ALERTS = {
  en: [
    "Monsoon advisory: heavy rainfall expected across Dhaka, Chattogram & Sylhet — drive carefully.",
    "Cyclone preparedness: keep dry food, water and torchlight ready in coastal districts.",
    "Blood needed (B-) at Dhaka Medical College Hospital — call Quantum Foundation 01714-010103.",
    "Flood helpline 1090 — 24/7 free call from any Bangladesh mobile.",
    "Dial 999 for Police, Fire Service or Ambulance — toll-free across Bangladesh.",
    "Women & Child violence helpline 109 — free, confidential, 24/7."
  ],
  bn: [
    "বর্ষা সতর্কতা: ঢাকা, চট্টগ্রাম ও সিলেটে ভারী বৃষ্টিপাতের সম্ভাবনা — সাবধানে চলাচল করুন।",
    "ঘূর্ণিঝড় প্রস্তুতি: উপকূলীয় জেলাগুলোতে শুকনো খাবার, পানি ও টর্চলাইট প্রস্তুত রাখুন।",
    "ঢাকা মেডিকেল কলেজ হাসপাতালে B- রক্ত প্রয়োজন — কোয়ান্টাম ফাউন্ডেশন ০১৭১৪-০১০১০৩।",
    "বন্যা হেল্পলাইন ১০৯০ — যেকোনো বাংলাদেশি মোবাইল থেকে ২৪/৭ বিনামূল্যে কল।",
    "পুলিশ, ফায়ার সার্ভিস বা অ্যাম্বুলেন্সের জন্য ৯৯৯ ডায়াল করুন — সারা দেশে টোল-ফ্রি।",
    "নারী ও শিশু নির্যাতন হেল্পলাইন ১০৯ — বিনামূল্যে, গোপনীয়, ২৪/৭।"
  ]
};
function EmergencyTicker() {
  const lang = useLang();
  const items = [...ALERTS[lang], ...ALERTS[lang]];
  return /* @__PURE__ */ jsx("div", { className: "overflow-hidden border-y border-border bg-card/60", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto flex max-w-7xl items-stretch", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex shrink-0 items-center gap-2 bg-emergency-grad px-4 py-2 text-xs font-bold uppercase tracking-wider text-emergency-foreground", children: [
      /* @__PURE__ */ jsx(AlertTriangle, { className: "h-4 w-4" }),
      t("liveAlerts", lang)
    ] }),
    /* @__PURE__ */ jsx("div", { className: "relative flex-1 overflow-hidden", children: /* @__PURE__ */ jsx("div", { className: "marquee whitespace-nowrap py-2 text-sm text-muted-foreground", children: items.map((a, i) => /* @__PURE__ */ jsxs("span", { className: "mx-8 inline-flex items-center gap-2", children: [
      /* @__PURE__ */ jsx("span", { className: "h-1.5 w-1.5 rounded-full bg-emergency" }),
      a
    ] }, i)) }) })
  ] }) });
}
const QUICK = ["police", "fire", "ambulance", "blood_bank", "hospital", "women_helpline"];
const TONE_BG = {
  emergency: "bg-emergency text-emergency-foreground",
  trust: "bg-trust text-trust-foreground",
  warning: "bg-warning text-warning-foreground",
  success: "bg-success text-success-foreground"
};
function HomePage() {
  const navigate = useNavigate();
  const lang = useLang();
  const [q, setQ] = useState("");
  const featured = SERVICES.filter((s) => QUICK.includes(s.category)).slice(0, 6);
  const submit = (e) => {
    e.preventDefault();
    navigate({
      to: "/directory",
      search: {
        q,
        category: "all",
        city: "all"
      }
    });
  };
  return /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsxs("section", { className: "relative overflow-hidden bg-hero", children: [
      /* @__PURE__ */ jsx("div", { className: "blob h-72 w-72 -left-20 -top-10 bg-trust/40" }),
      /* @__PURE__ */ jsx("div", { className: "blob h-80 w-80 -right-16 top-20 bg-emergency/30" }),
      /* @__PURE__ */ jsxs("div", { className: "relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24", children: [
        /* @__PURE__ */ jsxs(motion.div, { initial: {
          opacity: 0,
          y: 20
        }, animate: {
          opacity: 1,
          y: 0
        }, transition: {
          duration: 0.5
        }, className: "mx-auto max-w-3xl text-center", children: [
          /* @__PURE__ */ jsxs("span", { className: "inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-4 py-1.5 text-xs font-semibold text-muted-foreground backdrop-blur", children: [
            /* @__PURE__ */ jsxs("span", { className: "inline-flex overflow-hidden rounded-sm", children: [
              /* @__PURE__ */ jsx("span", { className: "h-3 w-2 bg-[#006a4e]" }),
              /* @__PURE__ */ jsx("span", { className: "h-3 w-2 bg-[#f42a41]" }),
              /* @__PURE__ */ jsx("span", { className: "h-3 w-2 bg-[#006a4e]" })
            ] }),
            lang === "bn" ? "বাংলাদেশের জন্য তৈরি" : "Built for Bangladesh",
            /* @__PURE__ */ jsx(Sparkles, { className: "h-3.5 w-3.5 text-trust" })
          ] }),
          /* @__PURE__ */ jsxs("h1", { className: "mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl", children: [
            t("heroTitle1", lang),
            /* @__PURE__ */ jsx("br", {}),
            /* @__PURE__ */ jsx("span", { className: "bg-gradient-to-r from-trust to-emergency bg-clip-text text-transparent", children: t("heroTitle2", lang) })
          ] }),
          /* @__PURE__ */ jsx("p", { className: "mx-auto mt-5 max-w-xl text-base text-muted-foreground sm:text-lg", children: t("heroSub", lang) }),
          /* @__PURE__ */ jsx("form", { onSubmit: submit, className: "mx-auto mt-8 max-w-xl", children: /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 rounded-full border border-border bg-card p-2 shadow-soft", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex flex-1 items-center gap-2 px-3", children: [
              /* @__PURE__ */ jsx(Search, { className: "h-5 w-5 text-muted-foreground" }),
              /* @__PURE__ */ jsx("input", { value: q, onChange: (e) => setQ(e.target.value), placeholder: t("searchPlaceholder", lang), className: "w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground" })
            ] }),
            /* @__PURE__ */ jsx("button", { type: "submit", className: "rounded-full bg-trust px-5 py-3 text-sm font-semibold text-trust-foreground transition hover:scale-105", children: t("search", lang) })
          ] }) }),
          /* @__PURE__ */ jsxs("div", { className: "mt-6 flex flex-wrap items-center justify-center gap-2", children: [
            /* @__PURE__ */ jsxs("a", { href: "tel:999", className: "inline-flex items-center gap-2 rounded-full bg-emergency-grad px-5 py-2.5 text-sm font-bold text-emergency-foreground shadow-emergency transition hover:scale-105", children: [
              /* @__PURE__ */ jsx(Phone, { className: "h-4 w-4" }),
              " ",
              t("call999Now", lang)
            ] }),
            /* @__PURE__ */ jsxs(Link, { to: "/nearby", className: "inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold transition hover:bg-accent", children: [
              /* @__PURE__ */ jsx(MapPin, { className: "h-4 w-4" }),
              " ",
              t("findNearMe", lang)
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "mx-auto mt-12 grid max-w-4xl grid-cols-3 gap-3 sm:grid-cols-6", children: QUICK.map((id, i) => {
          const meta = CATEGORY_MAP[id];
          const Icon = getIcon(meta.icon);
          return /* @__PURE__ */ jsx(motion.div, { initial: {
            opacity: 0,
            y: 12
          }, animate: {
            opacity: 1,
            y: 0
          }, transition: {
            delay: 0.1 + i * 0.05
          }, children: /* @__PURE__ */ jsxs(Link, { to: "/directory", search: {
            q: "",
            category: id,
            city: "all"
          }, className: "group flex flex-col items-center gap-2 rounded-2xl border border-border bg-card/80 p-4 backdrop-blur transition hover:-translate-y-1 hover:shadow-lift", children: [
            /* @__PURE__ */ jsx("span", { className: cn("grid h-11 w-11 place-items-center rounded-xl shadow-soft transition group-hover:scale-110", TONE_BG[meta.tone]), children: /* @__PURE__ */ jsx(Icon, { className: "h-5 w-5" }) }),
            /* @__PURE__ */ jsx("span", { className: "text-xs font-semibold", children: catShort(meta, lang) })
          ] }) }, id);
        }) })
      ] })
    ] }),
    /* @__PURE__ */ jsx(EmergencyTicker, {}),
    /* @__PURE__ */ jsx("section", { className: "mx-auto max-w-7xl px-4 pt-10 sm:px-6", children: /* @__PURE__ */ jsx("div", { className: "relative overflow-hidden rounded-3xl border border-warning/30 bg-warning/10 p-6 shadow-soft sm:p-8", children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-start gap-4 sm:flex-row sm:items-center", children: [
      /* @__PURE__ */ jsx("span", { className: "grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-warning text-warning-foreground shadow-soft", children: /* @__PURE__ */ jsx(CloudRain, { className: "h-7 w-7" }) }),
      /* @__PURE__ */ jsxs("div", { className: "flex-1", children: [
        /* @__PURE__ */ jsx("p", { className: "text-xs font-semibold uppercase tracking-wider text-warning-foreground/80", children: lang === "bn" ? "বাংলাদেশ আবহাওয়া সতর্কতা" : "Bangladesh Weather Alert" }),
        /* @__PURE__ */ jsx("h2", { className: "mt-1 text-xl font-bold sm:text-2xl", children: t("monsoonTitle", lang) }),
        /* @__PURE__ */ jsx("p", { className: "mt-1 max-w-2xl text-sm text-muted-foreground", children: t("monsoonText", lang) })
      ] }),
      /* @__PURE__ */ jsxs("a", { href: "tel:1090", className: "inline-flex shrink-0 items-center gap-2 rounded-full bg-emergency-grad px-5 py-2.5 text-sm font-bold text-emergency-foreground shadow-emergency hover:scale-105 transition", children: [
        /* @__PURE__ */ jsx(Phone, { className: "h-4 w-4" }),
        " ",
        t("floodHotline", lang),
        " 1090"
      ] })
    ] }) }) }),
    /* @__PURE__ */ jsxs("section", { className: "mx-auto max-w-7xl px-4 py-16 sm:px-6", children: [
      /* @__PURE__ */ jsxs("div", { className: "mb-8 flex flex-wrap items-end justify-between gap-3", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("p", { className: "text-xs font-semibold uppercase tracking-wider text-trust", children: t("quickAccess", lang) }),
          /* @__PURE__ */ jsx("h2", { className: "mt-1 text-3xl font-bold tracking-tight", children: t("mostNeeded", lang) })
        ] }),
        /* @__PURE__ */ jsxs(Link, { to: "/directory", className: "inline-flex items-center gap-1 text-sm font-semibold text-trust hover:gap-2 transition-all", children: [
          t("viewFull", lang),
          " ",
          /* @__PURE__ */ jsx(ArrowRight, { className: "h-4 w-4" })
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3", children: featured.map((s) => /* @__PURE__ */ jsx(ServiceCard, { service: s }, s.id)) })
    ] }),
    /* @__PURE__ */ jsx("section", { className: "border-t border-border bg-card/40 py-16", children: /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-7xl px-4 sm:px-6", children: [
      /* @__PURE__ */ jsxs("div", { className: "mb-8 text-center", children: [
        /* @__PURE__ */ jsx("p", { className: "text-xs font-semibold uppercase tracking-wider text-trust", children: t("allCategories", lang) }),
        /* @__PURE__ */ jsx("h2", { className: "mt-1 text-3xl font-bold tracking-tight", children: t("everyEmergency", lang) })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6", children: CATEGORIES.map((meta, i) => {
        const Icon = getIcon(meta.icon);
        return /* @__PURE__ */ jsx(motion.div, { initial: {
          opacity: 0,
          y: 10
        }, whileInView: {
          opacity: 1,
          y: 0
        }, viewport: {
          once: true
        }, transition: {
          delay: i * 0.02
        }, children: /* @__PURE__ */ jsxs(Link, { to: "/directory", search: {
          q: "",
          category: meta.id,
          city: "all"
        }, className: "group flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-4 transition hover:-translate-y-1 hover:shadow-lift", children: [
          /* @__PURE__ */ jsx("span", { className: cn("grid h-12 w-12 place-items-center rounded-2xl transition group-hover:scale-110", TONE_BG[meta.tone]), children: /* @__PURE__ */ jsx(Icon, { className: "h-5 w-5" }) }),
          /* @__PURE__ */ jsx("span", { className: "text-center text-xs font-semibold leading-tight", children: catLabel(meta, lang) })
        ] }) }, meta.id);
      }) })
    ] }) }),
    /* @__PURE__ */ jsx("section", { className: "mx-auto grid max-w-7xl gap-4 px-4 py-16 sm:grid-cols-3 sm:px-6", children: [{
      icon: ShieldCheck,
      title: lang === "bn" ? "যাচাই করা যোগাযোগ" : "Verified Bangladesh contacts",
      desc: lang === "bn" ? "সরকারি ও স্বীকৃত উৎস থেকে নিয়মিত হালনাগাদ।" : "Sourced from Bangladesh Police, Fire Service & DGHS — regularly updated."
    }, {
      icon: Clock,
      title: lang === "bn" ? "সর্বদা চালু" : "Always on",
      desc: lang === "bn" ? "২৪/৭ সেবা চিহ্নিত, সরাসরি খোলা/বন্ধ স্ট্যাটাস।" : "24/7 services highlighted, with live open/closed status."
    }, {
      icon: MapPin,
      title: lang === "bn" ? "আপনার কাছে" : "Near you",
      desc: lang === "bn" ? "এক ক্লিকে নিকটতম সাহায্য খুঁজুন।" : "Find the closest help in your district with one-tap geolocation."
    }].map((f) => {
      const Icon = f.icon;
      return /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-6 shadow-soft", children: [
        /* @__PURE__ */ jsx("span", { className: "grid h-12 w-12 place-items-center rounded-2xl bg-trust-grad text-trust-foreground shadow-soft", children: /* @__PURE__ */ jsx(Icon, { className: "h-6 w-6" }) }),
        /* @__PURE__ */ jsx("h3", { className: "mt-4 text-lg font-bold", children: f.title }),
        /* @__PURE__ */ jsx("p", { className: "mt-1 text-sm text-muted-foreground", children: f.desc })
      ] }, f.title);
    }) })
  ] });
}
export {
  HomePage as component
};
