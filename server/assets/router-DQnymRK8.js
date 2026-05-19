import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { Link, createRootRouteWithContext, useRouter, Outlet, HeadContent, Scripts, createFileRoute, lazyRouteComponent, notFound, createRouter } from "@tanstack/react-router";
import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import { Sun, Moon, Languages, X, Menu, Siren, MapPin, Phone, Check, MessageCircle, Send, Copy } from "lucide-react";
import { useState, useEffect } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, motion } from "framer-motion";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
function cn(...inputs) {
  return twMerge(clsx(inputs));
}
function isOpen(hours, now = /* @__PURE__ */ new Date()) {
  if (hours === "24/7") return true;
  const [oh, om] = hours.open.split(":").map(Number);
  const [ch, cm] = hours.close.split(":").map(Number);
  const cur = now.getHours() * 60 + now.getMinutes();
  const o = oh * 60 + om;
  const c = ch * 60 + cm;
  return c > o ? cur >= o && cur <= c : cur >= o || cur <= c;
}
function formatHours(hours) {
  if (hours === "24/7") return "Open 24/7";
  return `${hours.open} – ${hours.close}`;
}
function distanceKm(a, b) {
  const R = 6371;
  const dLat = (b.lat - a.lat) * Math.PI / 180;
  const dLng = (b.lng - a.lng) * Math.PI / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
function telHref(phone) {
  return `tel:${phone.replace(/\s+/g, "")}`;
}
function waHref(phone, msg = "Emergency: I need help.") {
  const num = phone.replace(/[^\d]/g, "");
  return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
}
function mapsDirHref(s) {
  return `https://www.openstreetmap.org/directions?from=&to=${s.lat},${s.lng}`;
}
function ThemeToggle({ className }) {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const stored = localStorage.getItem("ec-theme");
    const prefers = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = stored ? stored === "dark" : prefers;
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("ec-theme", next ? "dark" : "light");
  };
  return /* @__PURE__ */ jsx(
    "button",
    {
      onClick: toggle,
      "aria-label": "Toggle dark mode / ডার্ক মোড টগল",
      className: cn(
        "inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:bg-accent",
        className
      ),
      children: dark ? /* @__PURE__ */ jsx(Sun, { className: "h-4 w-4" }) : /* @__PURE__ */ jsx(Moon, { className: "h-4 w-4" })
    }
  );
}
const KEY = "ec.lang";
const listeners = /* @__PURE__ */ new Set();
function read() {
  if (typeof window === "undefined") return "bn";
  return localStorage.getItem(KEY) || "bn";
}
function setLang(l) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, l);
  document.documentElement.lang = l;
  listeners.forEach((fn) => fn());
}
function useLang() {
  const [lang, setLangState] = useState("bn");
  useEffect(() => {
    const sync = () => setLangState(read());
    sync();
    listeners.add(sync);
    return () => {
      listeners.delete(sync);
    };
  }, []);
  return lang;
}
const STR = {
  // nav
  home: { en: "Home", bn: "হোম" },
  directory: { en: "Directory", bn: "ডিরেক্টরি" },
  nearby: { en: "Nearby", bn: "নিকটস্থ সেবা" },
  safety: { en: "Safety Tips", bn: "নিরাপত্তা টিপস" },
  about: { en: "About", bn: "পরিচিতি" },
  contact: { en: "Contact", bn: "যোগাযোগ" },
  call999: { en: "Call 999", bn: "৯৯৯ কল করুন" },
  // hero
  heroBadge: { en: "Built for Bangladesh", bn: "বাংলাদেশের জন্য তৈরি" },
  heroTitle1: { en: "Emergency help,", bn: "জরুরি সহায়তা," },
  heroTitle2: { en: "one tap away.", bn: "এক ছোঁয়ায়।" },
  heroSub: {
    en: "Find police, fire, ambulance, hospitals, blood banks and more across Bangladesh — instantly.",
    bn: "বাংলাদেশজুড়ে পুলিশ, ফায়ার সার্ভিস, অ্যাম্বুলেন্স, হাসপাতাল, ব্লাড ব্যাংক — এক ক্লিকে।"
  },
  searchPlaceholder: { en: "Search hospital, police, blood bank…", bn: "হাসপাতাল, পুলিশ, ব্লাড ব্যাংক খুঁজুন…" },
  search: { en: "Search", bn: "খুঁজুন" },
  callNow: { en: "Call now", bn: "এখনই কল করুন" },
  call999Now: { en: "Call 999 now", bn: "এখনই ৯৯৯ কল করুন" },
  findNearMe: { en: "Find Near Me", bn: "কাছাকাছি খুঁজুন" },
  quickAccess: { en: "Quick access", bn: "দ্রুত সেবা" },
  mostNeeded: { en: "Most needed services", bn: "সবচেয়ে প্রয়োজনীয় সেবা" },
  viewFull: { en: "View full directory", bn: "সম্পূর্ণ ডিরেক্টরি দেখুন" },
  allCategories: { en: "All categories", bn: "সব ক্যাটাগরি" },
  everyEmergency: { en: "Every emergency, one place", bn: "সব জরুরি সেবা — এক জায়গায়" },
  emergencyContacts: { en: "Emergency Contacts", bn: "জরুরি যোগাযোগ" },
  liveAlerts: { en: "Live Alerts", bn: "তাৎক্ষণিক সতর্কতা" },
  // banners
  monsoonTitle: { en: "Monsoon & Cyclone Alert", bn: "বর্ষা ও ঘূর্ণিঝড় সতর্কতা" },
  monsoonText: {
    en: "Stay alert during monsoon. Follow Bangladesh Meteorological Department updates and keep emergency numbers handy.",
    bn: "বর্ষায় সতর্ক থাকুন। আবহাওয়া অধিদপ্তরের আপডেট অনুসরণ করুন এবং জরুরি নম্বরগুলো হাতের কাছে রাখুন।"
  },
  floodHotline: { en: "Disaster hotline", bn: "দুর্যোগ হটলাইন" },
  disasterAlerts: { en: "Disaster Alerts", bn: "দুর্যোগ সতর্কতা" },
  // directory
  dirTitle: { en: "All emergency services", bn: "সব জরুরি সেবা" },
  dirSub: { en: "Search by name or filter by category and district. Tap a card to call instantly.", bn: "নাম দিয়ে খুঁজুন অথবা ক্যাটাগরি ও জেলা অনুযায়ী ফিল্টার করুন। কার্ডে ট্যাপ করেই সরাসরি কল।" },
  dirSearchPh: { en: "Search services, hospitals, helplines…", bn: "সেবা, হাসপাতাল, হেল্পলাইন খুঁজুন…" },
  allDistricts: { en: "All districts", bn: "সব জেলা" },
  nearMe: { en: "Near me", bn: "আমার কাছে" },
  sortedByDistance: { en: "Sorted by distance", bn: "দূরত্ব অনুযায়ী সাজানো" },
  result: { en: "result", bn: "ফলাফল" },
  results: { en: "results", bn: "ফলাফল" },
  noMatch: { en: "No services match your filters.", bn: "কোনো সেবা পাওয়া যায়নি।" },
  tryClear: { en: "Try clearing filters or searching a different term.", bn: "ফিল্টার মুছে দেখুন বা অন্য কিছু লিখে খুঁজুন।" },
  // nearby
  nearbyTitle: { en: "Emergency services around you", bn: "আপনার আশেপাশের জরুরি সেবা" },
  nearbySub: { en: "Interactive map powered by OpenStreetMap. Tap a marker for details, call, or get directions.", bn: "ওপেনস্ট্রিটম্যাপ চালিত ইন্টারঅ্যাক্টিভ মানচিত্র। মার্কারে ট্যাপ করে বিস্তারিত দেখুন, কল করুন বা পথ নির্দেশনা পান।" },
  district: { en: "District", bn: "জেলা" },
  allBangladesh: { en: "All Bangladesh", bn: "সারা বাংলাদেশ" },
  useMyLocation: { en: "Use my location", bn: "আমার অবস্থান ব্যবহার করুন" },
  lockedToYou: { en: "Locked to you", bn: "আপনার অবস্থানে লক করা" },
  call: { en: "Call", bn: "কল" },
  route: { en: "Route", bn: "পথ" },
  details: { en: "Details", bn: "বিস্তারিত" },
  open: { en: "Open", bn: "খোলা" },
  closed: { en: "Closed", bn: "বন্ধ" },
  // SOS
  sos: { en: "SOS", bn: "এসওএস" },
  sosTitle: { en: "SOS — Need help?", bn: "এসওএস — সাহায্য দরকার?" },
  sosSub: { en: "One tap to reach emergency services.", bn: "এক ট্যাপে জরুরি সেবায় পৌঁছান।" },
  broadcastSms: { en: "Broadcast SOS via SMS", bn: "SMS-এর মাধ্যমে এসওএস পাঠান" },
  withLocation: { en: "with location", bn: "অবস্থান সহ" },
  // footer
  footerTagline: { en: "Bangladesh's lifesaving directory of emergency services. Always one tap away.", bn: "বাংলাদেশের জীবন রক্ষাকারী জরুরি সেবার ডিরেক্টরি। সব সময় এক ট্যাপ দূরে।" },
  explore: { en: "Explore", bn: "অন্বেষণ" },
  bdHotlines: { en: "Bangladesh hotlines", bn: "বাংলাদেশ হটলাইন" },
  disclaimer: { en: "Disclaimer", bn: "দাবিত্যাগ" },
  disclaimerText: {
    en: "Numbers and addresses are compiled from public Bangladesh government sources. Always verify before use in a real emergency — dial 999.",
    bn: "নম্বর ও ঠিকানাগুলো বাংলাদেশ সরকারের প্রকাশ্য তথ্যসূত্র থেকে সংগৃহীত। প্রকৃত জরুরি অবস্থায় ব্যবহারের আগে যাচাই করুন — ৯৯৯ ডায়াল করুন।"
  },
  // about / contact
  aboutTitle: { en: "About Red Signal Bangladesh", bn: "Red Signal Bangladesh সম্পর্কে" },
  contactTitle: { en: "Let's talk.", bn: "আসুন কথা বলি।" },
  contactSub: { en: "Suggestions, partnerships, or new emergency contacts to add — we'd love to hear from you.", bn: "পরামর্শ, সহযোগিতা, বা নতুন জরুরি নম্বর যোগ করতে — আমরা আপনার কথা শুনতে চাই।" },
  name: { en: "Name", bn: "নাম" },
  email: { en: "Email", bn: "ইমেইল" },
  message: { en: "Message", bn: "বার্তা" },
  send: { en: "Send message", bn: "বার্তা পাঠান" },
  hotline: { en: "Hotline", bn: "হটলাইন" },
  office: { en: "Office", bn: "অফিস" },
  realEmergency: { en: "In a real emergency in Bangladesh, dial now.", bn: "প্রকৃত জরুরি অবস্থায় এখনই ডায়াল করুন।" },
  trustVerified: { en: "Verified Bangladesh contacts", bn: "যাচাই করা বাংলাদেশি যোগাযোগ" },
  trustVerifiedDesc: { en: "Sourced from Bangladesh Police, Fire Service & DGHS — regularly updated.", bn: "বাংলাদেশ পুলিশ, ফায়ার সার্ভিস ও DGHS থেকে নিয়মিত হালনাগাদ।" },
  trustAlways: { en: "Always on", bn: "সর্বদা চালু" },
  trustAlwaysDesc: { en: "24/7 services highlighted, with live open/closed status.", bn: "২৪/৭ সেবা চিহ্নিত, সরাসরি খোলা/বন্ধ স্ট্যাটাস সহ।" },
  trustNear: { en: "Near you", bn: "আপনার কাছে" },
  trustNearDesc: { en: "Find the closest help in your district with one-tap geolocation.", bn: "এক ট্যাপে আপনার জেলার নিকটতম সাহায্য খুঁজুন।" },
  // service detail
  serviceNotFound: { en: "Service not found", bn: "সেবা পাওয়া যায়নি" },
  backToDirectory: { en: "Back to directory", bn: "ডিরেক্টরিতে ফিরে যান" },
  somethingWrong: { en: "Something went wrong", bn: "কিছু একটা সমস্যা হয়েছে" },
  phone: { en: "Phone", bn: "ফোন" },
  address: { en: "Address", bn: "ঠিকানা" },
  hours: { en: "Hours", bn: "সময়সূচি" },
  openNow: { en: "Open now", bn: "এখন খোলা" },
  closedNow: { en: "Closed", bn: "বন্ধ" },
  priority: { en: "Priority", bn: "অগ্রাধিকার" },
  reviewsLabel: { en: "reviews", bn: "রিভিউ" },
  whatsapp: { en: "WhatsApp", bn: "হোয়াটসঅ্যাপ" },
  directions: { en: "Directions", bn: "পথনির্দেশ" },
  // priorities
  priorityCritical: { en: "Critical", bn: "জরুরি" },
  priorityHigh: { en: "High", bn: "উচ্চ" },
  priorityNormal: { en: "Normal", bn: "সাধারণ" },
  // about page
  aboutEyebrow: { en: "About", bn: "পরিচিতি" },
  aboutIntro: {
    en: "Red Signal Bangladesh is a lightning-fast directory of verified emergency services in all 64 districts — designed to work in the worst moments, on slow connections, with high stress.",
    bn: "ইমার্জেন্সি কানেক্ট বাংলাদেশ — ৬৪টি জেলার যাচাইকৃত জরুরি সেবার একটি দ্রুতগতির ডিরেক্টরি। সবচেয়ে কঠিন মুহূর্তেও, ধীর নেটওয়ার্কে, চাপের মধ্যেও কাজ করার জন্য তৈরি।"
  },
  feat1Title: { en: "Lifesaving by design", bn: "জীবন রক্ষাই মূল লক্ষ্য" },
  feat1Desc: { en: "Big buttons, high contrast, one-tap call to 999 and ambulance 1994-999999.", bn: "বড় বোতাম, উচ্চ কনট্রাস্ট, এক ট্যাপে ৯৯৯ ও অ্যাম্বুলেন্স ১৯৯৪-৯৯৯৯৯৯।" },
  feat2Title: { en: "Fast on any network", bn: "যে কোনো নেটওয়ার্কে দ্রুত" },
  feat2Desc: { en: "Optimized for 2G/3G mobile networks common across rural Bangladesh.", bn: "গ্রামীণ বাংলাদেশের ২জি/৩জি নেটওয়ার্কের জন্য অপ্টিমাইজড।" },
  feat3Title: { en: "Built for Bangladesh", bn: "বাংলাদেশের জন্য তৈরি" },
  feat3Desc: { en: "Numbers compiled from Bangladesh Police, Fire Service & Civil Defence, DGHS, DDM and trusted NGOs.", bn: "বাংলাদেশ পুলিশ, ফায়ার সার্ভিস ও সিভিল ডিফেন্স, DGHS, DDM এবং বিশ্বস্ত এনজিও থেকে সংগৃহীত।" },
  feat4Title: { en: "Bilingual", bn: "দ্বিভাষিক" },
  feat4Desc: { en: "Use the directory in English or বাংলা — toggle anytime from the header.", bn: "ইংরেজি বা বাংলায় ডিরেক্টরি ব্যবহার করুন — হেডার থেকে যেকোনো সময় বদলান।" },
  disclaimerLong: {
    en: "Numbers and addresses are sourced from public Bangladesh government and NGO records. Always verify the local emergency number, and in a real emergency, dial 999 directly — the toll-free national emergency line for Police, Fire Service and Ambulance.",
    bn: "নম্বর ও ঠিকানা বাংলাদেশ সরকার ও এনজিওর প্রকাশ্য তথ্যসূত্র থেকে নেওয়া। স্থানীয় জরুরি নম্বর সর্বদা যাচাই করুন; প্রকৃত জরুরি অবস্থায় সরাসরি ৯৯৯ ডায়াল করুন — পুলিশ, ফায়ার সার্ভিস ও অ্যাম্বুলেন্সের টোল-ফ্রি জাতীয় জরুরি লাইন।"
  },
  browseDirectory: { en: "Browse directory", bn: "ডিরেক্টরি দেখুন" },
  // 404
  pageNotFound: { en: "Page not found", bn: "পেজ পাওয়া যায়নি" },
  pageNotFoundDesc: { en: "The page you're looking for doesn't exist or has been moved.", bn: "আপনি যে পেজটি খুঁজছেন সেটি নেই বা সরিয়ে নেওয়া হয়েছে।" },
  goHome: { en: "Go home", bn: "হোমে ফিরুন" },
  pageDidntLoad: { en: "This page didn't load", bn: "পেজটি লোড হয়নি" },
  pageDidntLoadDesc: { en: "Something went wrong on our end. You can try refreshing or head back home.", bn: "আমাদের প্রান্তে কিছু সমস্যা হয়েছে। রিফ্রেশ করুন অথবা হোমে ফিরে যান।" },
  tryAgain: { en: "Try again", bn: "আবার চেষ্টা করুন" },
  // misc
  menu: { en: "Menu", bn: "মেনু" },
  close: { en: "Close", bn: "বন্ধ" },
  toggleLanguage: { en: "Toggle language", bn: "ভাষা পরিবর্তন" },
  toggleDarkMode: { en: "Toggle dark mode", bn: "ডার্ক মোড টগল" },
  callPrefix: { en: "Call", bn: "কল" },
  youAreHere: { en: "You are here", bn: "আপনি এখানে আছেন" },
  km: { en: "km", bn: "কিমি" },
  all: { en: "All", bn: "সব" },
  mapDataCopy: { en: "Map data", bn: "মানচিত্র তথ্য" },
  contributors: { en: "contributors", bn: "কন্ট্রিবিউটরস" },
  // map / routing
  searchThisArea: { en: "Search this area", bn: "এই এলাকায় খুঁজুন" },
  openInGoogleMaps: { en: "Open in Google Maps", bn: "গুগল ম্যাপে খুলুন" },
  recenter: { en: "Recenter on me", bn: "আমার অবস্থানে ফিরুন" },
  drivingMode: { en: "Driving", bn: "গাড়ি" },
  walkingMode: { en: "Walking", bn: "হাঁটা" },
  routeLoading: { en: "Calculating route…", bn: "রুট হিসাব করা হচ্ছে…" },
  routeError: { en: "Couldn't load route", bn: "রুট লোড করা যায়নি" },
  clearRoute: { en: "Clear route", bn: "রুট মুছুন" },
  liveOSM: { en: "Live OSM", bn: "লাইভ OSM" },
  curated: { en: "Curated", bn: "সংরক্ষিত" },
  loadingNearby: { en: "Loading nearby places…", bn: "নিকটস্থ স্থান লোড হচ্ছে…" },
  radius: { en: "Radius", bn: "ব্যাসার্ধ" },
  min: { en: "min", bn: "মিনিট" },
  // SOS extras
  shareLocation: { en: "Share my location", bn: "আমার অবস্থান শেয়ার করুন" },
  shareViaWhatsApp: { en: "Share via WhatsApp", bn: "হোয়াটসঅ্যাপে শেয়ার" },
  shareViaSms: { en: "Share via SMS", bn: "SMS-এ শেয়ার" },
  trustedContact: { en: "Trusted contact (phone)", bn: "বিশ্বস্ত কন্টাক্ট (ফোন)" },
  trustedContactPh: { en: "+8801XXXXXXXXX", bn: "+৮৮০১XXXXXXXXX" },
  saveContact: { en: "Save", bn: "সংরক্ষণ" },
  copied: { en: "Copied!", bn: "কপি হয়েছে!" },
  copyMessage: { en: "Copy SOS message", bn: "এসওএস বার্তা কপি করুন" },
  quickDial: { en: "Quick dial", bn: "দ্রুত ডায়াল" },
  ambulance: { en: "Ambulance", bn: "অ্যাম্বুলেন্স" },
  womenChild: { en: "Women & Child", bn: "নারী ও শিশু" },
  disasterMgmt: { en: "Disaster", bn: "দুর্যোগ" },
  antiCorruption: { en: "Anti-Corruption", bn: "দুর্নীতি দমন" }
};
function t(key, lang) {
  return STR[key][lang];
}
function Header() {
  const [open, setOpen] = useState(false);
  const lang = useLang();
  const navItems = [
    { to: "/", label: t("home", lang) },
    { to: "/directory", label: t("directory", lang) },
    { to: "/nearby", label: t("nearby", lang) },
    { to: "/safety-tips", label: t("safety", lang) },
    { to: "/about", label: t("about", lang) },
    { to: "/contact", label: t("contact", lang) }
  ];
  return /* @__PURE__ */ jsxs("header", { className: "sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex h-1 w-full", children: [
      /* @__PURE__ */ jsx("div", { className: "flex-1 bg-[#006a4e]" }),
      /* @__PURE__ */ jsx("div", { className: "h-1 w-1 bg-[#f42a41]" }),
      /* @__PURE__ */ jsx("div", { className: "flex-1 bg-[#006a4e]" })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6", children: [
      /* @__PURE__ */ jsxs(Link, { to: "/", className: "flex items-center gap-2 font-bold", children: [
        /* @__PURE__ */ jsx(
          "img",
          {
            src: "/favicon.svg",
            alt: "Red Signal",
            width: 36,
            height: 36,
            className: "h-9 w-9 rounded-xl shadow-emergency"
          }
        ),
        /* @__PURE__ */ jsxs("span", { className: "text-lg tracking-tight", children: [
          "Red",
          /* @__PURE__ */ jsx("span", { className: "text-emergency", children: "Signal" }),
          /* @__PURE__ */ jsx("span", { className: "ml-1 text-xs font-medium text-muted-foreground", children: "BD" })
        ] })
      ] }),
      /* @__PURE__ */ jsx("nav", { className: "hidden items-center gap-1 lg:flex", children: navItems.map((item) => /* @__PURE__ */ jsx(
        Link,
        {
          to: item.to,
          activeOptions: { exact: item.to === "/" },
          className: "rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
          activeProps: { className: "bg-accent text-foreground" },
          children: item.label
        },
        item.to
      )) }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxs(
          "button",
          {
            onClick: () => setLang(lang === "en" ? "bn" : "en"),
            className: "inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-2 text-xs font-bold transition hover:bg-accent",
            "aria-label": t("toggleLanguage", lang),
            title: "English / বাংলা",
            children: [
              /* @__PURE__ */ jsx(Languages, { className: "h-3.5 w-3.5" }),
              lang === "en" ? "বাংলা" : "EN"
            ]
          }
        ),
        /* @__PURE__ */ jsx(
          "a",
          {
            href: "tel:999",
            className: "hidden rounded-full bg-emergency-grad px-4 py-2 text-sm font-semibold text-emergency-foreground shadow-emergency transition hover:scale-105 sm:inline-flex",
            children: t("call999", lang)
          }
        ),
        /* @__PURE__ */ jsx(ThemeToggle, {}),
        /* @__PURE__ */ jsx(
          "button",
          {
            onClick: () => setOpen((v) => !v),
            "aria-label": t("menu", lang),
            className: "inline-flex h-10 w-10 items-center justify-center rounded-full border border-border lg:hidden",
            children: open ? /* @__PURE__ */ jsx(X, { className: "h-4 w-4" }) : /* @__PURE__ */ jsx(Menu, { className: "h-4 w-4" })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsx(
      "div",
      {
        className: cn(
          "overflow-hidden border-t border-border bg-background lg:hidden",
          open ? "max-h-96" : "max-h-0",
          "transition-[max-height] duration-300"
        ),
        children: /* @__PURE__ */ jsx("nav", { className: "flex flex-col p-3", children: navItems.map((item) => /* @__PURE__ */ jsx(
          Link,
          {
            to: item.to,
            activeOptions: { exact: item.to === "/" },
            onClick: () => setOpen(false),
            className: "rounded-xl px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground",
            activeProps: { className: "bg-accent text-foreground" },
            children: item.label
          },
          item.to
        )) })
      }
    )
  ] });
}
function Footer() {
  const lang = useLang();
  return /* @__PURE__ */ jsxs("footer", { className: "border-t border-border bg-card/50", children: [
    /* @__PURE__ */ jsxs("div", { className: "mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 md:grid-cols-4", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsxs(Link, { to: "/", className: "flex items-center gap-2 font-bold", children: [
          /* @__PURE__ */ jsx("img", { src: "/favicon.svg", alt: "Red Signal", width: 36, height: 36, className: "h-9 w-9 rounded-xl" }),
          /* @__PURE__ */ jsxs("span", { children: [
            "Red",
            /* @__PURE__ */ jsx("span", { className: "text-emergency", children: "Signal" }),
            " ",
            /* @__PURE__ */ jsx("span", { className: "text-xs text-muted-foreground", children: "BD" })
          ] })
        ] }),
        /* @__PURE__ */ jsx("p", { className: "mt-3 text-sm text-muted-foreground", children: t("footerTagline", lang) })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h4", { className: "mb-3 text-sm font-semibold", children: t("explore", lang) }),
        /* @__PURE__ */ jsxs("ul", { className: "space-y-2 text-sm text-muted-foreground", children: [
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: "/directory", className: "hover:text-foreground", children: t("directory", lang) }) }),
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: "/nearby", className: "hover:text-foreground", children: t("nearby", lang) }) }),
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: "/safety-tips", className: "hover:text-foreground", children: t("safety", lang) }) })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h4", { className: "mb-3 text-sm font-semibold", children: t("bdHotlines", lang) }),
        /* @__PURE__ */ jsxs("ul", { className: "space-y-2 text-sm text-muted-foreground", children: [
          /* @__PURE__ */ jsxs("li", { children: [
            lang === "bn" ? "জাতীয় জরুরি" : "National Emergency",
            " — ",
            /* @__PURE__ */ jsx("a", { href: "tel:999", className: "text-trust font-semibold", children: "999" })
          ] }),
          /* @__PURE__ */ jsxs("li", { children: [
            lang === "bn" ? "অ্যাম্বুলেন্স" : "Ambulance",
            " — ",
            /* @__PURE__ */ jsx("a", { href: "tel:1994999999", className: "text-trust", children: "1994-999999" })
          ] }),
          /* @__PURE__ */ jsxs("li", { children: [
            lang === "bn" ? "নারী ও শিশু" : "Women & Child",
            " — ",
            /* @__PURE__ */ jsx("a", { href: "tel:109", className: "text-trust", children: "109" })
          ] }),
          /* @__PURE__ */ jsxs("li", { children: [
            lang === "bn" ? "দুর্নীতি দমন" : "Anti-Corruption",
            " — ",
            /* @__PURE__ */ jsx("a", { href: "tel:106", className: "text-trust", children: "106" })
          ] }),
          /* @__PURE__ */ jsxs("li", { children: [
            lang === "bn" ? "দুর্যোগ ব্যবস্থাপনা" : "Disaster Mgmt",
            " — ",
            /* @__PURE__ */ jsx("a", { href: "tel:1090", className: "text-trust", children: "1090" })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h4", { className: "mb-3 text-sm font-semibold", children: t("disclaimer", lang) }),
        /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground", children: t("disclaimerText", lang) })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "border-t border-border py-4 text-center text-xs text-muted-foreground", children: [
      "© ",
      (/* @__PURE__ */ new Date()).getFullYear(),
      " Red Signal Bangladesh"
    ] })
  ] });
}
const CONTACT_KEY = "rs.trustedContact";
function SOSButton() {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState(null);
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
      { enableHighAccuracy: true, timeout: 8e3 }
    );
  };
  const saveContact = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem(CONTACT_KEY, contact.trim());
      setContactSaved(true);
      setTimeout(() => setContactSaved(false), 1500);
    }
  };
  const sosMessage = coords ? `EMERGENCY! I need help. My location: https://maps.google.com/?q=${coords.lat},${coords.lng}` : "EMERGENCY! I need help. Please call me back.";
  const sanitizedContact = contact.replace(/[^\d+]/g, "");
  const smsHref = sanitizedContact ? `sms:${sanitizedContact}?body=${encodeURIComponent(sosMessage)}` : `sms:?body=${encodeURIComponent(sosMessage)}`;
  const whatsappHref = sanitizedContact ? `https://wa.me/${sanitizedContact.replace(/^\+/, "")}?text=${encodeURIComponent(sosMessage)}` : `https://wa.me/?text=${encodeURIComponent(sosMessage)}`;
  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(sosMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
    }
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs(
      "button",
      {
        onClick: () => {
          setOpen(true);
          grabLocation();
        },
        "aria-label": t("sos", lang),
        className: "pulse-ring fixed bottom-5 right-5 z-50 grid h-16 w-16 place-items-center rounded-full bg-emergency-grad text-emergency-foreground shadow-emergency transition hover:scale-110 sm:bottom-8 sm:right-8 sm:h-20 sm:w-20",
        children: [
          /* @__PURE__ */ jsx(Siren, { className: "h-7 w-7 sm:h-9 sm:w-9" }),
          /* @__PURE__ */ jsx("span", { className: "sr-only", children: t("sos", lang) })
        ]
      }
    ),
    /* @__PURE__ */ jsx(AnimatePresence, { children: open && /* @__PURE__ */ jsx(
      motion.div,
      {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        className: "fixed inset-0 z-[60] grid place-items-end bg-foreground/40 p-0 backdrop-blur-sm sm:place-items-center sm:p-4",
        onClick: () => setOpen(false),
        children: /* @__PURE__ */ jsxs(
          motion.div,
          {
            initial: { y: 40, opacity: 0 },
            animate: { y: 0, opacity: 1 },
            exit: { y: 40, opacity: 0 },
            transition: { type: "spring", damping: 24 },
            onClick: (e) => e.stopPropagation(),
            className: "relative w-full max-w-md rounded-t-3xl bg-card p-6 shadow-lift sm:rounded-3xl",
            children: [
              /* @__PURE__ */ jsx(
                "button",
                {
                  onClick: () => setOpen(false),
                  className: "absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full hover:bg-accent",
                  "aria-label": t("close", lang),
                  children: /* @__PURE__ */ jsx(X, { className: "h-4 w-4" })
                }
              ),
              /* @__PURE__ */ jsxs("div", { className: "mb-4 flex items-center gap-3", children: [
                /* @__PURE__ */ jsx("span", { className: "grid h-12 w-12 place-items-center rounded-2xl bg-emergency-grad text-emergency-foreground shadow-emergency", children: /* @__PURE__ */ jsx(Siren, { className: "h-6 w-6" }) }),
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("h2", { className: "text-xl font-bold", children: t("sosTitle", lang) }),
                  /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground", children: t("sosSub", lang) })
                ] })
              ] }),
              coords ? /* @__PURE__ */ jsxs("div", { className: "mb-4 flex items-center gap-2 rounded-xl bg-accent p-3 text-sm", children: [
                /* @__PURE__ */ jsx(MapPin, { className: "h-4 w-4 text-trust" }),
                /* @__PURE__ */ jsxs("span", { className: "font-mono text-xs", children: [
                  coords.lat.toFixed(4),
                  ", ",
                  coords.lng.toFixed(4)
                ] })
              ] }) : /* @__PURE__ */ jsxs(
                "button",
                {
                  onClick: grabLocation,
                  className: "mb-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border p-3 text-xs font-semibold text-muted-foreground hover:bg-accent",
                  children: [
                    /* @__PURE__ */ jsx(MapPin, { className: "h-4 w-4" }),
                    " ",
                    t("shareLocation", lang)
                  ]
                }
              ),
              /* @__PURE__ */ jsxs(
                "a",
                {
                  href: "tel:999",
                  className: "flex w-full items-center justify-center gap-2 rounded-2xl bg-emergency-grad px-5 py-4 text-lg font-bold text-emergency-foreground shadow-emergency transition hover:scale-[1.02]",
                  children: [
                    /* @__PURE__ */ jsx(Phone, { className: "h-5 w-5" }),
                    " ",
                    t("call999Now", lang)
                  ]
                }
              ),
              /* @__PURE__ */ jsxs("div", { className: "mt-4 rounded-2xl border border-border bg-background/40 p-3", children: [
                /* @__PURE__ */ jsx("label", { className: "mb-1.5 block text-xs font-semibold text-muted-foreground", children: t("trustedContact", lang) }),
                /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
                  /* @__PURE__ */ jsx(
                    "input",
                    {
                      type: "tel",
                      value: contact,
                      onChange: (e) => setContact(e.target.value),
                      placeholder: t("trustedContactPh", lang),
                      className: "min-w-0 flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-trust"
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      onClick: saveContact,
                      className: "rounded-lg bg-trust px-3 py-2 text-xs font-bold text-trust-foreground hover:opacity-90",
                      children: contactSaved ? /* @__PURE__ */ jsx(Check, { className: "h-4 w-4" }) : t("saveContact", lang)
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "mt-2 grid grid-cols-2 gap-2", children: [
                  /* @__PURE__ */ jsxs(
                    "a",
                    {
                      href: whatsappHref,
                      target: "_blank",
                      rel: "noreferrer",
                      className: "flex items-center justify-center gap-1.5 rounded-lg bg-success px-3 py-2 text-xs font-semibold text-success-foreground hover:opacity-90",
                      children: [
                        /* @__PURE__ */ jsx(MessageCircle, { className: "h-3.5 w-3.5" }),
                        " ",
                        t("shareViaWhatsApp", lang)
                      ]
                    }
                  ),
                  /* @__PURE__ */ jsxs(
                    "a",
                    {
                      href: smsHref,
                      className: "flex items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs font-semibold hover:bg-accent",
                      children: [
                        /* @__PURE__ */ jsx(Send, { className: "h-3.5 w-3.5 text-trust" }),
                        " ",
                        t("shareViaSms", lang)
                      ]
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs(
                  "button",
                  {
                    onClick: copyMessage,
                    className: "mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-accent hover:text-foreground",
                    children: [
                      copied ? /* @__PURE__ */ jsx(Check, { className: "h-3.5 w-3.5 text-success" }) : /* @__PURE__ */ jsx(Copy, { className: "h-3.5 w-3.5" }),
                      copied ? t("copied", lang) : t("copyMessage", lang)
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "mt-4", children: [
                /* @__PURE__ */ jsx("p", { className: "mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground", children: t("quickDial", lang) }),
                /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-2", children: [
                  /* @__PURE__ */ jsx(QuickDial, { label: t("ambulance", lang), number: "1994-999999", tel: "1994999999" }),
                  /* @__PURE__ */ jsx(QuickDial, { label: t("womenChild", lang), number: "109", tel: "109" }),
                  /* @__PURE__ */ jsx(QuickDial, { label: t("disasterMgmt", lang), number: "1090", tel: "1090" }),
                  /* @__PURE__ */ jsx(QuickDial, { label: t("antiCorruption", lang), number: "106", tel: "106" })
                ] })
              ] })
            ]
          }
        )
      }
    ) })
  ] });
}
function QuickDial({ label, number, tel }) {
  return /* @__PURE__ */ jsxs(
    "a",
    {
      href: `tel:${tel}`,
      className: "flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-3 py-2.5 text-left transition hover:bg-accent",
      children: [
        /* @__PURE__ */ jsxs("span", { className: "min-w-0", children: [
          /* @__PURE__ */ jsx("span", { className: "block truncate text-xs font-semibold", children: label }),
          /* @__PURE__ */ jsx("span", { className: "block truncate font-mono text-[11px] text-muted-foreground", children: number })
        ] }),
        /* @__PURE__ */ jsx(Phone, { className: "h-4 w-4 shrink-0 text-emergency" })
      ]
    }
  );
}
const appCss = "/onesignal/assets/styles-CBs7LQkl.css";
function NotFoundComponent() {
  const lang = useLang();
  return /* @__PURE__ */ jsx("div", { className: "flex min-h-screen items-center justify-center bg-background px-4", children: /* @__PURE__ */ jsxs("div", { className: "max-w-md text-center", children: [
    /* @__PURE__ */ jsx("h1", { className: "text-7xl font-bold text-foreground", children: "404" }),
    /* @__PURE__ */ jsx("h2", { className: "mt-4 text-xl font-semibold text-foreground", children: t("pageNotFound", lang) }),
    /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: t("pageNotFoundDesc", lang) }),
    /* @__PURE__ */ jsx("div", { className: "mt-6", children: /* @__PURE__ */ jsx(
      Link,
      {
        to: "/",
        className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
        children: t("goHome", lang)
      }
    ) })
  ] }) });
}
function ErrorComponent({ error, reset }) {
  console.error(error);
  const router2 = useRouter();
  const lang = useLang();
  return /* @__PURE__ */ jsx("div", { className: "flex min-h-screen items-center justify-center bg-background px-4", children: /* @__PURE__ */ jsxs("div", { className: "max-w-md text-center", children: [
    /* @__PURE__ */ jsx("h1", { className: "text-xl font-semibold tracking-tight text-foreground", children: t("pageDidntLoad", lang) }),
    /* @__PURE__ */ jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: t("pageDidntLoadDesc", lang) }),
    /* @__PURE__ */ jsxs("div", { className: "mt-6 flex flex-wrap justify-center gap-2", children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => {
            router2.invalidate();
            reset();
          },
          className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
          children: t("tryAgain", lang)
        }
      ),
      /* @__PURE__ */ jsx(
        "a",
        {
          href: "/",
          className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
          children: t("goHome", lang)
        }
      )
    ] })
  ] }) });
}
const Route$7 = createRootRouteWithContext()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Red Signal — Find emergency services in seconds" },
      { name: "description", content: "Instant access to police, fire, ambulance, hospitals, blood banks and more. Search, call, and get directions during emergencies." },
      { name: "author", content: "Red Signal" },
      { property: "og:title", content: "Red Signal — Find emergency services in seconds" },
      { property: "og:description", content: "Instant access to police, fire, ambulance, hospitals, blood banks and more. Search, call, and get directions during emergencies." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#e11d48" },
      { name: "twitter:title", content: "Red Signal — Find emergency services in seconds" },
      { name: "twitter:description", content: "Instant access to police, fire, ambulance, hospitals, blood banks and more. Search, call, and get directions during emergencies." },
      { property: "og:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/d674bb64-a7a2-45f2-8305-354852f3dc5f" },
      { name: "twitter:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/d674bb64-a7a2-45f2-8305-354852f3dc5f" }
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.svg" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "mask-icon", href: "/favicon.svg", color: "#e11d48" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      { rel: "preload", as: "style", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;700;800&family=Hind+Siliguri:wght@400;700&display=swap" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Hind+Siliguri:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700;800&display=swap" }
    ]
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent
});
function RootShell({ children }) {
  return /* @__PURE__ */ jsxs("html", { lang: "bn", children: [
    /* @__PURE__ */ jsxs("head", { children: [
      /* @__PURE__ */ jsx(HeadContent, {}),
      /* @__PURE__ */ jsx(
        "script",
        {
          dangerouslySetInnerHTML: {
            __html: `try{var l=localStorage.getItem('ec.lang')||'bn';document.documentElement.lang=l;}catch(e){}`
          }
        }
      )
    ] }),
    /* @__PURE__ */ jsxs("body", { children: [
      children,
      /* @__PURE__ */ jsx(Scripts, {})
    ] })
  ] });
}
function RootComponent() {
  const { queryClient } = Route$7.useRouteContext();
  return /* @__PURE__ */ jsx(QueryClientProvider, { client: queryClient, children: /* @__PURE__ */ jsxs("div", { className: "flex min-h-screen flex-col", children: [
    /* @__PURE__ */ jsx(Header, {}),
    /* @__PURE__ */ jsx("main", { className: "flex-1", children: /* @__PURE__ */ jsx(Outlet, {}) }),
    /* @__PURE__ */ jsx(Footer, {}),
    /* @__PURE__ */ jsx(SOSButton, {})
  ] }) });
}
const $$splitComponentImporter$6 = () => import("./safety-tips-B7qY2AnZ.js");
const Route$6 = createFileRoute("/safety-tips")({
  head: () => ({
    meta: [{
      title: "নিরাপত্তা টিপস — Red Signal Bangladesh"
    }, {
      name: "description",
      content: "ফায়ার, চিকিৎসা, দুর্যোগ ও মানসিক স্বাস্থ্য জরুরি অবস্থার জন্য দ্রুত নিরাপত্তা গাইড।"
    }, {
      property: "og:title",
      content: "Safety Tips — Red Signal Bangladesh"
    }, {
      property: "og:description",
      content: "প্রস্তুত থাকুন। শান্ত থাকুন। জীবন বাঁচান।"
    }, {
      property: "og:url",
      content: "https://direct-assist-go.crafted.app/safety-tips"
    }],
    links: [{
      rel: "canonical",
      href: "https://direct-assist-go.crafted.app/safety-tips"
    }]
  }),
  component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
const $$splitComponentImporter$5 = () => import("./nearby-DgaCyffm.js");
const Route$5 = createFileRoute("/nearby")({
  head: () => ({
    meta: [{
      title: "Nearby Emergency Services — Map view"
    }, {
      name: "description",
      content: "Live map of hospitals, police, blood banks and ambulance services nearby — powered by OpenStreetMap."
    }, {
      property: "og:title",
      content: "Nearby Emergency Services — Red Signal Bangladesh"
    }, {
      property: "og:description",
      content: "Find help around you on a live OpenStreetMap."
    }, {
      property: "og:url",
      content: "https://direct-assist-go.crafted.app/nearby"
    }],
    links: [{
      rel: "canonical",
      href: "https://direct-assist-go.crafted.app/nearby"
    }]
  }),
  component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
const $$splitComponentImporter$4 = () => import("./directory-6v34SSqE.js");
const searchSchema = z.object({
  q: fallback(z.string(), "").default(""),
  category: fallback(z.string(), "all").default("all"),
  city: fallback(z.string(), "all").default("all")
});
const Route$4 = createFileRoute("/directory")({
  head: () => ({
    meta: [{
      title: "Emergency Directory — Browse all services"
    }, {
      name: "description",
      content: "Search and filter all emergency services by category and city."
    }, {
      property: "og:title",
      content: "Emergency Directory — Red Signal Bangladesh"
    }, {
      property: "og:description",
      content: "Browse police, fire, ambulance, hospitals and more."
    }, {
      property: "og:url",
      content: "https://direct-assist-go.crafted.app/directory"
    }],
    links: [{
      rel: "canonical",
      href: "https://direct-assist-go.crafted.app/directory"
    }]
  }),
  validateSearch: zodValidator(searchSchema),
  component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
const $$splitComponentImporter$3 = () => import("./contact-Dr4zDGWi.js");
const Route$3 = createFileRoute("/contact")({
  head: () => ({
    meta: [{
      title: "Contact — Red Signal"
    }, {
      name: "description",
      content: "Get in touch with the Red Signal team for feedback, partnerships, or support. We're here to help improve emergency access across Bangladesh."
    }, {
      property: "og:title",
      content: "Contact — Red Signal Bangladesh"
    }, {
      property: "og:description",
      content: "We'd love to hear from you."
    }, {
      property: "og:url",
      content: "https://direct-assist-go.crafted.app/contact"
    }],
    links: [{
      rel: "canonical",
      href: "https://direct-assist-go.crafted.app/contact"
    }]
  }),
  component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
const $$splitComponentImporter$2 = () => import("./about-CiF8TTdJ.js");
const Route$2 = createFileRoute("/about")({
  head: () => ({
    meta: [{
      title: "About — Red Signal"
    }, {
      name: "description",
      content: "Why we built Red Signal: a fast, reliable directory for life-saving services."
    }, {
      property: "og:title",
      content: "About — Red Signal Bangladesh"
    }, {
      property: "og:description",
      content: "Built to save seconds when seconds matter."
    }, {
      property: "og:url",
      content: "https://direct-assist-go.crafted.app/about"
    }],
    links: [{
      rel: "canonical",
      href: "https://direct-assist-go.crafted.app/about"
    }]
  }),
  component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
const $$splitComponentImporter$1 = () => import("./index-C8FmMSR3.js");
const Route$1 = createFileRoute("/")({
  head: () => ({
    meta: [{
      title: "Red Signal Bangladesh — 999, hospitals & helplines"
    }, {
      name: "description",
      content: "Find Bangladesh's emergency contacts in seconds — 999, ambulance 1994-999999, hospitals, blood banks, women & child helplines, disaster management."
    }, {
      property: "og:title",
      content: "Red Signal Bangladesh — Find emergency services in seconds"
    }, {
      property: "og:description",
      content: "Help is one tap away — across all 64 districts of Bangladesh."
    }, {
      property: "og:url",
      content: "https://direct-assist-go.crafted.app/"
    }],
    links: [{
      rel: "canonical",
      href: "https://direct-assist-go.crafted.app/"
    }]
  }),
  component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
const CITIES = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Rangpur",
  "Mymensingh"
];
const SERVICES = [
  // ============ NATIONAL HELPLINES (city pinned to Dhaka HQ) ============
  { id: "nat-999", name: "National Emergency Service (999)", nameBn: "জাতীয় জরুরি সেবা (৯৯৯)", category: "police", phone: "999", address: "Police Headquarters, Phoenix Road", city: "Dhaka", district: "Dhaka", lat: 23.7308, lng: 90.4142, hours: "24/7", priority: "critical", rating: 4.8, reviews: 9800, website: "https://999.gov.bd", description: "Single emergency number for Police, Fire Service, and Ambulance across Bangladesh." },
  { id: "nat-109", name: "National Helpline for Violence Against Women & Children (109)", nameBn: "নারী ও শিশু নির্যাতন প্রতিরোধে হেল্পলাইন (১০৯)", category: "women_helpline", phone: "109", address: "MoWCA, Bangladesh Secretariat", city: "Dhaka", district: "Dhaka", lat: 23.734, lng: 90.4071, hours: "24/7", priority: "critical", rating: 4.7, reviews: 1200, description: "Free, confidential helpline for women and children facing violence." },
  { id: "nat-10921", name: "National Helpline Center for Violence Against Women (10921)", nameBn: "নারী নির্যাতন প্রতিরোধে হেল্পলাইন (১০৯২১)", category: "women_helpline", phone: "10921", address: "MoWCA Helpline Center", city: "Dhaka", district: "Dhaka", lat: 23.7348, lng: 90.4068, hours: "24/7", priority: "critical", rating: 4.6, reviews: 540 },
  { id: "nat-1098", name: "Child Helpline 1098", nameBn: "শিশু সহায়তা ১০৯৮", category: "child_helpline", phone: "1098", address: "Department of Social Services", city: "Dhaka", district: "Dhaka", lat: 23.739, lng: 90.4007, hours: "24/7", priority: "critical", rating: 4.7, reviews: 880 },
  { id: "nat-106", name: "Anti-Corruption Commission Hotline (106)", nameBn: "দুর্নীতি দমন কমিশন হটলাইন (১০৬)", category: "anti_corruption", phone: "106", address: "ACC, Segunbagicha", city: "Dhaka", district: "Dhaka", lat: 23.735, lng: 90.4125, hours: { open: "09:00", close: "17:00" }, priority: "high", rating: 4.4, reviews: 320, website: "https://acc.org.bd" },
  { id: "nat-1090", name: "Disaster Management Helpline (1090)", nameBn: "দুর্যোগ ব্যবস্থাপনা হেল্পলাইন (১০৯০)", category: "disaster", phone: "1090", address: "Disaster Management Bhaban, Mohakhali", city: "Dhaka", district: "Dhaka", lat: 23.7798, lng: 90.406, hours: "24/7", priority: "critical", rating: 4.7, reviews: 410, description: "Cyclone, flood and disaster early-warning helpline operated by BMD & DDM." },
  // ============ POLICE STATIONS ============
  { id: "pol-dmp-ramna", name: "Ramna Model Thana (DMP)", nameBn: "রমনা মডেল থানা", category: "police", phone: "+880-2-9663259", whatsapp: "8801320037770", address: "Ramna, Minto Road", city: "Dhaka", district: "Dhaka", lat: 23.737, lng: 90.403, hours: "24/7", priority: "critical", rating: 4.3, reviews: 210 },
  { id: "pol-dmp-gulshan", name: "Gulshan Model Thana (DMP)", nameBn: "গুলশান মডেল থানা", category: "police", phone: "+880-2-9889450", address: "House 117, Road 41, Gulshan-2", city: "Dhaka", district: "Dhaka", lat: 23.7935, lng: 90.4143, hours: "24/7", priority: "critical", rating: 4.4, reviews: 312 },
  { id: "pol-dmp-dhanmondi", name: "Dhanmondi Model Thana (DMP)", nameBn: "ধানমন্ডি মডেল থানা", category: "police", phone: "+880-2-9676325", address: "Road 2, Dhanmondi", city: "Dhaka", district: "Dhaka", lat: 23.7461, lng: 90.3742, hours: "24/7", priority: "critical", rating: 4.2, reviews: 188 },
  { id: "pol-ctg-kotwali", name: "Kotwali Police Station, Chattogram", nameBn: "কোতোয়ালী থানা, চট্টগ্রাম", category: "police", phone: "+880-31-619795", address: "Laldighi, Kotwali", city: "Chattogram", district: "Chattogram", lat: 22.3357, lng: 91.8329, hours: "24/7", priority: "critical", rating: 4.1, reviews: 94 },
  { id: "pol-syl-kotwali", name: "Kotwali Police Station, Sylhet", nameBn: "কোতোয়ালী থানা, সিলেট", category: "police", phone: "+880-821-716050", address: "Bandar Bazar, Sylhet", city: "Sylhet", district: "Sylhet", lat: 24.8949, lng: 91.8687, hours: "24/7", priority: "critical", rating: 4, reviews: 71 },
  { id: "pol-raj-boalia", name: "Boalia Model Thana, Rajshahi", nameBn: "বোয়ালিয়া মডেল থানা, রাজশাহী", category: "police", phone: "+880-721-772211", address: "Greater Road, Boalia", city: "Rajshahi", district: "Rajshahi", lat: 24.3636, lng: 88.6241, hours: "24/7", priority: "critical", rating: 4.2, reviews: 58 },
  { id: "pol-khu-sadar", name: "Khulna Sadar Thana", nameBn: "খুলনা সদর থানা", category: "police", phone: "+880-41-720311", address: "KDA Avenue, Khulna", city: "Khulna", district: "Khulna", lat: 22.8456, lng: 89.5403, hours: "24/7", priority: "critical", rating: 4.1, reviews: 64 },
  { id: "pol-bar-kotwali", name: "Kotwali Model Thana, Barishal", nameBn: "কোতোয়ালী মডেল থানা, বরিশাল", category: "police", phone: "+880-431-2176633", address: "Sadar Road, Barishal", city: "Barishal", district: "Barishal", lat: 22.701, lng: 90.3535, hours: "24/7", priority: "critical", rating: 4, reviews: 42 },
  // ============ FIRE SERVICE ============
  { id: "fir-fsd-hq", name: "Fire Service & Civil Defence HQ", nameBn: "ফায়ার সার্ভিস ও সিভিল ডিফেন্স সদর দপ্তর", category: "fire", phone: "999", whatsapp: "8801713038181", address: "Kazi Alauddin Road, Fulbaria", city: "Dhaka", district: "Dhaka", lat: 23.7223, lng: 90.4108, hours: "24/7", priority: "critical", rating: 4.7, reviews: 880, website: "https://fireservice.gov.bd" },
  { id: "fir-mohammadpur", name: "Mohammadpur Fire Station", nameBn: "মোহাম্মদপুর ফায়ার স্টেশন", category: "fire", phone: "+880-2-9116597", address: "Asad Avenue, Mohammadpur", city: "Dhaka", district: "Dhaka", lat: 23.7635, lng: 90.3589, hours: "24/7", priority: "critical", rating: 4.6, reviews: 210 },
  { id: "fir-ctg-agrabad", name: "Agrabad Fire Station, Chattogram", nameBn: "আগ্রাবাদ ফায়ার স্টেশন", category: "fire", phone: "+880-31-716936", address: "Agrabad Commercial Area", city: "Chattogram", district: "Chattogram", lat: 22.3303, lng: 91.8155, hours: "24/7", priority: "critical", rating: 4.5, reviews: 156 },
  // ============ AMBULANCE ============
  { id: "amb-nat", name: "National Ambulance Emergency", nameBn: "জাতীয় অ্যাম্বুলেন্স জরুরি সেবা", category: "ambulance", phone: "1994-999999", whatsapp: "8801994999999", address: "National Ambulance Service", city: "Dhaka", district: "Dhaka", lat: 23.739, lng: 90.4067, hours: "24/7", priority: "critical", rating: 4.7, reviews: 540 },
  { id: "amb-anjuman", name: "Anjuman Mufidul Islam Ambulance", nameBn: "আঞ্জুমানে মফিদুল ইসলাম অ্যাম্বুলেন্স", category: "ambulance", phone: "+880-2-9359753", address: "78, Kazi Alauddin Road", city: "Dhaka", district: "Dhaka", lat: 23.7228, lng: 90.4101, hours: "24/7", priority: "critical", rating: 4.6, reviews: 1320 },
  { id: "amb-redcrescent", name: "Bangladesh Red Crescent Ambulance", nameBn: "বাংলাদেশ রেড ক্রিসেন্ট অ্যাম্বুলেন্স", category: "ambulance", phone: "+880-2-9352226", address: "684-686, Bara Maghbazar", city: "Dhaka", district: "Dhaka", lat: 23.7472, lng: 90.4052, hours: "24/7", priority: "critical", rating: 4.5, reviews: 410 },
  // ============ HOSPITALS ============
  { id: "hos-dmch", name: "Dhaka Medical College Hospital", nameBn: "ঢাকা মেডিকেল কলেজ হাসপাতাল", category: "hospital", phone: "+880-2-55165088", email: "info@dmch.gov.bd", website: "https://dmch.gov.bd", address: "Bakshibazar, Secretariat Road", city: "Dhaka", district: "Dhaka", lat: 23.7256, lng: 90.3977, hours: "24/7", priority: "critical", emergencyDept: true, rating: 4.3, reviews: 4820, photo: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1200", description: "Largest government tertiary care hospital in Bangladesh, with 24/7 emergency department." },
  { id: "hos-square", name: "Square Hospital Ltd.", nameBn: "স্কয়ার হাসপাতাল", category: "hospital", phone: "+880-2-8159457", whatsapp: "8801713060800", website: "https://squarehospital.com", email: "info@squarehospital.com", address: "18/F, Bir Uttam Qazi Nuruzzaman Sarak, West Panthapath", city: "Dhaka", district: "Dhaka", lat: 23.7521, lng: 90.3833, hours: "24/7", priority: "critical", emergencyDept: true, rating: 4.6, reviews: 3210 },
  { id: "hos-evercare", name: "Evercare Hospital Dhaka", nameBn: "এভারকেয়ার হাসপাতাল ঢাকা", category: "hospital", phone: "+880-2-8431661", whatsapp: "8801994567711", website: "https://evercarebd.com", address: "Plot 81, Block E, Bashundhara R/A", city: "Dhaka", district: "Dhaka", lat: 23.8159, lng: 90.4257, hours: "24/7", priority: "critical", emergencyDept: true, rating: 4.7, reviews: 2890 },
  { id: "hos-united", name: "United Hospital Dhaka", nameBn: "ইউনাইটেড হাসপাতাল ঢাকা", category: "hospital", phone: "+880-2-8836444", whatsapp: "8801914001234", website: "https://uhlbd.com", address: "Plot 15, Road 71, Gulshan-2", city: "Dhaka", district: "Dhaka", lat: 23.8024, lng: 90.4191, hours: "24/7", priority: "critical", emergencyDept: true, rating: 4.6, reviews: 2510 },
  { id: "hos-popular", name: "Popular Medical College Hospital", nameBn: "পপুলার মেডিকেল কলেজ হাসপাতাল", category: "hospital", phone: "+880-2-9669301", website: "https://populardiagnostic.com", address: "House 25, Road 2, Dhanmondi", city: "Dhaka", district: "Dhaka", lat: 23.7466, lng: 90.376, hours: "24/7", priority: "high", emergencyDept: true, rating: 4.4, reviews: 1820 },
  { id: "hos-nhf", name: "National Heart Foundation Hospital", nameBn: "জাতীয় হৃদরোগ ফাউন্ডেশন হাসপাতাল", category: "hospital", phone: "+880-2-58054708", website: "https://nhf.org.bd", address: "Plot 7/2, Section 2, Mirpur", city: "Dhaka", district: "Dhaka", lat: 23.8108, lng: 90.3654, hours: "24/7", priority: "critical", emergencyDept: true, rating: 4.5, reviews: 1640 },
  { id: "hos-cmch", name: "Chattogram Medical College Hospital", nameBn: "চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল", category: "hospital", phone: "+880-31-2502061", website: "https://cmch.gov.bd", address: "K B Fazlul Kader Road, Panchlaish", city: "Chattogram", district: "Chattogram", lat: 22.3597, lng: 91.8307, hours: "24/7", priority: "critical", emergencyDept: true, rating: 4.2, reviews: 2210 },
  { id: "hos-rmch", name: "Rajshahi Medical College Hospital", nameBn: "রাজশাহী মেডিকেল কলেজ হাসপাতাল", category: "hospital", phone: "+880-721-772150", website: "https://rmch.gov.bd", address: "Laxmipur, Rajshahi", city: "Rajshahi", district: "Rajshahi", lat: 24.3712, lng: 88.6011, hours: "24/7", priority: "critical", emergencyDept: true, rating: 4.2, reviews: 1430 },
  { id: "hos-osmani", name: "Sylhet MAG Osmani Medical College Hospital", nameBn: "সিলেট এম এ জি ওসমানী মেডিকেল কলেজ হাসপাতাল", category: "hospital", phone: "+880-821-713667", website: "https://sylhetmag.gov.bd", address: "Medical Road, Sylhet", city: "Sylhet", district: "Sylhet", lat: 24.9001, lng: 91.8587, hours: "24/7", priority: "critical", emergencyDept: true, rating: 4.3, reviews: 1280 },
  { id: "hos-khu-kmch", name: "Khulna Medical College Hospital", nameBn: "খুলনা মেডিকেল কলেজ হাসপাতাল", category: "hospital", phone: "+880-41-760350", address: "Boyra, Khulna", city: "Khulna", district: "Khulna", lat: 22.846, lng: 89.5274, hours: "24/7", priority: "critical", emergencyDept: true, rating: 4.1, reviews: 980 },
  // ============ BLOOD BANKS ============
  { id: "bld-quantum", name: "Quantum Foundation Blood Bank", nameBn: "কোয়ান্টাম ফাউন্ডেশন ব্লাড ব্যাংক", category: "blood_bank", phone: "+880-2-9351794", whatsapp: "8801714010103", website: "https://quantummethod.org.bd/blood", address: "31/V, Shilpacharya Zainul Abedin Sarak, Shantinagar", city: "Dhaka", district: "Dhaka", lat: 23.7402, lng: 90.4159, hours: "24/7", priority: "critical", rating: 4.8, reviews: 2110, description: "Largest voluntary blood donor network in Bangladesh." },
  { id: "bld-sandhani", name: "Sandhani — DMC Unit", nameBn: "সন্ধানী — ডিএমসি ইউনিট", category: "blood_bank", phone: "+880-2-55165760", website: "https://sandhani.org", address: "Dhaka Medical College, Bakshibazar", city: "Dhaka", district: "Dhaka", lat: 23.7253, lng: 90.3973, hours: "24/7", priority: "high", rating: 4.7, reviews: 1340 },
  { id: "bld-redcrescent", name: "Red Crescent Blood Centre", nameBn: "রেড ক্রিসেন্ট ব্লাড সেন্টার", category: "blood_bank", phone: "+880-2-9330188", whatsapp: "8801811458524", website: "https://bdrcs.org", address: "7/5, Aurangzeb Road, Mohammadpur", city: "Dhaka", district: "Dhaka", lat: 23.7615, lng: 90.3608, hours: "24/7", priority: "high", rating: 4.6, reviews: 920 },
  { id: "bld-badhan", name: "Badhan Voluntary Blood Donors", nameBn: "বাঁধন স্বেচ্ছাসেবী ব্লাড ডোনার", category: "blood_bank", phone: "+880-1534-982674", whatsapp: "8801534982674", website: "https://badhan.org", address: "TSC, University of Dhaka", city: "Dhaka", district: "Dhaka", lat: 23.733, lng: 90.395, hours: { open: "08:00", close: "22:00" }, priority: "high", rating: 4.7, reviews: 1560 },
  // ============ MENTAL HEALTH ============
  { id: "mnt-kaan", name: "Kaan Pete Roi — Emotional Support", nameBn: "কান পেতে রই", category: "mental_health", phone: "+880-9612119911", website: "https://kaanpeteroi.org", address: "Confidential", city: "Dhaka", district: "Dhaka", lat: 23.7806, lng: 90.4193, hours: { open: "15:00", close: "03:00" }, priority: "high", rating: 4.8, reviews: 320, description: "Bangladesh's first emotional support helpline." },
  { id: "mnt-nimh", name: "National Institute of Mental Health (NIMH)", nameBn: "জাতীয় মানসিক স্বাস্থ্য ইনস্টিটিউট", category: "mental_health", phone: "+880-2-9112655", website: "https://nimh.gov.bd", address: "Sher-E-Bangla Nagar", city: "Dhaka", district: "Dhaka", lat: 23.7787, lng: 90.3669, hours: "24/7", priority: "high", rating: 4.4, reviews: 410 },
  // ============ COAST GUARD ============
  { id: "cst-hq", name: "Bangladesh Coast Guard HQ", nameBn: "বাংলাদেশ কোস্ট গার্ড সদর দপ্তর", category: "coast_guard", phone: "+880-2-48315364", website: "https://coastguard.gov.bd", address: "Coast Guard Building, Agargaon", city: "Dhaka", district: "Dhaka", lat: 23.7771, lng: 90.3789, hours: "24/7", priority: "high", rating: 4.5, reviews: 180 },
  { id: "cst-ctg", name: "Coast Guard East Zone, Chattogram", nameBn: "কোস্ট গার্ড পূর্ব জোন, চট্টগ্রাম", category: "coast_guard", phone: "+880-31-2502290", address: "Patenga Beach Road", city: "Chattogram", district: "Chattogram", lat: 22.2386, lng: 91.7892, hours: "24/7", priority: "high", rating: 4.4, reviews: 92 },
  // ============ ELECTRICITY ============
  { id: "elc-desco", name: "DESCO Emergency (16120)", nameBn: "ডেসকো জরুরি সেবা (১৬১২০)", category: "electricity", phone: "16120", website: "https://desco.org.bd", address: "DESCO Bhaban, Nikunja-2", city: "Dhaka", district: "Dhaka", lat: 23.8302, lng: 90.4172, hours: "24/7", priority: "high", rating: 4, reviews: 320, description: "Power outage hotline for North Dhaka (DESCO area)." },
  { id: "elc-dpdc", name: "DPDC Emergency (16116)", nameBn: "ডিপিডিসি জরুরি সেবা (১৬১১৬)", category: "electricity", phone: "16116", website: "https://dpdc.org.bd", address: "Bidyut Bhaban, Motijheel", city: "Dhaka", district: "Dhaka", lat: 23.728, lng: 90.4192, hours: "24/7", priority: "high", rating: 4, reviews: 410 },
  // ============ GAS ============
  { id: "gas-titas", name: "Titas Gas Emergency (16193)", nameBn: "তিতাস গ্যাস জরুরি (১৬১৯৩)", category: "gas", phone: "16193", website: "https://titasgas.org.bd", address: "Titas Gas Bhaban, Kawran Bazar", city: "Dhaka", district: "Dhaka", lat: 23.7507, lng: 90.3935, hours: "24/7", priority: "critical", rating: 4.1, reviews: 280 },
  // ============ RAILWAY ============
  { id: "rail-helpline", name: "Bangladesh Railway Helpline (163)", nameBn: "বাংলাদেশ রেলওয়ে হেল্পলাইন (১৬৩)", category: "railway", phone: "163", website: "https://railway.gov.bd", address: "Rail Bhaban, Abdul Gani Road", city: "Dhaka", district: "Dhaka", lat: 23.7297, lng: 90.4118, hours: "24/7", priority: "normal", rating: 4.2, reviews: 198 },
  // ============ PHARMACY (24h) ============
  { id: "phr-lazz-dhanmondi", name: "Lazz Pharma — Dhanmondi 24/7", nameBn: "লাজ ফার্মা — ধানমন্ডি ২৪/৭", category: "pharmacy", phone: "+880-9613787801", address: "House 1, Road 11, Dhanmondi", city: "Dhaka", district: "Dhaka", lat: 23.7458, lng: 90.3719, hours: "24/7", priority: "normal", rating: 4.5, reviews: 720 },
  { id: "phr-lazz-gulshan", name: "Lazz Pharma — Gulshan 24/7", nameBn: "লাজ ফার্মা — গুলশান ২৪/৭", category: "pharmacy", phone: "+880-9613787802", address: "Gulshan-1 Circle", city: "Dhaka", district: "Dhaka", lat: 23.7806, lng: 90.4146, hours: "24/7", priority: "normal", rating: 4.4, reviews: 640 },
  { id: "phr-tamanna-ctg", name: "Tamanna Pharmacy — Chattogram", nameBn: "তামান্না ফার্মেসি — চট্টগ্রাম", category: "pharmacy", phone: "+880-31-2854200", address: "GEC Circle, Chattogram", city: "Chattogram", district: "Chattogram", lat: 22.3593, lng: 91.8214, hours: "24/7", priority: "normal", rating: 4.3, reviews: 312 }
];
function findService(id) {
  return SERVICES.find((s) => s.id === id);
}
const CATEGORIES = [
  { id: "police", label: "Police", labelBn: "পুলিশ", short: "Police", shortBn: "পুলিশ", icon: "ShieldAlert", tone: "trust" },
  { id: "fire", label: "Fire Service", labelBn: "ফায়ার সার্ভিস", short: "Fire", shortBn: "ফায়ার", icon: "Flame", tone: "emergency" },
  { id: "ambulance", label: "Ambulance", labelBn: "অ্যাম্বুলেন্স", short: "Ambulance", shortBn: "অ্যাম্বুলেন্স", icon: "Ambulance", tone: "emergency" },
  { id: "hospital", label: "Hospital", labelBn: "হাসপাতাল", short: "Hospital", shortBn: "হাসপাতাল", icon: "Hospital", tone: "trust" },
  { id: "blood_bank", label: "Blood Bank", labelBn: "ব্লাড ব্যাংক", short: "Blood", shortBn: "ব্লাড", icon: "Droplet", tone: "emergency" },
  { id: "clinic", label: "Emergency Clinic", labelBn: "জরুরি ক্লিনিক", short: "Clinic", shortBn: "ক্লিনিক", icon: "Stethoscope", tone: "trust" },
  { id: "women_helpline", label: "Women Helpline", labelBn: "নারী হেল্পলাইন", short: "Women", shortBn: "নারী", icon: "HeartHandshake", tone: "emergency" },
  { id: "child_helpline", label: "Child Helpline", labelBn: "শিশু হেল্পলাইন", short: "Child", shortBn: "শিশু", icon: "Baby", tone: "warning" },
  { id: "disaster", label: "Disaster Helpline", labelBn: "দুর্যোগ হেল্পলাইন", short: "Disaster", shortBn: "দুর্যোগ", icon: "CloudLightning", tone: "warning" },
  { id: "electricity", label: "Electricity", labelBn: "বিদ্যুৎ", short: "Power", shortBn: "বিদ্যুৎ", icon: "Zap", tone: "warning" },
  { id: "gas", label: "Gas Emergency", labelBn: "গ্যাস জরুরি", short: "Gas", shortBn: "গ্যাস", icon: "Flame", tone: "warning" },
  { id: "coast_guard", label: "Coast Guard", labelBn: "কোস্ট গার্ড", short: "Coast", shortBn: "কোস্ট", icon: "Anchor", tone: "trust" },
  { id: "rescue", label: "Rescue Services", labelBn: "উদ্ধার সেবা", short: "Rescue", shortBn: "উদ্ধার", icon: "LifeBuoy", tone: "emergency" },
  { id: "mental_health", label: "Mental Health", labelBn: "মানসিক স্বাস্থ্য", short: "Mental", shortBn: "মানসিক", icon: "Brain", tone: "trust" },
  { id: "anti_corruption", label: "Anti-Corruption", labelBn: "দুর্নীতি দমন", short: "ACC", shortBn: "দুদক", icon: "Gavel", tone: "warning" },
  { id: "railway", label: "Railway Helpline", labelBn: "রেলওয়ে হেল্পলাইন", short: "Railway", shortBn: "রেল", icon: "TrainFront", tone: "trust" },
  { id: "pharmacy", label: "Pharmacy", labelBn: "ফার্মেসি", short: "Pharmacy", shortBn: "ফার্মেসি", icon: "Pill", tone: "success" }
];
const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
function catLabel(meta, lang) {
  return lang === "bn" ? meta.labelBn : meta.label;
}
function catShort(meta, lang) {
  return lang === "bn" ? meta.shortBn : meta.short;
}
const CITY_BN = {
  Dhaka: "ঢাকা",
  Chattogram: "চট্টগ্রাম",
  Sylhet: "সিলেট",
  Rajshahi: "রাজশাহী",
  Khulna: "খুলনা",
  Barishal: "বরিশাল",
  Rangpur: "রংপুর",
  Mymensingh: "ময়মনসিংহ"
};
function cityLabel(city, lang) {
  return lang === "bn" ? CITY_BN[city] ?? city : city;
}
const $$splitComponentImporter = () => import("./service._id-DA1LvT0t.js");
const $$splitErrorComponentImporter = () => import("./service._id-BDju8Qr6.js");
const $$splitNotFoundComponentImporter = () => import("./service._id-rzULOuVv.js");
const Route = createFileRoute("/service/$id")({
  loader: ({
    params
  }) => {
    const service = findService(params.id);
    if (!service) throw notFound();
    return {
      service
    };
  },
  head: ({
    params,
    loaderData
  }) => ({
    meta: loaderData?.service ? [{
      title: `${loaderData.service.name} — Red Signal`
    }, {
      name: "description",
      content: `Call ${loaderData.service.name} at ${loaderData.service.phone}. ${loaderData.service.address}, ${loaderData.service.city}.`
    }, {
      property: "og:title",
      content: `${loaderData.service.name} — Red Signal Bangladesh`
    }, {
      property: "og:description",
      content: `${CATEGORY_MAP[loaderData.service.category].label} — ${loaderData.service.address}`
    }, {
      property: "og:url",
      content: `https://direct-assist-go.crafted.app/service/${params.id}`
    }, ...loaderData.service.photo ? [{
      property: "og:image",
      content: loaderData.service.photo
    }] : []] : [],
    links: loaderData?.service ? [{
      rel: "canonical",
      href: `https://direct-assist-go.crafted.app/service/${params.id}`
    }] : []
  }),
  notFoundComponent: lazyRouteComponent($$splitNotFoundComponentImporter, "notFoundComponent"),
  errorComponent: lazyRouteComponent($$splitErrorComponentImporter, "errorComponent"),
  component: lazyRouteComponent($$splitComponentImporter, "component")
});
const SafetyTipsRoute = Route$6.update({
  id: "/safety-tips",
  path: "/safety-tips",
  getParentRoute: () => Route$7
});
const NearbyRoute = Route$5.update({
  id: "/nearby",
  path: "/nearby",
  getParentRoute: () => Route$7
});
const DirectoryRoute = Route$4.update({
  id: "/directory",
  path: "/directory",
  getParentRoute: () => Route$7
});
const ContactRoute = Route$3.update({
  id: "/contact",
  path: "/contact",
  getParentRoute: () => Route$7
});
const AboutRoute = Route$2.update({
  id: "/about",
  path: "/about",
  getParentRoute: () => Route$7
});
const IndexRoute = Route$1.update({
  id: "/",
  path: "/",
  getParentRoute: () => Route$7
});
const ServiceIdRoute = Route.update({
  id: "/service/$id",
  path: "/service/$id",
  getParentRoute: () => Route$7
});
const rootRouteChildren = {
  IndexRoute,
  AboutRoute,
  ContactRoute,
  DirectoryRoute,
  NearbyRoute,
  SafetyTipsRoute,
  ServiceIdRoute
};
const routeTree = Route$7._addFileChildren(rootRouteChildren)._addFileTypes();
const getRouter = () => {
  const queryClient = new QueryClient();
  const router2 = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0
  });
  return router2;
};
const router = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  getRouter
}, Symbol.toStringTag, { value: "Module" }));
export {
  CATEGORIES as C,
  Route$4 as R,
  SERVICES as S,
  CATEGORY_MAP as a,
  CITIES as b,
  Route as c,
  catLabel as d,
  catShort as e,
  cityLabel as f,
  cn as g,
  distanceKm as h,
  formatHours as i,
  isOpen as j,
  telHref as k,
  mapsDirHref as m,
  router as r,
  t,
  useLang as u,
  waHref as w
};
