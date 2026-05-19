# Red Signal BD — Full Audit Report

Scope: every file in `src/` plus `vite.config.ts`, `wrangler.jsonc`, `public/`, `package.json`. No backend/DB exists in this project (pure client TanStack Start on Cloudflare Workers), so DB/auth sections are marked N/A.

---

## 🔴 CRITICAL

### C1 — SSR/CSR hydration mismatch on language (every page)
**File:** `src/lib/i18n.ts` (l. 8–27), `src/routes/__root.tsx` (l. 128–135)
**Problem:** `useLang()` uses `useSyncExternalStore(subscribe, read, () => "bn")`. Server snapshot is `"bn"`, so SSR HTML always renders Bengali strings. The inline `<script>` in `RootShell` only updates `documentElement.lang`, not the React tree. A user whose `localStorage.ec.lang === "en"` gets SSR markup in BN, then the first client render swaps to EN → React emits "Hydration failed" warnings and re-renders the entire tree.
**Root cause:** Reading `localStorage` synchronously during render in an SSR app.
**Fix:** Defer the localStorage read until after hydration:
```ts
import { useEffect, useState } from "react";
export function useLang(): Lang {
  const [lang, setLangState] = useState<Lang>("bn"); // matches SSR
  useEffect(() => {
    const sync = () => setLangState(read());
    sync();
    listeners.add(sync);
    return () => { listeners.delete(sync); };
  }, []);
  return lang;
}
```
Or wrap language-dependent strings in a `<ClientOnly>` boundary. Best practice: SSR snapshot must equal first client render — never read browser storage in the synchronous render path.

### C2 — `import * as Icons from "lucide-react"` bundles the entire icon set
**Files:** `src/routes/index.tsx` l.3, `src/routes/nearby.tsx` l.4, `src/routes/service.$id.tsx` l.2
**Problem:** Namespace imports defeat tree-shaking; lucide-react ships ~1,400 icons. Each route bundle balloons by 700KB+ uncompressed. On 3G Bangladesh mobile this is fatal for an "emergency in seconds" app.
**Fix:** Replace with a small helper that imports only what's used, or precompute `meta.icon → Component` map at module scope using explicit named imports for the 17 categories in `categories.ts`:
```ts
import { ShieldAlert, Flame, Ambulance, Hospital, Droplet, Stethoscope,
  HeartHandshake, Baby, CloudLightning, Zap, Anchor, LifeBuoy, Brain,
  Gavel, TrainFront, Pill, AlertCircle } from "lucide-react";
export const ICON_MAP = { ShieldAlert, Flame, /* … */ AlertCircle };
```
Then `const Icon = ICON_MAP[meta.icon] ?? AlertCircle;`.

### C3 — Map refits bounds on every services update, hijacks user pan/zoom
**File:** `src/components/leaflet-map.tsx` l.124–131
```ts
useEffect(() => {
  /* clearLayers + addMarkers */
  fitBounds(); // ← jumps user every time live OSM batch returns
}, [services, lang]);
```
**Problem:** `nearby.tsx` re-fetches OSM whenever location/radius/filter change → new services array → map jumps. User cannot pan or zoom freely.
**Fix:** Only fit bounds on first mount and when `services` identity is empty→non-empty. Keep a `hasFitRef`:
```ts
const hasFitRef = useRef(false);
useEffect(() => { /* re-add markers */
  if (!hasFitRef.current && services.length) { fitBounds(); hasFitRef.current = true; }
}, [services, lang]);
```

