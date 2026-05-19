import type { CategoryMeta, ServiceCategory } from "./types";

export const CATEGORIES: CategoryMeta[] = [
  { id: "police",          label: "Police",            labelBn: "পুলিশ",            short: "Police",    shortBn: "পুলিশ",      icon: "ShieldAlert",   tone: "trust" },
  { id: "fire",            label: "Fire Service",      labelBn: "ফায়ার সার্ভিস",     short: "Fire",      shortBn: "ফায়ার",      icon: "Flame",         tone: "emergency" },
  { id: "ambulance",       label: "Ambulance",         labelBn: "অ্যাম্বুলেন্স",       short: "Ambulance", shortBn: "অ্যাম্বুলেন্স", icon: "Ambulance",     tone: "emergency" },
  { id: "hospital",        label: "Hospital",          labelBn: "হাসপাতাল",          short: "Hospital",  shortBn: "হাসপাতাল",    icon: "Hospital",      tone: "trust" },
  { id: "blood_bank",      label: "Blood Bank",        labelBn: "ব্লাড ব্যাংক",       short: "Blood",     shortBn: "ব্লাড",       icon: "Droplet",       tone: "emergency" },
  { id: "clinic",          label: "Emergency Clinic",  labelBn: "জরুরি ক্লিনিক",      short: "Clinic",    shortBn: "ক্লিনিক",     icon: "Stethoscope",   tone: "trust" },
  { id: "women_helpline",  label: "Women Helpline",    labelBn: "নারী হেল্পলাইন",     short: "Women",     shortBn: "নারী",       icon: "HeartHandshake",tone: "emergency" },
  { id: "child_helpline",  label: "Child Helpline",    labelBn: "শিশু হেল্পলাইন",     short: "Child",     shortBn: "শিশু",       icon: "Baby",          tone: "warning" },
  { id: "disaster",        label: "Disaster Helpline", labelBn: "দুর্যোগ হেল্পলাইন",   short: "Disaster",  shortBn: "দুর্যোগ",     icon: "CloudLightning",tone: "warning" },
  { id: "electricity",     label: "Electricity",       labelBn: "বিদ্যুৎ",            short: "Power",     shortBn: "বিদ্যুৎ",     icon: "Zap",           tone: "warning" },
  { id: "gas",             label: "Gas Emergency",     labelBn: "গ্যাস জরুরি",        short: "Gas",       shortBn: "গ্যাস",       icon: "Flame",         tone: "warning" },
  { id: "coast_guard",     label: "Coast Guard",       labelBn: "কোস্ট গার্ড",        short: "Coast",     shortBn: "কোস্ট",       icon: "Anchor",        tone: "trust" },
  { id: "rescue",          label: "Rescue Services",   labelBn: "উদ্ধার সেবা",        short: "Rescue",    shortBn: "উদ্ধার",      icon: "LifeBuoy",      tone: "emergency" },
  { id: "mental_health",   label: "Mental Health",     labelBn: "মানসিক স্বাস্থ্য",    short: "Mental",    shortBn: "মানসিক",      icon: "Brain",         tone: "trust" },
  { id: "anti_corruption", label: "Anti-Corruption",   labelBn: "দুর্নীতি দমন",       short: "ACC",       shortBn: "দুদক",       icon: "Gavel",         tone: "warning" },
  { id: "railway",         label: "Railway Helpline",  labelBn: "রেলওয়ে হেল্পলাইন",   short: "Railway",   shortBn: "রেল",        icon: "TrainFront",    tone: "trust" },
  { id: "pharmacy",        label: "Pharmacy",          labelBn: "ফার্মেসি",           short: "Pharmacy",  shortBn: "ফার্মেসি",    icon: "Pill",          tone: "success" },
];

export const CATEGORY_MAP: Record<ServiceCategory, CategoryMeta> =
  Object.fromEntries(CATEGORIES.map((c) => [c.id, c])) as Record<ServiceCategory, CategoryMeta>;

export function catLabel(meta: CategoryMeta, lang: "en" | "bn") {
  return lang === "bn" ? meta.labelBn : meta.label;
}
export function catShort(meta: CategoryMeta, lang: "en" | "bn") {
  return lang === "bn" ? meta.shortBn : meta.short;
}

export const CITY_BN: Record<string, string> = {
  Dhaka: "ঢাকা",
  Chattogram: "চট্টগ্রাম",
  Sylhet: "সিলেট",
  Rajshahi: "রাজশাহী",
  Khulna: "খুলনা",
  Barishal: "বরিশাল",
  Rangpur: "রংপুর",
  Mymensingh: "ময়মনসিংহ",
};

export function cityLabel(city: string, lang: "en" | "bn") {
  return lang === "bn" ? (CITY_BN[city] ?? city) : city;
}

