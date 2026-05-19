import { jsxs, jsx } from "react/jsx-runtime";
import { useState } from "react";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { u as useLang, t } from "./router-DQnymRK8.js";
import "@tanstack/react-query";
import "@tanstack/react-router";
import "clsx";
import "tailwind-merge";
import "framer-motion";
import "@tanstack/zod-adapter";
import "zod";
function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: ""
  });
  const lang = useLang();
  const mailto = `mailto:hello@emergencyconnect.bd?subject=${encodeURIComponent(`Message from ${form.name || "visitor"}`)}&body=${encodeURIComponent(form.message + "\n\n— " + form.name + " (" + form.email + ")")}`;
  return /* @__PURE__ */ jsxs("div", { className: "mx-auto max-w-5xl px-4 py-16 sm:px-6", children: [
    /* @__PURE__ */ jsx("p", { className: "text-xs font-semibold uppercase tracking-wider text-trust", children: t("contact", lang) }),
    /* @__PURE__ */ jsx("h1", { className: "mt-1 text-4xl font-bold tracking-tight", children: t("contactTitle", lang) }),
    /* @__PURE__ */ jsx("p", { className: "mt-3 max-w-xl text-muted-foreground", children: t("contactSub", lang) }),
    /* @__PURE__ */ jsxs("div", { className: "mt-10 grid gap-8 md:grid-cols-[1fr_1.4fr]", children: [
      /* @__PURE__ */ jsx("div", { className: "space-y-3", children: [{
        icon: Mail,
        label: t("email", lang),
        value: "hello@emergencyconnect.bd"
      }, {
        icon: Phone,
        label: t("hotline", lang),
        value: lang === "bn" ? "৯৯৯ (জাতীয় জরুরি)" : "999 (National Emergency)"
      }, {
        icon: MapPin,
        label: t("office", lang),
        value: lang === "bn" ? "ঢাকা, বাংলাদেশ" : "Dhaka, Bangladesh"
      }].map((c) => {
        const Icon = c.icon;
        return /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft", children: [
          /* @__PURE__ */ jsx("span", { className: "grid h-11 w-11 place-items-center rounded-xl bg-trust-grad text-trust-foreground", children: /* @__PURE__ */ jsx(Icon, { className: "h-5 w-5" }) }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("p", { className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground", children: c.label }),
            /* @__PURE__ */ jsx("p", { className: "text-sm font-semibold", children: c.value })
          ] })
        ] }, c.label);
      }) }),
      /* @__PURE__ */ jsxs("form", { onSubmit: (e) => {
        e.preventDefault();
        window.location.href = mailto;
      }, className: "rounded-3xl border border-border bg-card p-6 shadow-soft", children: [
        /* @__PURE__ */ jsxs("div", { className: "grid gap-4 sm:grid-cols-2", children: [
          /* @__PURE__ */ jsx(Field, { label: t("name", lang), children: /* @__PURE__ */ jsx("input", { required: true, value: form.name, onChange: (e) => setForm({
            ...form,
            name: e.target.value
          }), className: "w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-trust" }) }),
          /* @__PURE__ */ jsx(Field, { label: t("email", lang), children: /* @__PURE__ */ jsx("input", { required: true, type: "email", value: form.email, onChange: (e) => setForm({
            ...form,
            email: e.target.value
          }), className: "w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-trust" }) })
        ] }),
        /* @__PURE__ */ jsx(Field, { label: t("message", lang), className: "mt-4", children: /* @__PURE__ */ jsx("textarea", { required: true, rows: 5, value: form.message, onChange: (e) => setForm({
          ...form,
          message: e.target.value
        }), className: "w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-trust" }) }),
        /* @__PURE__ */ jsxs("button", { type: "submit", className: "mt-5 inline-flex items-center gap-2 rounded-full bg-trust px-6 py-3 text-sm font-semibold text-trust-foreground transition hover:scale-105", children: [
          /* @__PURE__ */ jsx(Send, { className: "h-4 w-4" }),
          " ",
          t("send", lang)
        ] })
      ] })
    ] })
  ] });
}
function Field({
  label,
  children,
  className
}) {
  return /* @__PURE__ */ jsxs("label", { className: `block ${className ?? ""}`, children: [
    /* @__PURE__ */ jsx("span", { className: "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground", children: label }),
    children
  ] });
}
export {
  ContactPage as component
};