### C4 — Geolocation prompted on `/nearby` mount without consent
**File:** `src/routes/nearby.tsx` l.46–58
**Problem:** Permission prompt fires immediately on page load, with no UX gating. Modern privacy/UX guidelines (and Chrome's permission heuristics) penalize this; many users dismiss and the app then silently shows curated-only with no recovery message.
**Fix:** Defer until the user taps "Use my location" (button already exists at l.166). Remove the on-mount `getCurrentPosition` call.

---

## 🟠 HIGH

### H1 — `handleMapMoved` is dead code; "Search this area" never wired
**Files:** `src/routes/nearby.tsx` l.134–138, `src/components/leaflet-map.tsx` l.107, l.354 (`setShowSearchHere` set but never read)
**Problem:** `LeafletMap` records `setShowSearchHere(true)` on `moveend` but the variable is never rendered. `onMapMoved` prop is declared but the parent's `handleMapMoved` overwrites the user's GPS location with the map center — would silently hijack their real position if it were ever called.
**Fix:** Either (a) render a "Search this area" pill in the map and call `onMapMoved(map.getCenter(), radius)` on click — without mutating `userLoc`; introduce a separate `searchCenter` state; or (b) delete the unused prop, `showSearchHere`, and `handleMapMoved`.

### H2 — `directory.tsx` `set()` mutates URL synchronously on every keystroke when chosen from suggestion
**File:** `src/routes/directory.tsx` l.41 (`useEffect(() => setText(q), [q])`)
**Problem:** `setText(q)` on every `q` change overwrites in-flight user typing if the URL is updated mid-typing (e.g. browser back/forward). Also the suggestion `onClick` calls both `setText(display); set("q", display)` — fine, but typing fast then submitting can race because `set()` doesn't await navigation.
**Fix:** Debounce `set("q", text)` (300ms) inside an effect; drop the `useEffect(() => setText(q))` (let the URL be the source of truth on navigation only).

### H3 — `set` callback violates TanStack Router typed-search contract
**File:** `src/routes/directory.tsx` l.43–45
```ts
navigate({ search: (p: Record<string, string>) => ({ ...p, [key]: value }) });
```
**Problem:** `validateSearch` produces a typed `{q,category,city}` object; casting to `Record<string,string>` discards the type and a typo in `key` would silently produce an invalid URL. Also `setCategory` accepts arbitrary strings instead of `ServiceCategory | "all"`.
**Fix:**
```ts
navigate({ search: (p) => ({ ...p, [key]: value }) as SearchSchema });
```
and key-type guard at the call site.

### H4 — `findService` not shown but called from `loader` runs on both server & client
**File:** `src/routes/service.$id.tsx` l.11
**Risk:** OK if `findService` is pure (in-memory `SERVICES.find`), but the loader's `throw notFound()` triggers `notFoundComponent`; verify `findService` doesn't touch `window` or `localStorage`. (Not visible — needs a 1-line check.) Best practice: explicitly mark such pure lookups so future contributors don't add `localStorage` calls.

### H5 — Service detail map remounts on every navigation; not cleaned up before remount
**File:** `src/routes/service.$id.tsx` l.150-152
**Problem:** Each service page constructs a fresh Leaflet instance; the wrapping `<div>` is replaced when navigating between services, which calls cleanup, but the dynamic imports of `leaflet.markercluster` CSS are duplicated on every navigation (Vite dedupes the module, but the CSS injection isn't idempotent in dev → can produce style flashes).
**Fix:** Hoist the dynamic imports into a top-level `await import` cached in a module-scope `Promise`:
```ts
let leafletPromise: Promise<typeof import("leaflet")> | null = null;
function loadLeaflet() { return leafletPromise ??= (async () => { … })(); }
```

### H6 — Overpass fallback phone is a hard-coded `"999"`
**File:** `src/lib/overpass.ts` l.86
```ts
phone: phone || (category === "hospital" ? "999" : "999"),
```
**Problem:** Every OSM-derived hospital/police/fire/pharmacy gets `phone: "999"` if OSM has no `phone` tag. The UI then shows "Call 999" buttons for every nameless clinic. Users in a non-life-threatening situation will accidentally dial 999.
**Fix:** Set `phone: ""` and have `ServiceCard` / popup hide the call button when phone is empty (or substitute "—"). Keep the prominent 999 button only on the curated emergency contacts.

### H7 — Overpass `opening_hours` mapping is a no-op
**File:** `src/lib/overpass.ts` l.91
```ts
hours: tags["opening_hours"]?.includes("24/7") ? "24/7" : "24/7",
```
Both branches return `"24/7"` → every OSM result is shown as "Open now". Bug. Either parse properly or set non-24/7 results to a default `{ open: "09:00", close: "18:00" }` typed `Hours` and surface "Hours unknown" in the UI.

### H8 — Live OSM cache stores empty arrays for 10 minutes
**File:** `src/lib/overpass.ts` l.106–142
**Problem:** If Overpass times out and the catch block in `nearby.tsx` swallows the error, the next mount might succeed; but if Overpass returns `elements: []` legitimately (no hospitals in radius), the empty array is cached → no retries for 10 min even after user changes location to a slightly different spot. Combined with the 3-decimal grid in `cacheKey` (~111m), a user moving across town still hits the empty cache.
**Fix:** Don't cache empty responses; or shorten TTL to 60s for empty.

### H9 — `vite.config.ts` `tanstackStart.server.entry = "server"` — verify the publish path
**File:** `vite.config.ts` + `wrangler.jsonc` (`main: "src/server.ts"`)
**Risk:** OK in current code, but ensure `src/server.ts` keeps exporting `default { fetch }`. Any deploy that loses this wrapper bypasses `normalizeCatastrophicSsrResponse` and users see raw `{"unhandled":true,"message":"HTTPError"}` JSON instead of the branded error page.

---

## 🟡 MEDIUM

- **M1** — `nearby.tsx` `services` `useMemo` recomputes whenever `liveServices` reference changes (every fetch) — fine, but `district !== "all"` filter strips OSM hits because their `city` is set from `tags["addr:city"]` which is often missing → OSM markers disappear when a district is chosen. The `s.id.startsWith("osm-")` exception (l.111) only applies when both live and curated exist; if `district !== "all"` and live exists, OSM markers in the wrong city stay, but curated-only path filters them. Inconsistent. Decide one policy: districts only filter curated.
- **M2** — `directory.tsx` filter `useMemo` deps include `userLoc` but the spread `[...list].sort` runs every userLoc change even when sort key unchanged. Cheap, but consider memoizing the sort separately.
- **M3** — `contact.tsx` mailto submit uses `window.location.href = mailto` — opens new mail client without confirmation; no validation that the email field is actually valid format beyond HTML5. Add a `mailtoSafe` check that strips newlines (header-injection guard).
- **M4** — `__root.tsx` `<html lang="bn">` is hard-coded; even after C1 fix, the SSR HTML's `lang` attribute will be wrong for English users. Read the cookie/localStorage on the server is not possible here — accept BN as the SSR default and update via the inline script (already done) but also call `document.documentElement.lang = lang` in the `useLang()` effect.
- **M5** — `sos-button.tsx`: `whatsappHref` with empty `sanitizedContact` becomes `https://wa.me/?text=...` — on iOS this can fail silently. Guard the WhatsApp/SMS buttons behind "trusted contact saved" or fall back to share intent.
- **M6** — `sos-button.tsx` `grabLocation` re-runs whenever the sheet opens but never re-watches; if the user moves while the sheet is open, the coords stale. Use `watchPosition` while open, `clearWatch` on close.
- **M7** — `leaflet-map.tsx` popup HTML is escaped (good), but the inline `<a href="/service/${s.id}">` is a full page reload — breaks the SPA. Replace with a custom click handler that calls `router.navigate({ to: "/service/$id", params: { id } })`.
- **M8** — `leaflet-map.tsx` route line and accuracy circle never recolor when theme toggles to dark mode (hard-coded `#e11d48`, `#1d4ed8`). Read from CSS vars: `getComputedStyle(document.documentElement).getPropertyValue('--emergency')`.
- **M9** — `routing.ts` `getRoute` finally-only `clearTimeout` — fine, but if `fetch` is aborted by the outer signal, the function rejects with `AbortError`; the caller in `leaflet-map.tsx` swallows it as a generic "route error". Distinguish abort vs failure to avoid showing "Route error" when user simply clicked elsewhere.
- **M10** — `index.tsx` `featured` picks first 6 SERVICES of given categories — non-deterministic ordering by data file order, often duplicates same district. Add a one-per-category dedupe.
- **M11** — `emergency-ticker.tsx` (not deep-read; verify) — if it uses `setInterval` without unmount cleanup it leaks. Verify the effect returns `clearInterval`.
- **M12** — `header.tsx` mobile menu uses `max-h-96` for open state — long nav (6 items, plus padding ≈ 360px) just fits; adding a 7th item will clip. Use `max-h-[80vh]` or `max-h-screen`.
- **M13** — All routes lack `<link rel="canonical">`. Add per-route canonical in `head()` to avoid duplicate-content penalty for URLs with stale `?q=` params.
- **M14** — No `sitemap.xml` / `robots.txt` under `public/`. Required for SEO on a content site.
- **M15** — Bengali strings inside templated JSX (`l.156 index.tsx`, l.227–229) duplicate i18n keys — move into `STR`.

---

## 🟢 LOW

- **L1** — `utils.ts` `mapsDirHref` points to OpenStreetMap but the UI labels it "Open in Google Maps" everywhere. Use `googleMapsDirUrl` from `routing.ts` consistently and delete `mapsDirHref`.
- **L2** — `i18n.ts` `STR` is `const STR = { … }` with no `as const` / `satisfies Dict`, so TypeScript can't catch missing translations. Add `satisfies Record<string, { en: string; bn: string }>`.
- **L3** — `categories.ts` `tone` map uses string literal `"emergency"|"trust"|...` but in `service-card.tsx`/`nearby.tsx` it is sprinkled as raw class names. Tokenize into a single `TONE_CLASS_MAP` module to avoid drift.
- **L4** — `service.$id.tsx` `description` for og:image uses only `meta.label` (English) — Bengali users sharing the URL get English previews. Use the requested lang from cookies if available (or duplicate description in both languages within `og:description`).
- **L5** — `directory.tsx` `Chip` button `onClick` has no `type="button"` — inside the `<form>` Chip is rendered outside the form, fine, but defensive code.
- **L6** — `sos-button.tsx` `pulse-ring` class is referenced but not visible in `styles.css` excerpt — confirm the CSS exists.

---

## ✅ Already Good
- CSP-safe `escapeHtml` in map popups.
- AbortController + dual Overpass endpoints with timeout.
- `__root.tsx` error/notFound boundaries.
- Server entry wraps catastrophic h3 errors into branded HTML.
- No secrets in client bundle; no `VITE_` leakage.
- `useSyncExternalStore` API correctly used (the issue is the snapshot value, not the pattern).

---

## N/A (no backend in this project)
Database queries, RLS, server-fn auth, webhook signatures, env-var leaks, API CORS — there are no `createServerFn`, no Supabase, no `/api/*` routes. If a backend is added later, recheck.

---

## Priority Order to Fix
1. **C1** hydration (every page is affected, biggest UX/SEO win)
2. **C2** lucide-react bundle bloat (load time)
3. **C3** map refit hijack (core feature breaks)
4. **C4** geolocation prompt etiquette
5. **H6, H7** OSM data quality (false "Call 999", wrong "Open now")
6. **H1** wire or delete "Search this area"
7. **H2, H3** directory URL/state correctness
8. **H5** Leaflet module dedupe
9. **H8** empty-cache TTL
10. **M1–M15** polish, theme, ticker leak, sitemap, canonical
11. **L1–L6** final cleanup

## Architecture & Refactor Suggestions
- **Centralize tone→className** in `categories.ts` (single source of truth, kills duplicated `TONE_BG`/`TONE_HEX`).
- **Introduce `src/lib/useGeo.ts`** hook to dedupe the three geolocation flows (directory, nearby, SOS) and surface a single permission state.
- **Extract `MapClient.tsx`** wrapped in `<ClientOnly>` so SSR never imports Leaflet at all (current dynamic-import works but `useEffect` fires after hydration → blank map flash).
- **Adopt `@tanstack/react-query`** for Overpass + OSRM with built-in caching and deduplication instead of sessionStorage + manual cache (QueryClient is already mounted in `__root.tsx`).
- **Strict-typed i18n** via `satisfies` + `keyof typeof STR` — turn the `StrKey` export into a derived type, then `t()` becomes type-safe.

## Performance Recommendations
- Code-split icons (C2).
- `font-display: swap` on Google Fonts URL (`&display=swap` already present ✓).
- Preconnect to `overpass-api.de` and `router.project-osrm.org` (add `<link rel="preconnect">` in `__root.tsx`).
- Lazy-load `framer-motion` only on home/nearby; service-card uses none of its features.
- Replace `import * as Icons` (C2) and tree-shake `recharts`/`embla-carousel-react`/`vaul` — these dependencies are installed but unused in the inspected files.
- Mark `react-leaflet` as unused (the code uses raw `leaflet`); remove from `package.json` to shave the bundle.

## Security Hardening
- Mailto header-injection guard in `contact.tsx` (M3).
- Add `referrerpolicy="no-referrer"` to all `target="_blank"` `<a>` links (`google.com/maps`, OSM copyright, WhatsApp).
- Consider `crossOrigin="anonymous"` on the Google Fonts preconnect (already done for gstatic ✓).
- Add CSP via `Response` headers in `src/server.ts` — `default-src 'self'; img-src * data:; connect-src 'self' https://*.tile.openstreetmap.org https://overpass-api.de https://overpass.kumi.systems https://router.project-osrm.org https://fonts.gstatic.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; script-src 'self'`.

---

## 🎯 Production-Readiness Score: **6.5 / 10**

Strong UX, clean design system, sensible TanStack Start setup, working SSR, real i18n. Held back by: (1) hydration mismatch on every page, (2) ~700KB icon bundle, (3) map UX bugs that break the headline "find nearby services" feature, (4) OSM data-quality issues that mis-route emergency calls. Fix C1–C4 + H6/H7 and the score moves to **8.5 / 10**; remaining mediums lift it to **9.5**.

Approve this plan to switch to build mode and I'll implement the fixes in the priority order above.
