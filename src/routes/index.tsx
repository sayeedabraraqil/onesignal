import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Search, Phone, ArrowRight, Sparkles, ShieldCheck, Clock, MapPin, CloudRain } from "lucide-react";
import { getIcon } from "@/lib/icon-map";
import { useState } from "react";
import { CATEGORIES, CATEGORY_MAP, catLabel, catShort } from "@/lib/categories";
import { SERVICES } from "@/data/services";
import { ServiceCard } from "@/components/service-card";
import { EmergencyTicker } from "@/components/emergency-ticker";
import { cn } from "@/lib/utils";
import { useLang, t } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Red Signal Bangladesh — 999, hospitals & helplines" },
      { name: "description", content: "Find Bangladesh's emergency contacts in seconds — 999, ambulance 1994-999999, hospitals, blood banks, women & child helplines, disaster management." },
      { property: "og:title", content: "Red Signal Bangladesh — Find emergency services in seconds" },
      { property: "og:description", content: "Help is one tap away — across all 64 districts of Bangladesh." },
      { property: "og:url", content: "https://direct-assist-go.crafted.app/" },
    ],
    links: [
      { rel: "canonical", href: "https://direct-assist-go.crafted.app/" },
    ],
  }),
  component: HomePage,
});

const QUICK = ["police", "fire", "ambulance", "blood_bank", "hospital", "women_helpline"] as const;

const TONE_BG: Record<string, string> = {
  emergency: "bg-emergency text-emergency-foreground",
  trust: "bg-trust text-trust-foreground",
  warning: "bg-warning text-warning-foreground",
  success: "bg-success text-success-foreground",
};

