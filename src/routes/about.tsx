import { createFileRoute, Link } from "@tanstack/react-router";
import { Siren, Heart, Globe, Zap } from "lucide-react";
import { useLang, t } from "@/lib/i18n";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Red Signal" },
      { name: "description", content: "Why we built Red Signal: a fast, reliable directory for life-saving services." },
      { property: "og:title", content: "About — Red Signal Bangladesh" },
      { property: "og:description", content: "Built to save seconds when seconds matter." },
      { property: "og:url", content: "https://direct-assist-go.crafted.app/about" },
    ],
    links: [
      { rel: "canonical", href: "https://direct-assist-go.crafted.app/about" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const lang = useLang();
  const features = [
    { icon: Siren, t: t("feat1Title", lang), d: t("feat1Desc", lang) },
    { icon: Zap,   t: t("feat2Title", lang), d: t("feat2Desc", lang) },
    { icon: Heart, t: t("feat3Title", lang), d: t("feat3Desc", lang) },
    { icon: Globe, t: t("feat4Title", lang), d: t("feat4Desc", lang) },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-trust">{t("aboutEyebrow", lang)}</p>
      <h1 className="mt-1 text-4xl font-bold tracking-tight">{t("aboutTitle", lang)}</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{t("aboutIntro", lang)}</p>

      <div className="mt-12 grid gap-5 sm:grid-cols-2">
        {features.map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.t} className="rounded-3xl border border-border bg-card p-6 shadow-soft">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-trust-grad text-trust-foreground">
                <Icon className="h-6 w-6" />
              </span>
              <h2 className="mt-4 text-lg font-bold">{f.t}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{f.d}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-12 rounded-3xl border border-border bg-card p-8">
        <h2 className="text-xl font-bold">{t("disclaimer", lang)}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t("disclaimerLong", lang)}</p>
        <Link to="/directory" className="mt-4 inline-block rounded-full bg-trust px-5 py-2 text-sm font-semibold text-trust-foreground hover:scale-105 transition">
          {t("browseDirectory", lang)}
        </Link>
      </div>
    </div>
  );
}
