import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Flame, HeartPulse, Activity, CloudLightning, Droplet, Brain, Phone } from "lucide-react";
import { useLang } from "@/lib/i18n";

export const Route = createFileRoute("/safety-tips")({
  head: () => ({
    meta: [
      { title: "নিরাপত্তা টিপস — Red Signal Bangladesh" },
      { name: "description", content: "ফায়ার, চিকিৎসা, দুর্যোগ ও মানসিক স্বাস্থ্য জরুরি অবস্থার জন্য দ্রুত নিরাপত্তা গাইড।" },
      { property: "og:title", content: "Safety Tips — Red Signal Bangladesh" },
      { property: "og:description", content: "প্রস্তুত থাকুন। শান্ত থাকুন। জীবন বাঁচান।" },
      { property: "og:url", content: "https://direct-assist-go.crafted.app/safety-tips" },
    ],
    links: [
      { rel: "canonical", href: "https://direct-assist-go.crafted.app/safety-tips" },
    ],
  }),
  component: SafetyTips,
});

type Tip = { icon: typeof Flame; color: string; title: { en: string; bn: string }; steps: { en: string; bn: string }[] };

const TIPS: Tip[] = [
  { icon: Flame, color: "emergency",
    title: { en: "Fire emergency", bn: "অগ্নিকাণ্ড" },
    steps: [
      { en: "Get out, stay out, call the fire service immediately.", bn: "বের হয়ে যান, আবার ঢুকবেন না, সাথে সাথে ৯৯৯-এ ফায়ার সার্ভিস কল করুন।" },
      { en: "Stay low — smoke rises. Cover your nose with a damp cloth.", bn: "নিচু হয়ে চলুন — ধোঁয়া উপরে ওঠে। ভেজা কাপড়ে নাক ঢাকুন।" },
      { en: "Never use elevators. Feel doors before opening — if hot, find another exit.", bn: "কখনই লিফট ব্যবহার করবেন না। দরজা খোলার আগে গরম কিনা পরীক্ষা করুন।" },
      { en: "If clothes catch fire: stop, drop, and roll.", bn: "কাপড়ে আগুন লাগলে: থামুন, শুয়ে পড়ুন, গড়াগড়ি দিন।" },
    ]},
  { icon: HeartPulse, color: "emergency",
    title: { en: "Cardiac arrest / CPR", bn: "হৃদরোগ / সিপিআর" },
    steps: [
      { en: "Check responsiveness and breathing. Call ambulance immediately.", bn: "সাড়া ও শ্বাস পরীক্ষা করুন। সাথে সাথে অ্যাম্বুলেন্স ১৯৯৪-৯৯৯৯৯৯ কল করুন।" },
      { en: "Place hands center of chest. Push hard and fast — 100–120 per minute.", bn: "বুকের মাঝখানে হাত রাখুন। জোরে ও দ্রুত চাপ দিন — মিনিটে ১০০-১২০ বার।" },
      { en: "Use an AED if available; follow voice prompts.", bn: "AED থাকলে ব্যবহার করুন; নির্দেশনা অনুসরণ করুন।" },
      { en: "Continue CPR until help arrives or person revives.", bn: "সাহায্য না আসা পর্যন্ত বা ব্যক্তি সাড়া দেওয়া পর্যন্ত সিপিআর চালিয়ে যান।" },
    ]},
  { icon: Activity, color: "trust",
    title: { en: "Severe bleeding", bn: "অতিরিক্ত রক্তক্ষরণ" },
    steps: [
      { en: "Apply firm direct pressure with clean cloth.", bn: "পরিষ্কার কাপড় দিয়ে ক্ষতস্থানে দৃঢ় চাপ দিন।" },
      { en: "Elevate the wound above heart level if possible.", bn: "সম্ভব হলে ক্ষতস্থান হৃদপিণ্ডের উপরে রাখুন।" },
      { en: "Do not remove embedded objects — stabilize them.", bn: "ক্ষতস্থানে আটকে থাকা বস্তু সরাবেন না — স্থির রাখুন।" },
      { en: "Call ambulance and keep the person warm and still.", bn: "অ্যাম্বুলেন্স কল করুন এবং রোগীকে উষ্ণ ও স্থির রাখুন।" },
    ]},
  { icon: CloudLightning, color: "warning",
    title: { en: "Cyclone & flood", bn: "ঘূর্ণিঝড় ও বন্যা" },
    steps: [
      { en: "Listen to BMD warnings. Move to nearest cyclone shelter early.", bn: "আবহাওয়া অধিদপ্তরের সতর্কতা শুনুন। আগে থেকে নিকটতম সাইক্লোন শেল্টারে যান।" },
      { en: "Keep dry food, water, torchlight, ID and important documents ready.", bn: "শুকনো খাবার, পানি, টর্চলাইট, পরিচয়পত্র ও গুরুত্বপূর্ণ কাগজপত্র প্রস্তুত রাখুন।" },
      { en: "Avoid flooded roads — even shallow water can sweep you away.", bn: "প্লাবিত রাস্তা এড়িয়ে চলুন — অল্প পানিও আপনাকে ভাসিয়ে নিতে পারে।" },
      { en: "Call disaster helpline 1090 for help and updates.", bn: "সাহায্য ও আপডেটের জন্য দুর্যোগ হেল্পলাইন ১০৯০-এ কল করুন।" },
    ]},
  { icon: Droplet, color: "emergency",
    title: { en: "Choking", bn: "শ্বাসরোধ" },
    steps: [
      { en: "Encourage coughing if the person can breathe.", bn: "যদি শ্বাস নিতে পারে, কাশতে উৎসাহ দিন।" },
      { en: "If not: 5 back blows between shoulder blades.", bn: "যদি না পারে: কাঁধের মাঝে ৫ বার পিঠে আঘাত করুন।" },
      { en: "Then 5 abdominal thrusts (Heimlich maneuver).", bn: "তারপর পেটে ৫ বার চাপ দিন (হেইমলিক কৌশল)।" },
      { en: "Repeat until object dislodges or call ambulance.", bn: "বস্তু বের না হওয়া পর্যন্ত পুনরাবৃত্তি করুন বা অ্যাম্বুলেন্স কল করুন।" },
    ]},
  { icon: Brain, color: "trust",
    title: { en: "Mental health crisis", bn: "মানসিক সংকট" },
    steps: [
      { en: "Stay calm. Listen without judgment.", bn: "শান্ত থাকুন। বিচার না করে শুনুন।" },
      { en: "Remove access to means of harm if safe to do so.", bn: "ক্ষতিকর কিছু কাছ থেকে সরিয়ে রাখুন।" },
      { en: "Call Kaan Pete Roi (09612-119911) — you are not alone.", bn: "কান পেতে রই (০৯৬১২-১১৯৯১১)-এ কল করুন — আপনি একা নন।" },
      { en: "Stay with the person until professional help arrives.", bn: "পেশাদার সাহায্য না আসা পর্যন্ত পাশে থাকুন।" },
    ]},
];

