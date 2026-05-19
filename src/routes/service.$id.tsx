import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Phone, MessageCircle, Navigation, MapPin, Clock, Star, Mail, ArrowLeft, ShieldAlert } from "lucide-react";
import { getIcon } from "@/lib/icon-map";
import { findService } from "@/data/services";
import { CATEGORY_MAP, catLabel } from "@/lib/categories";
import { formatHours, isOpen, telHref, waHref, mapsDirHref, cn } from "@/lib/utils";
import { LeafletMap } from "@/components/leaflet-map";
import { useLang, t, type StrKey } from "@/lib/i18n";

export const Route = createFileRoute("/service/$id")({
  loader: ({ params }) => {
    const service = findService(params.id);
    if (!service) throw notFound();
    return { service };
  },
  head: ({ params, loaderData }) => ({
    meta: loaderData?.service
      ? [
          { title: `${loaderData.service.name} — Red Signal` },
          { name: "description", content: `Call ${loaderData.service.name} at ${loaderData.service.phone}. ${loaderData.service.address}, ${loaderData.service.city}.` },
          { property: "og:title", content: `${loaderData.service.name} — Red Signal Bangladesh` },
          { property: "og:description", content: `${CATEGORY_MAP[loaderData.service.category].label} — ${loaderData.service.address}` },
          { property: "og:url", content: `https://direct-assist-go.crafted.app/service/${params.id}` },
          ...(loaderData.service.photo ? [{ property: "og:image", content: loaderData.service.photo }] : []),
        ]
      : [],
    links: loaderData?.service
      ? [{ rel: "canonical", href: `https://direct-assist-go.crafted.app/service/${params.id}` }]
      : [],
  }),
  notFoundComponent: NotFoundView,
  errorComponent: ErrorView,
  component: ServicePage,
});

function NotFoundView() {
  const lang = useLang();
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">{t("serviceNotFound", lang)}</h1>
      <Link to="/directory" className="mt-4 inline-block text-trust">{t("backToDirectory", lang)}</Link>
    </div>
  );
}

function ErrorView({ error }: { error: Error }) {
  const lang = useLang();
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">{t("somethingWrong", lang)}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
      <Link to="/directory" className="mt-4 inline-block text-trust">{t("backToDirectory", lang)}</Link>
    </div>
  );
}

const TONE_BG: Record<string, string> = {
  emergency: "bg-emergency-grad text-emergency-foreground shadow-emergency",
  trust: "bg-trust-grad text-trust-foreground shadow-soft",
  warning: "bg-warning text-warning-foreground shadow-soft",
  success: "bg-success text-success-foreground shadow-soft",
};

function ServicePage() {
  const { service } = Route.useLoaderData() as { service: import("@/lib/types").Service };
  const meta = CATEGORY_MAP[service.category];
  const Icon = getIcon(meta.icon);
  const open = isOpen(service.hours);
  const lang = useLang();
  const displayName = lang === "bn" && service.nameBn ? service.nameBn : service.name;
  const priorityKey: StrKey =
    service.priority === "critical" ? "priorityCritical"
    : service.priority === "high" ? "priorityHigh"
    : "priorityNormal";

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link to="/directory" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> {t("backToDirectory", lang)}
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          {service.photo && (
            <div className="mb-6 aspect-[16/9] overflow-hidden rounded-3xl border border-border shadow-soft">
              <img src={service.photo} alt={displayName} className="h-full w-full object-cover" />
            </div>
          )}

          <div className="flex items-start gap-4">
            <span className={cn("grid h-16 w-16 shrink-0 place-items-center rounded-2xl", TONE_BG[meta.tone])}>
              <Icon className="h-7 w-7" />
            </span>
            <div className="flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-trust">{catLabel(meta, lang)}</p>
              <h1 className="mt-1 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{displayName}</h1>
              {service.rating && (
                <div className="mt-2 flex items-center gap-2 text-sm">
                  <Star className="h-4 w-4 fill-warning text-warning" />
                  <span className="font-semibold">{service.rating.toFixed(1)}</span>
                  <span className="text-muted-foreground">({service.reviews ?? 0} {t("reviewsLabel", lang)})</span>
                </div>
              )}
            </div>
          </div>

          {service.description && (
            <p className="mt-5 text-muted-foreground">{service.description}</p>
          )}

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <InfoRow icon={MapPin} label={t("address", lang)} value={`${service.address}, ${service.city}`} />
            <InfoRow icon={Clock} label={t("hours", lang)} value={formatHours(service.hours)} sub={open ? t("openNow", lang) : t("closedNow", lang)} subTone={open ? "success" : "muted"} />
            {service.email && <InfoRow icon={Mail} label={t("email", lang)} value={service.email} href={`mailto:${service.email}`} />}
            <InfoRow icon={ShieldAlert} label={t("priority", lang)} value={t(priorityKey, lang)} />
          </div>
        </div>

        {/* Action panel */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-lift">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t("phone", lang)}</p>
            <p className="mt-1 text-3xl font-extrabold tracking-tight">{service.phone}</p>

            <a
              href={telHref(service.phone)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-emergency-grad px-5 py-4 text-base font-bold text-emergency-foreground shadow-emergency transition hover:scale-[1.02]"
            >
              <Phone className="h-5 w-5" /> {t("callNow", lang)}
            </a>

            <div className="mt-2 grid grid-cols-2 gap-2">
              {service.whatsapp && (
                <a
                  href={waHref(service.whatsapp)}
                  target="_blank" rel="noreferrer"
                  className="flex items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm font-semibold transition hover:bg-accent"
                >
                  <MessageCircle className="h-4 w-4 text-success" /> {t("whatsapp", lang)}
                </a>
              )}
              <a
                href={mapsDirHref(service)}
                target="_blank" rel="noreferrer"
                className={cn(
                  "flex items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-sm font-semibold transition hover:bg-accent",
                  !service.whatsapp && "col-span-2",
                )}
              >
                <Navigation className="h-4 w-4 text-trust" /> {t("directions", lang)}
              </a>
            </div>

            <div className="mt-5 aspect-[4/3] overflow-hidden rounded-2xl border border-border">
              <LeafletMap services={[service]} center={{ lat: service.lat, lng: service.lng }} zoom={14} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function InfoRow({
  icon: Icon, label, value, sub, subTone, href, capitalize,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string; value: string; sub?: string; subTone?: "success" | "muted"; href?: string; capitalize?: boolean;
}) {
  const content = (
    <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
      <Icon className="mt-0.5 h-4 w-4 text-trust" />
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className={cn("mt-0.5 truncate text-sm font-semibold", capitalize && "capitalize")}>{value}</p>
        {sub && (
          <p className={cn("mt-0.5 text-xs", subTone === "success" ? "text-success" : "text-muted-foreground")}>{sub}</p>
        )}
      </div>
    </div>
  );
  return href ? <a href={href} className="block hover:opacity-90">{content}</a> : content;
}
