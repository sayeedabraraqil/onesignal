import { jsxs, jsx } from "react/jsx-runtime";
import { Link } from "@tanstack/react-router";
import { Siren, Zap, Heart, Globe } from "lucide-react";
import { u as useLang, t } from "./router-DQnymRK8.js";
import "@tanstack/react-query";
import "react";
import "clsx";
import "tailwind-merge";
import "framer-motion";
import "@tanstack/zod-adapter";
import "zod";
function AboutPage() {
  const lang = useLang();
  const features = [{
    icon: Siren,
    t: t("feat1Title", lang),
    d: t("feat1Desc", lang)
  }, {
    icon: Zap,
    t: t("feat2Title", lang),
    d: t("feat2Desc", lang)
  }, {
    icon: Heart,
    t: t("feat3Title", lang),
    d: t("feat3Desc", lang)
  }, {
    icon: Globe,
    t: t("feat4Title", lang),
    d: t("feat4Desc", lang)
  }];
  return /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-4xl px-4 py-16 sm:px-6", children: [
    /* @__PURE__ */ jsx("p", { className: "text-xs font-semibold uppercase tracking-wider text-trust", children: t("aboutEyebrow", lang) }),
    /* @__PURE__ */ jsx("h1", { className: "mt-1 text-4xl font-bold tracking-tight", children: t("aboutTitle", lang) }),
    /* @__PURE__ */ jsx("p", { className: "mt-4 max-w-2xl text-lg text-muted-foreground", children: t("aboutIntro", lang) }),
    /* @__PURE__ */ jsx("div", { className: "mt-12 grid gap-5 sm:grid-cols-2", children: features.map((f) => {
      const Icon = f.icon;
      return /* @__PURE__ */ jsxs("div", { className: "rounded-3xl border border-border bg-card p-6 shadow-soft", children: [
        /* @__PURE__ */ jsx("span", { className: "grid h-12 w-12 place-items-center rounded-2xl bg-trust-grad text-trust-foreground", children: /* @__PURE__ */ jsx(Icon, { className: "h-6 w-6" }) }),
        /* @__PURE__ */ jsx("h2", { className: "mt-4 text-lg font-bold", children: f.t }),
        /* @__PURE__ */ jsx("p", { className: "mt-1 text-sm text-muted-foreground", children: f.d })
      ] }, f.t);
    }) }),
    /* @__PURE__ */ jsxs("div", { className: "mt-12 rounded-3xl border border-border bg-card p-8", children: [
      /* @__PURE__ */ jsx("h2", { className: "text-xl font-bold", children: t("disclaimer", lang) }),
      /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: t("disclaimerLong", lang) }),
      /* @__PURE__ */ jsx(Link, { to: "/directory", className: "mt-4 inline-block rounded-full bg-trust px-5 py-2 text-sm font-semibold text-trust-foreground hover:scale-105 transition", children: t("browseDirectory", lang) })
    ] })
  ] });
}
export {
  AboutPage as component
};
