import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, Phone, MapPin, Send } from "lucide-react";
import { useLang, t } from "@/lib/i18n";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Red Signal" },
      { name: "description", content: "Get in touch with the Red Signal team for feedback, partnerships, or support. We're here to help improve emergency access across Bangladesh." },
      { property: "og:title", content: "Contact — Red Signal Bangladesh" },
      { property: "og:description", content: "We'd love to hear from you." },
      { property: "og:url", content: "https://direct-assist-go.crafted.app/contact" },
    ],
    links: [
      { rel: "canonical", href: "https://direct-assist-go.crafted.app/contact" },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const lang = useLang();
  const mailto = `mailto:hello@emergencyconnect.bd?subject=${encodeURIComponent(`Message from ${form.name || "visitor"}`)}&body=${encodeURIComponent(form.message + "\n\n— " + form.name + " (" + form.email + ")")}`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-trust">{t("contact", lang)}</p>
      <h1 className="mt-1 text-4xl font-bold tracking-tight">{t("contactTitle", lang)}</h1>
      <p className="mt-3 max-w-xl text-muted-foreground">{t("contactSub", lang)}</p>

      <div className="mt-10 grid gap-8 md:grid-cols-[1fr_1.4fr]">
        <div className="space-y-3">
          {[
            { icon: Mail,  label: t("email", lang),   value: "hello@emergencyconnect.bd" },
            { icon: Phone, label: t("hotline", lang), value: lang === "bn" ? "৯৯৯ (জাতীয় জরুরি)" : "999 (National Emergency)" },
            { icon: MapPin,label: t("office", lang),  value: lang === "bn" ? "ঢাকা, বাংলাদেশ" : "Dhaka, Bangladesh" },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.label} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-trust-grad text-trust-foreground">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{c.label}</p>
                  <p className="text-sm font-semibold">{c.value}</p>
                </div>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); window.location.href = mailto; }}
          className="rounded-3xl border border-border bg-card p-6 shadow-soft"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t("name", lang)}>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-trust" />
            </Field>
            <Field label={t("email", lang)}>
              <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-trust" />
            </Field>
          </div>
          <Field label={t("message", lang)} className="mt-4">
            <textarea required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-trust" />
          </Field>
          <button type="submit" className="mt-5 inline-flex items-center gap-2 rounded-full bg-trust px-6 py-3 text-sm font-semibold text-trust-foreground transition hover:scale-105">
            <Send className="h-4 w-4" /> {t("send", lang)}
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className ?? ""}`}>
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
