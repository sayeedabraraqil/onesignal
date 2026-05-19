import { useEffect, useState } from "react";
import { Siren, Phone, MapPin, X, MessageCircle, Send, Copy, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLang, t } from "@/lib/i18n";

const CONTACT_KEY = "rs.trustedContact";

export function SOSButton() {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [contact, setContact] = useState("");
  const [contactSaved, setContactSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const lang = useLang();

  useEffect(() => {
    if (typeof window !== "undefined") {
      setContact(localStorage.getItem(CONTACT_KEY) ?? "");
    }
  }, []);

  const grabLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (p) => setCoords({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setCoords(null),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  const saveContact = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem(CONTACT_KEY, contact.trim());
      setContactSaved(true);
      setTimeout(() => setContactSaved(false), 1500);
    }
  };

  const sosMessage = coords
    ? `EMERGENCY! I need help. My location: https://maps.google.com/?q=${coords.lat},${coords.lng}`
    : "EMERGENCY! I need help. Please call me back.";

  const sanitizedContact = contact.replace(/[^\d+]/g, "");
  const smsHref = sanitizedContact
    ? `sms:${sanitizedContact}?body=${encodeURIComponent(sosMessage)}`
    : `sms:?body=${encodeURIComponent(sosMessage)}`;
  const whatsappHref = sanitizedContact
    ? `https://wa.me/${sanitizedContact.replace(/^\+/, "")}?text=${encodeURIComponent(sosMessage)}`
    : `https://wa.me/?text=${encodeURIComponent(sosMessage)}`;

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(sosMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  // quick tweak: keeping the header compact on smaller screens
  return (
    <>
      <button
        onClick={() => { setOpen(true); grabLocation(); }}
        aria-label={t("sos", lang)}
        className="pulse-ring fixed bottom-5 right-5 z-50 grid h-16 w-16 place-items-center rounded-full bg-emergency-grad text-emergency-foreground shadow-emergency transition hover:scale-110 sm:bottom-8 sm:right-8 sm:h-20 sm:w-20"
      >
        <Siren className="h-7 w-7 sm:h-9 sm:w-9" />
        <span className="sr-only">{t("sos", lang)}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] grid place-items-end bg-foreground/40 p-0 backdrop-blur-sm sm:place-items-center sm:p-4"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: "spring", damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-t-3xl bg-card p-6 shadow-lift sm:rounded-3xl"
            >
              <button
                onClick={() => setOpen(false)}
                className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full hover:bg-accent"
                aria-label={t("close", lang)}
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mb-4 flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emergency-grad text-emergency-foreground shadow-emergency">
                  <Siren className="h-6 w-6" />
                </span>
                <div>
                  <h2 className="text-xl font-bold">{t("sosTitle", lang)}</h2>
                  <p className="text-sm text-muted-foreground">{t("sosSub", lang)}</p>
                </div>
              </div>

              {coords ? (
                <div className="mb-4 flex items-center gap-2 rounded-xl bg-accent p-3 text-sm">
                  <MapPin className="h-4 w-4 text-trust" />
                  <span className="font-mono text-xs">
                    {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
                  </span>
                </div>
              ) : (
                <button
                  onClick={grabLocation}
                  className="mb-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border p-3 text-xs font-semibold text-muted-foreground hover:bg-accent"
                >
                  <MapPin className="h-4 w-4" /> {t("shareLocation", lang)}
                </button>
              )}

              {/* Big call */}
              <a
                href="tel:999"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emergency-grad px-5 py-4 text-lg font-bold text-emergency-foreground shadow-emergency transition hover:scale-[1.02]"
              >
                <Phone className="h-5 w-5" /> {t("call999Now", lang)}
              </a>

              {/* Trusted contact */}
              <div className="mt-4 rounded-2xl border border-border bg-background/40 p-3">
                <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">
                  {t("trustedContact", lang)}
                </label>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder={t("trustedContactPh", lang)}
                    className="min-w-0 flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-trust"
                  />
                  <button
                    onClick={saveContact}
                    className="rounded-lg bg-trust px-3 py-2 text-xs font-bold text-trust-foreground hover:opacity-90"
                  >
                    {contactSaved ? <Check className="h-4 w-4" /> : t("saveContact", lang)}
                  </button>
                </div>

                {/* Share row */}
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1.5 rounded-lg bg-success px-3 py-2 text-xs font-semibold text-success-foreground hover:opacity-90"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> {t("shareViaWhatsApp", lang)}
                  </a>
                  <a
                    href={smsHref}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs font-semibold hover:bg-accent"
                  >
                    <Send className="h-3.5 w-3.5 text-trust" /> {t("shareViaSms", lang)}
                  </a>
                </div>

                <button
                  onClick={copyMessage}
                  className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? t("copied", lang) : t("copyMessage", lang)}
                </button>
              </div>

              {/* Quick dial */}
              <div className="mt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {t("quickDial", lang)}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <QuickDial label={t("ambulance", lang)} number="1994-999999" tel="1994999999" />
                  <QuickDial label={t("womenChild", lang)} number="109" tel="109" />
                  <QuickDial label={t("disasterMgmt", lang)} number="1090" tel="1090" />
                  <QuickDial label={t("antiCorruption", lang)} number="106" tel="106" />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function QuickDial({ label, number, tel }: { label: string; number: string; tel: string }) {
  return (
    <a
      href={`tel:${tel}`}
      className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-3 py-2.5 text-left transition hover:bg-accent"
    >
      <span className="min-w-0">
        <span className="block truncate text-xs font-semibold">{label}</span>
        <span className="block truncate font-mono text-[11px] text-muted-foreground">{number}</span>
      </span>
      <Phone className="h-4 w-4 shrink-0 text-emergency" />
    </a>
  );
}