function HomePage() {
  const navigate = useNavigate();
  const lang = useLang();
  const [q, setQ] = useState("");
  const featured = SERVICES.filter((s) => QUICK.includes(s.category as typeof QUICK[number]))
    .slice(0, 6);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/directory", search: { q, category: "all", city: "all" } });
  };

  return (
    <div>
      {/* HERO */}
      <section className="relative overflow-hidden bg-hero">
        <div className="blob h-72 w-72 -left-20 -top-10 bg-trust/40" />
        <div className="blob h-80 w-80 -right-16 top-20 bg-emergency/30" />

        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-3xl text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-4 py-1.5 text-xs font-semibold text-muted-foreground backdrop-blur">
              <span className="inline-flex overflow-hidden rounded-sm">
                <span className="h-3 w-2 bg-[#006a4e]" />
                <span className="h-3 w-2 bg-[#f42a41]" />
                <span className="h-3 w-2 bg-[#006a4e]" />
              </span>
              {lang === "bn" ? "বাংলাদেশের জন্য তৈরি" : "Built for Bangladesh"}
              <Sparkles className="h-3.5 w-3.5 text-trust" />
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
              {t("heroTitle1", lang)}
              <br />
              <span className="bg-gradient-to-r from-trust to-emergency bg-clip-text text-transparent">
                {t("heroTitle2", lang)}
              </span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
              {t("heroSub", lang)}
            </p>

            <form onSubmit={submit} className="mx-auto mt-8 max-w-xl">
              <div className="flex items-center gap-2 rounded-full border border-border bg-card p-2 shadow-soft">
                <div className="flex flex-1 items-center gap-2 px-3">
                  <Search className="h-5 w-5 text-muted-foreground" />
                  <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder={t("searchPlaceholder", lang)}
                    className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-trust px-5 py-3 text-sm font-semibold text-trust-foreground transition hover:scale-105"
                >
                  {t("search", lang)}
                </button>
              </div>
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              <a
                href="tel:999"
                className="inline-flex items-center gap-2 rounded-full bg-emergency-grad px-5 py-2.5 text-sm font-bold text-emergency-foreground shadow-emergency transition hover:scale-105"
              >
                <Phone className="h-4 w-4" /> {t("call999Now", lang)}
              </a>
              <Link
                to="/nearby"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold transition hover:bg-accent"
              >
                <MapPin className="h-4 w-4" /> {t("findNearMe", lang)}
              </Link>
            </div>
          </motion.div>

          {/* Quick categories chips */}
          <div className="mx-auto mt-12 grid max-w-4xl grid-cols-3 gap-3 sm:grid-cols-6">
            {QUICK.map((id, i) => {
              const meta = CATEGORY_MAP[id];
              const Icon = getIcon(meta.icon);
              return (
                <motion.div
                  key={id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.05 }}
                >
                  <Link
                    to="/directory"
                    search={{ q: "", category: id, city: "all" }}
                    className="group flex flex-col items-center gap-2 rounded-2xl border border-border bg-card/80 p-4 backdrop-blur transition hover:-translate-y-1 hover:shadow-lift"
                  >
                    <span className={cn("grid h-11 w-11 place-items-center rounded-xl shadow-soft transition group-hover:scale-110", TONE_BG[meta.tone])}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-semibold">{catShort(meta, lang)}</span>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      <EmergencyTicker />

      {/* MONSOON / CYCLONE BANNER */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-warning/30 bg-warning/10 p-6 shadow-soft sm:p-8">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-warning text-warning-foreground shadow-soft">
              <CloudRain className="h-7 w-7" />
            </span>
            <div className="flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-warning-foreground/80">
                {lang === "bn" ? "বাংলাদেশ আবহাওয়া সতর্কতা" : "Bangladesh Weather Alert"}
              </p>
              <h2 className="mt-1 text-xl font-bold sm:text-2xl">{t("monsoonTitle", lang)}</h2>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{t("monsoonText", lang)}</p>
            </div>
            <a
              href="tel:1090"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-emergency-grad px-5 py-2.5 text-sm font-bold text-emergency-foreground shadow-emergency hover:scale-105 transition"
            >
              <Phone className="h-4 w-4" /> {t("floodHotline", lang)} 1090
            </a>
          </div>
        </div>
      </section>

      {/* QUICK GRID */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-trust">{t("quickAccess", lang)}</p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight">{t("mostNeeded", lang)}</h2>
          </div>
          <Link to="/directory" className="inline-flex items-center gap-1 text-sm font-semibold text-trust hover:gap-2 transition-all">
            {t("viewFull", lang)} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((s) => (
            <ServiceCard key={s.id} service={s} />
          ))}
        </div>
      </section>

      {/* CATEGORY GRID */}
      <section className="border-t border-border bg-card/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-trust">{t("allCategories", lang)}</p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight">{t("everyEmergency", lang)}</h2>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {CATEGORIES.map((meta, i) => {
              const Icon = getIcon(meta.icon);
              return (
                <motion.div
                  key={meta.id}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.02 }}
                >
                  <Link
                    to="/directory"
                    search={{ q: "", category: meta.id, city: "all" }}
                    className="group flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-4 transition hover:-translate-y-1 hover:shadow-lift"
                  >
                    <span className={cn("grid h-12 w-12 place-items-center rounded-2xl transition group-hover:scale-110", TONE_BG[meta.tone])}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-center text-xs font-semibold leading-tight">{catLabel(meta, lang)}</span>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="mx-auto grid max-w-7xl gap-4 px-4 py-16 sm:grid-cols-3 sm:px-6">
        {[
          { icon: ShieldCheck, title: lang === "bn" ? "যাচাই করা যোগাযোগ" : "Verified Bangladesh contacts", desc: lang === "bn" ? "সরকারি ও স্বীকৃত উৎস থেকে নিয়মিত হালনাগাদ।" : "Sourced from Bangladesh Police, Fire Service & DGHS — regularly updated." },
          { icon: Clock, title: lang === "bn" ? "সর্বদা চালু" : "Always on", desc: lang === "bn" ? "২৪/৭ সেবা চিহ্নিত, সরাসরি খোলা/বন্ধ স্ট্যাটাস।" : "24/7 services highlighted, with live open/closed status." },
          { icon: MapPin, title: lang === "bn" ? "আপনার কাছে" : "Near you", desc: lang === "bn" ? "এক ক্লিকে নিকটতম সাহায্য খুঁজুন।" : "Find the closest help in your district with one-tap geolocation." },
        ].map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.title} className="rounded-3xl border border-border bg-card p-6 shadow-soft">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-trust-grad text-trust-foreground shadow-soft">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 text-lg font-bold">{f.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
