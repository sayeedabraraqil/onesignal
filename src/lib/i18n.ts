import { useEffect, useState } from "react";

export type Lang = "bn" | "en";

const KEY = "ec.lang";
const listeners = new Set<() => void>();

function read(): Lang {
  if (typeof window === "undefined") return "bn";
  return (localStorage.getItem(KEY) as Lang) || "bn";
}

export function setLang(l: Lang) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, l);
  document.documentElement.lang = l;
  listeners.forEach((fn) => fn());
}

// SSR-safe: always returns "bn" on the server and on the first client render
// (matching the SSR HTML), then re-reads localStorage in an effect to avoid
// hydration mismatches. Subscribes to setLang updates for live language switching.
export function useLang(): Lang {
  const [lang, setLangState] = useState<Lang>("bn");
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

type Dict = Record<string, { en: string; bn: string }>;

export const STR = {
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
    bn: "বাংলাদেশজুড়ে পুলিশ, ফায়ার সার্ভিস, অ্যাম্বুলেন্স, হাসপাতাল, ব্লাড ব্যাংক — এক ক্লিকে।",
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
    bn: "বর্ষায় সতর্ক থাকুন। আবহাওয়া অধিদপ্তরের আপডেট অনুসরণ করুন এবং জরুরি নম্বরগুলো হাতের কাছে রাখুন।",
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
    bn: "নম্বর ও ঠিকানাগুলো বাংলাদেশ সরকারের প্রকাশ্য তথ্যসূত্র থেকে সংগৃহীত। প্রকৃত জরুরি অবস্থায় ব্যবহারের আগে যাচাই করুন — ৯৯৯ ডায়াল করুন।",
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
    bn: "ইমার্জেন্সি কানেক্ট বাংলাদেশ — ৬৪টি জেলার যাচাইকৃত জরুরি সেবার একটি দ্রুতগতির ডিরেক্টরি। সবচেয়ে কঠিন মুহূর্তেও, ধীর নেটওয়ার্কে, চাপের মধ্যেও কাজ করার জন্য তৈরি।",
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
    bn: "নম্বর ও ঠিকানা বাংলাদেশ সরকার ও এনজিওর প্রকাশ্য তথ্যসূত্র থেকে নেওয়া। স্থানীয় জরুরি নম্বর সর্বদা যাচাই করুন; প্রকৃত জরুরি অবস্থায় সরাসরি ৯৯৯ ডায়াল করুন — পুলিশ, ফায়ার সার্ভিস ও অ্যাম্বুলেন্সের টোল-ফ্রি জাতীয় জরুরি লাইন।",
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
  antiCorruption: { en: "Anti-Corruption", bn: "দুর্নীতি দমন" },

} as const;

export type StrKey = keyof typeof STR;

export function t(key: StrKey, lang: Lang): string {
  return STR[key][lang];
}
