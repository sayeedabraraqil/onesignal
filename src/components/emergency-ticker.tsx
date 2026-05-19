import { AlertTriangle } from "lucide-react";
import { useLang, t } from "@/lib/i18n";

const ALERTS = {
  en: [
    "Monsoon advisory: heavy rainfall expected across Dhaka, Chattogram & Sylhet — drive carefully.",
    "Cyclone preparedness: keep dry food, water and torchlight ready in coastal districts.",
    "Blood needed (B-) at Dhaka Medical College Hospital — call Quantum Foundation 01714-010103.",
    "Flood helpline 1090 — 24/7 free call from any Bangladesh mobile.",
    "Dial 999 for Police, Fire Service or Ambulance — toll-free across Bangladesh.",
    "Women & Child violence helpline 109 — free, confidential, 24/7.",
  ],
  bn: [
    "বর্ষা সতর্কতা: ঢাকা, চট্টগ্রাম ও সিলেটে ভারী বৃষ্টিপাতের সম্ভাবনা — সাবধানে চলাচল করুন।",
    "ঘূর্ণিঝড় প্রস্তুতি: উপকূলীয় জেলাগুলোতে শুকনো খাবার, পানি ও টর্চলাইট প্রস্তুত রাখুন।",
    "ঢাকা মেডিকেল কলেজ হাসপাতালে B- রক্ত প্রয়োজন — কোয়ান্টাম ফাউন্ডেশন ০১৭১৪-০১০১০৩।",
    "বন্যা হেল্পলাইন ১০৯০ — যেকোনো বাংলাদেশি মোবাইল থেকে ২৪/৭ বিনামূল্যে কল।",
    "পুলিশ, ফায়ার সার্ভিস বা অ্যাম্বুলেন্সের জন্য ৯৯৯ ডায়াল করুন — সারা দেশে টোল-ফ্রি।",
    "নারী ও শিশু নির্যাতন হেল্পলাইন ১০৯ — বিনামূল্যে, গোপনীয়, ২৪/৭।",
  ],
};

export function EmergencyTicker() {
  const lang = useLang();
  const items = [...ALERTS[lang], ...ALERTS[lang]];
  return (
    <div className="overflow-hidden border-y border-border bg-card/60">
      <div className="mx-auto flex max-w-7xl items-stretch">
        <div className="flex shrink-0 items-center gap-2 bg-emergency-grad px-4 py-2 text-xs font-bold uppercase tracking-wider text-emergency-foreground">
          <AlertTriangle className="h-4 w-4" />
          {t("liveAlerts", lang)}
        </div>
        <div className="relative flex-1 overflow-hidden">
          <div className="marquee whitespace-nowrap py-2 text-sm text-muted-foreground">
            {items.map((a, i) => (
              <span key={i} className="mx-8 inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emergency" />
                {a}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
