import * as Icons from "lucide-react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { CATEGORY_MAP, catLabel, cityLabel } from "@/lib/categories";
import { formatHours, isOpen, telHref, waHref, mapsDirHref, distanceKm, cn } from "@/lib/utils";
import type { Service } from "@/lib/types";
import { Phone, MessageCircle, Navigation, MapPin, Star } from "lucide-react";
import { useLang, t, type StrKey } from "@/lib/i18n";

const TONE: Record<string, string> = {
  emergency: "bg-emergency text-emergency-foreground",
  trust: "bg-trust text-trust-foreground",
  warning: "bg-warning text-warning-foreground",
  success: "bg-success text-success-foreground",
};

const PRIORITY: Record<string, string> = {
  critical: "bg-emergency/10 text-emergency border-emergency/30",
  high: "bg-warning/15 text-warning-foreground border-warning/30",
  normal: "bg-accent text-accent-foreground border-border",
};

export function ServiceCard({
  service,
  userLoc,
}: {
  service: Service;
  userLoc?: { lat: number; lng: number } | null;
}) {
  const meta = CATEGORY_MAP[service.category];
  const Icon = (Icons[meta.icon as keyof typeof Icons] as React.ComponentType<{ className?: string }>) ?? Icons.AlertCircle;
  const open = isOpen(service.hours);
  const dist = userLoc ? distanceKm(userLoc, service) : null;
  const lang = useLang();
  const displayName = lang === "bn" && service.nameBn ? service.nameBn : service.name;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-border bg-card p-5 shadow-soft transition hover:shadow-lift"
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className={cn("grid h-12 w-12 place-items-center rounded-2xl shadow-soft", TONE[meta.tone])}>
            <Icon className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{catLabel(meta, lang)}</p>
            <h3 className="text-base font-bold leading-tight">
              <Link to="/service/$id" params={{ id: service.id }} className="hover:text-trust">
                {displayName}
              </Link>
            </h3>
          </div>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider",
            PRIORITY[service.priority],
          )}
        >
          {t(((service.priority === "critical" ? "priorityCritical" : service.priority === "high" ? "priorityHigh" : "priorityNormal") as StrKey), lang)}
        </span>
      </div>

      <div className="space-y-1.5 text-sm text-muted-foreground">
        <p className="flex items-center gap-2">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{service.address}, {cityLabel(service.city, lang)}</span>
          {dist != null && <span className="ml-auto font-mono text-xs text-foreground">{dist.toFixed(1)} {t("km", lang)}</span>}
        </p>
        <div className="flex items-center gap-3">
          <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium",
            open ? "bg-success/15 text-success" : "bg-muted text-muted-foreground")}>
            <span className={cn("h-1.5 w-1.5 rounded-full", open ? "bg-success" : "bg-muted-foreground")} />
            {open ? t("open", lang) : t("closed", lang)}
          </span>
          <span className="text-xs">{formatHours(service.hours)}</span>
          {service.rating && (
            <span className="ml-auto flex items-center gap-1 text-xs">
              <Star className="h-3 w-3 fill-warning text-warning" />
              <span className="font-semibold text-foreground">{service.rating.toFixed(1)}</span>
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <a
          href={telHref(service.phone)}
          className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-emergency-grad px-3 py-2.5 text-sm font-semibold text-emergency-foreground shadow-soft transition hover:scale-[1.02]"
        >
          <Phone className="h-4 w-4" /> {t("callPrefix", lang)} {service.phone}
        </a>
        {service.whatsapp ? (
          <a
            href={waHref(service.whatsapp)}
            target="_blank"
            rel="noreferrer"
            aria-label="WhatsApp"
            className="flex items-center justify-center rounded-xl border border-border bg-card transition hover:bg-accent"
          >
            <MessageCircle className="h-4 w-4 text-success" />
          </a>
        ) : (
          <a
            href={mapsDirHref(service)}
            target="_blank"
            rel="noreferrer"
            aria-label="Directions"
            className="flex items-center justify-center rounded-xl border border-border bg-card transition hover:bg-accent"
          >
            <Navigation className="h-4 w-4 text-trust" />
          </a>
        )}
      </div>
    </motion.div>
  );
}
