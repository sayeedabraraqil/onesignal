import { Link } from "@tanstack/react-router";
import { Menu, X, Languages } from "lucide-react";
import { useState } from "react";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";
import { useLang, setLang, t } from "@/lib/i18n";

export function Header() {
  const [open, setOpen] = useState(false);
  const lang = useLang();

  const navItems = [
    { to: "/", label: t("home", lang) },
    { to: "/directory", label: t("directory", lang) },
    { to: "/nearby", label: t("nearby", lang) },
    { to: "/safety-tips", label: t("safety", lang) },
    { to: "/about", label: t("about", lang) },
    { to: "/contact", label: t("contact", lang) },
  ] as const;

  // quick tweak: keeping the header compact on smaller screens
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
      {/* small BD-inspired accent */}
      <div className="flex h-1 w-full">
        <div className="flex-1 bg-[#006a4e]" />
        <div className="h-1 w-1 bg-[#f42a41]" />
        <div className="flex-1 bg-[#006a4e]" />
      </div>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-bold">
          <img
            src="/favicon.svg"
            alt="Red Signal"
            width={36}
            height={36}
            className="h-9 w-9 rounded-xl shadow-emergency"
          />
          <span className="text-lg tracking-tight">
            Red<span className="text-emergency">Signal</span>
            <span className="ml-1 text-xs font-medium text-muted-foreground">BD</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              activeProps={{ className: "bg-accent text-foreground" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setLang(lang === "en" ? "bn" : "en")}
            className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-2 text-xs font-bold transition hover:bg-accent"
            aria-label={t("toggleLanguage", lang)}
            title="English / বাংলা"
          >
            <Languages className="h-3.5 w-3.5" />
            {lang === "en" ? "বাংলা" : "EN"}
          </button>
          <a
            href="tel:999"
            className="hidden rounded-full bg-emergency-grad px-4 py-2 text-sm font-semibold text-emergency-foreground shadow-emergency transition hover:scale-105 sm:inline-flex"
          >
            {t("call999", lang)}
          </a>
          <ThemeToggle />
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label={t("menu", lang)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border lg:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div
        className={cn(
          "overflow-hidden border-t border-border bg-background lg:hidden",
          open ? "max-h-96" : "max-h-0",
          "transition-[max-height] duration-300",
        )}
      >
        <nav className="flex flex-col p-3">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              onClick={() => setOpen(false)}
              className="rounded-xl px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
              activeProps={{ className: "bg-accent text-foreground" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