const TONE: Record<string, string> = {
  emergency: "bg-emergency-grad text-emergency-foreground shadow-emergency",
  trust: "bg-trust-grad text-trust-foreground shadow-soft",
  warning: "bg-warning text-warning-foreground shadow-soft",
};

function SafetyTips() {
  const lang = useLang();
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-trust">{lang === "bn" ? "প্রস্তুত থাকুন" : "Be prepared"}</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">{lang === "bn" ? "জীবন বাঁচানোর নিরাপত্তা টিপস" : "Safety tips that save lives"}</h1>
        <p className="mt-3 text-muted-foreground">{lang === "bn" ? "সাধারণ জরুরি অবস্থার জন্য দ্রুত ও স্পষ্ট পদক্ষেপ। সংরক্ষণ করুন — এবং অন্যদের সাথে শেয়ার করুন।" : "Quick, clear steps for the most common emergencies. Save these — and share them."}</p>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {TIPS.map((tip, i) => {
          const Icon = tip.icon;
          return (
            <motion.div
              key={tip.title.en}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="rounded-3xl border border-border bg-card p-6 shadow-soft transition hover:shadow-lift"
            >
              <span className={`grid h-12 w-12 place-items-center rounded-2xl ${TONE[tip.color]}`}>
                <Icon className="h-6 w-6" />
              </span>
              <h2 className="mt-4 text-lg font-bold">{tip.title[lang]}</h2>
              <ol className="mt-3 space-y-2 text-sm text-muted-foreground">
                {tip.steps.map((s, idx) => (
                  <li key={idx} className="flex gap-3">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold text-accent-foreground">{idx + 1}</span>
                    <span>{s[lang]}</span>
                  </li>
                ))}
              </ol>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-12 flex flex-col items-center gap-3 rounded-3xl bg-emergency-grad p-8 text-center text-emergency-foreground shadow-emergency">
        <h2 className="text-2xl font-extrabold">{lang === "bn" ? "প্রকৃত জরুরি অবস্থায় এখনই ডায়াল করুন।" : "In a real emergency in Bangladesh, dial now."}</h2>
        <a href="tel:999" className="inline-flex items-center gap-2 rounded-full bg-card px-6 py-3 text-emergency shadow-soft transition hover:scale-105">
          <Phone className="h-5 w-5" /> {lang === "bn" ? "৯৯৯ কল করুন" : "Call 999"}
        </a>
        <p className="text-xs opacity-90">{lang === "bn" ? "অ্যাম্বুলেন্স: ১৯৯৪-৯৯৯৯৯৯ · নারী ও শিশু: ১০৯ · দুর্যোগ: ১০৯০" : "Ambulance: 1994-999999 · Women & Child: 109 · Disaster: 1090"}</p>
      </div>
    </div>
  );
}
