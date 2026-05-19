import { Link } from "@tanstack/react-router";

import { useLang, t } from "@/lib/i18n";

export function Footer() {
  const lang = useLang();
  // quick tweak: keeping the header compact on smaller screens
  return (
    <footer className="border-t border-border bg-card/50">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 md:grid-cols-4">
        <div>
          <Link to="/" className="flex items-center gap-2 font-bold">
            <img src="/favicon.svg" alt="Red Signal" width={36} height={36} className="h-9 w-9 rounded-xl" />
            <span>Red<span className="text-emergency">Signal</span> <span className="text-xs text-muted-foreground">BD</span></span>
          </Link>
          <p className="mt-3 text-sm text-muted-foreground">{t("footerTagline", lang)}</p>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold">{t("explore", lang)}</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/directory" className="hover:text-foreground">{t("directory", lang)}</Link></li>
            <li><Link to="/nearby" className="hover:text-foreground">{t("nearby", lang)}</Link></li>
            <li><Link to="/safety-tips" className="hover:text-foreground">{t("safety", lang)}</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold">{t("bdHotlines", lang)}</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>{lang === "bn" ? "জাতীয় জরুরি" : "National Emergency"} — <a href="tel:999" className="text-trust font-semibold">999</a></li>
            <li>{lang === "bn" ? "অ্যাম্বুলেন্স" : "Ambulance"} — <a href="tel:1994999999" className="text-trust">1994-999999</a></li>
            <li>{lang === "bn" ? "নারী ও শিশু" : "Women & Child"} — <a href="tel:109" className="text-trust">109</a></li>
            <li>{lang === "bn" ? "দুর্নীতি দমন" : "Anti-Corruption"} — <a href="tel:106" className="text-trust">106</a></li>
            <li>{lang === "bn" ? "দুর্যোগ ব্যবস্থাপনা" : "Disaster Mgmt"} — <a href="tel:1090" className="text-trust">1090</a></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold">{t("disclaimer", lang)}</h4>
          <p className="text-sm text-muted-foreground">{t("disclaimerText", lang)}</p>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Red Signal Bangladesh
      </div>
    </footer>
  );
}
