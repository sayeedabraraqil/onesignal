import type { Service } from "@/lib/types";

// Bangladesh districts featured in the directory
export const CITIES = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Rangpur",
  "Mymensingh",
] as const;

export const DISTRICTS = CITIES;

export const SERVICES: Service[] = [
  // ============ NATIONAL HELPLINES (city pinned to Dhaka HQ) ============
  { id: "nat-999", name: "National Emergency Service (999)", nameBn: "জাতীয় জরুরি সেবা (৯৯৯)", category: "police", phone: "999", address: "Police Headquarters, Phoenix Road", city: "Dhaka", district: "Dhaka", lat: 23.7308, lng: 90.4142, hours: "24/7", priority: "critical", rating: 4.8, reviews: 9800, website: "https://999.gov.bd", description: "Single emergency number for Police, Fire Service, and Ambulance across Bangladesh." },
  { id: "nat-109", name: "National Helpline for Violence Against Women & Children (109)", nameBn: "নারী ও শিশু নির্যাতন প্রতিরোধে হেল্পলাইন (১০৯)", category: "women_helpline", phone: "109", address: "MoWCA, Bangladesh Secretariat", city: "Dhaka", district: "Dhaka", lat: 23.7340, lng: 90.4071, hours: "24/7", priority: "critical", rating: 4.7, reviews: 1200, description: "Free, confidential helpline for women and children facing violence." },
  { id: "nat-10921", name: "National Helpline Center for Violence Against Women (10921)", nameBn: "নারী নির্যাতন প্রতিরোধে হেল্পলাইন (১০৯২১)", category: "women_helpline", phone: "10921", address: "MoWCA Helpline Center", city: "Dhaka", district: "Dhaka", lat: 23.7348, lng: 90.4068, hours: "24/7", priority: "critical", rating: 4.6, reviews: 540 },
  { id: "nat-1098", name: "Child Helpline 1098", nameBn: "শিশু সহায়তা ১০৯৮", category: "child_helpline", phone: "1098", address: "Department of Social Services", city: "Dhaka", district: "Dhaka", lat: 23.7390, lng: 90.4007, hours: "24/7", priority: "critical", rating: 4.7, reviews: 880 },
  { id: "nat-106", name: "Anti-Corruption Commission Hotline (106)", nameBn: "দুর্নীতি দমন কমিশন হটলাইন (১০৬)", category: "anti_corruption", phone: "106", address: "ACC, Segunbagicha", city: "Dhaka", district: "Dhaka", lat: 23.7350, lng: 90.4125, hours: { open: "09:00", close: "17:00" }, priority: "high", rating: 4.4, reviews: 320, website: "https://acc.org.bd" },
  { id: "nat-1090", name: "Disaster Management Helpline (1090)", nameBn: "দুর্যোগ ব্যবস্থাপনা হেল্পলাইন (১০৯০)", category: "disaster", phone: "1090", address: "Disaster Management Bhaban, Mohakhali", city: "Dhaka", district: "Dhaka", lat: 23.7798, lng: 90.4060, hours: "24/7", priority: "critical", rating: 4.7, reviews: 410, description: "Cyclone, flood and disaster early-warning helpline operated by BMD & DDM." },

  // ============ POLICE STATIONS ============
  { id: "pol-dmp-ramna", name: "Ramna Model Thana (DMP)", nameBn: "রমনা মডেল থানা", category: "police", phone: "+880-2-9663259", whatsapp: "8801320037770", address: "Ramna, Minto Road", city: "Dhaka", district: "Dhaka", lat: 23.7370, lng: 90.4030, hours: "24/7", priority: "critical", rating: 4.3, reviews: 210 },
  { id: "pol-dmp-gulshan", name: "Gulshan Model Thana (DMP)", nameBn: "গুলশান মডেল থানা", category: "police", phone: "+880-2-9889450", address: "House 117, Road 41, Gulshan-2", city: "Dhaka", district: "Dhaka", lat: 23.7935, lng: 90.4143, hours: "24/7", priority: "critical", rating: 4.4, reviews: 312 },
  { id: "pol-dmp-dhanmondi", name: "Dhanmondi Model Thana (DMP)", nameBn: "ধানমন্ডি মডেল থানা", category: "police", phone: "+880-2-9676325", address: "Road 2, Dhanmondi", city: "Dhaka", district: "Dhaka", lat: 23.7461, lng: 90.3742, hours: "24/7", priority: "critical", rating: 4.2, reviews: 188 },
  { id: "pol-ctg-kotwali", name: "Kotwali Police Station, Chattogram", nameBn: "কোতোয়ালী থানা, চট্টগ্রাম", category: "police", phone: "+880-31-619795", address: "Laldighi, Kotwali", city: "Chattogram", district: "Chattogram", lat: 22.3357, lng: 91.8329, hours: "24/7", priority: "critical", rating: 4.1, reviews: 94 },
  { id: "pol-syl-kotwali", name: "Kotwali Police Station, Sylhet", nameBn: "কোতোয়ালী থানা, সিলেট", category: "police", phone: "+880-821-716050", address: "Bandar Bazar, Sylhet", city: "Sylhet", district: "Sylhet", lat: 24.8949, lng: 91.8687, hours: "24/7", priority: "critical", rating: 4.0, reviews: 71 },
  { id: "pol-raj-boalia", name: "Boalia Model Thana, Rajshahi", nameBn: "বোয়ালিয়া মডেল থানা, রাজশাহী", category: "police", phone: "+880-721-772211", address: "Greater Road, Boalia", city: "Rajshahi", district: "Rajshahi", lat: 24.3636, lng: 88.6241, hours: "24/7", priority: "critical", rating: 4.2, reviews: 58 },
  { id: "pol-khu-sadar", name: "Khulna Sadar Thana", nameBn: "খুলনা সদর থানা", category: "police", phone: "+880-41-720311", address: "KDA Avenue, Khulna", city: "Khulna", district: "Khulna", lat: 22.8456, lng: 89.5403, hours: "24/7", priority: "critical", rating: 4.1, reviews: 64 },
  { id: "pol-bar-kotwali", name: "Kotwali Model Thana, Barishal", nameBn: "কোতোয়ালী মডেল থানা, বরিশাল", category: "police", phone: "+880-431-2176633", address: "Sadar Road, Barishal", city: "Barishal", district: "Barishal", lat: 22.7010, lng: 90.3535, hours: "24/7", priority: "critical", rating: 4.0, reviews: 42 },

  // ============ FIRE SERVICE ============
  { id: "fir-fsd-hq", name: "Fire Service & Civil Defence HQ", nameBn: "ফায়ার সার্ভিস ও সিভিল ডিফেন্স সদর দপ্তর", category: "fire", phone: "999", whatsapp: "8801713038181", address: "Kazi Alauddin Road, Fulbaria", city: "Dhaka", district: "Dhaka", lat: 23.7223, lng: 90.4108, hours: "24/7", priority: "critical", rating: 4.7, reviews: 880, website: "https://fireservice.gov.bd" },
  { id: "fir-mohammadpur", name: "Mohammadpur Fire Station", nameBn: "মোহাম্মদপুর ফায়ার স্টেশন", category: "fire", phone: "+880-2-9116597", address: "Asad Avenue, Mohammadpur", city: "Dhaka", district: "Dhaka", lat: 23.7635, lng: 90.3589, hours: "24/7", priority: "critical", rating: 4.6, reviews: 210 },
  { id: "fir-ctg-agrabad", name: "Agrabad Fire Station, Chattogram", nameBn: "আগ্রাবাদ ফায়ার স্টেশন", category: "fire", phone: "+880-31-716936", address: "Agrabad Commercial Area", city: "Chattogram", district: "Chattogram", lat: 22.3303, lng: 91.8155, hours: "24/7", priority: "critical", rating: 4.5, reviews: 156 },

  // ============ AMBULANCE ============
  { id: "amb-nat", name: "National Ambulance Emergency", nameBn: "জাতীয় অ্যাম্বুলেন্স জরুরি সেবা", category: "ambulance", phone: "1994-999999", whatsapp: "8801994999999", address: "National Ambulance Service", city: "Dhaka", district: "Dhaka", lat: 23.7390, lng: 90.4067, hours: "24/7", priority: "critical", rating: 4.7, reviews: 540 },
  { id: "amb-anjuman", name: "Anjuman Mufidul Islam Ambulance", nameBn: "আঞ্জুমানে মফিদুল ইসলাম অ্যাম্বুলেন্স", category: "ambulance", phone: "+880-2-9359753", address: "78, Kazi Alauddin Road", city: "Dhaka", district: "Dhaka", lat: 23.7228, lng: 90.4101, hours: "24/7", priority: "critical", rating: 4.6, reviews: 1320 },
  { id: "amb-redcrescent", name: "Bangladesh Red Crescent Ambulance", nameBn: "বাংলাদেশ রেড ক্রিসেন্ট অ্যাম্বুলেন্স", category: "ambulance", phone: "+880-2-9352226", address: "684-686, Bara Maghbazar", city: "Dhaka", district: "Dhaka", lat: 23.7472, lng: 90.4052, hours: "24/7", priority: "critical", rating: 4.5, reviews: 410 },

  // ============ HOSPITALS ============
  { id: "hos-dmch", name: "Dhaka Medical College Hospital", nameBn: "ঢাকা মেডিকেল কলেজ হাসপাতাল", category: "hospital", phone: "+880-2-55165088", email: "info@dmch.gov.bd", website: "https://dmch.gov.bd", address: "Bakshibazar, Secretariat Road", city: "Dhaka", district: "Dhaka", lat: 23.7256, lng: 90.3977, hours: "24/7", priority: "critical", emergencyDept: true, rating: 4.3, reviews: 4820, photo: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1200", description: "Largest government tertiary care hospital in Bangladesh, with 24/7 emergency department." },
  { id: "hos-square", name: "Square Hospital Ltd.", nameBn: "স্কয়ার হাসপাতাল", category: "hospital", phone: "+880-2-8159457", whatsapp: "8801713060800", website: "https://squarehospital.com", email: "info@squarehospital.com", address: "18/F, Bir Uttam Qazi Nuruzzaman Sarak, West Panthapath", city: "Dhaka", district: "Dhaka", lat: 23.7521, lng: 90.3833, hours: "24/7", priority: "critical", emergencyDept: true, rating: 4.6, reviews: 3210 },
  { id: "hos-evercare", name: "Evercare Hospital Dhaka", nameBn: "এভারকেয়ার হাসপাতাল ঢাকা", category: "hospital", phone: "+880-2-8431661", whatsapp: "8801994567711", website: "https://evercarebd.com", address: "Plot 81, Block E, Bashundhara R/A", city: "Dhaka", district: "Dhaka", lat: 23.8159, lng: 90.4257, hours: "24/7", priority: "critical", emergencyDept: true, rating: 4.7, reviews: 2890 },
  { id: "hos-united", name: "United Hospital Dhaka", nameBn: "ইউনাইটেড হাসপাতাল ঢাকা", category: "hospital", phone: "+880-2-8836444", whatsapp: "8801914001234", website: "https://uhlbd.com", address: "Plot 15, Road 71, Gulshan-2", city: "Dhaka", district: "Dhaka", lat: 23.8024, lng: 90.4191, hours: "24/7", priority: "critical", emergencyDept: true, rating: 4.6, reviews: 2510 },
  { id: "hos-popular", name: "Popular Medical College Hospital", nameBn: "পপুলার মেডিকেল কলেজ হাসপাতাল", category: "hospital", phone: "+880-2-9669301", website: "https://populardiagnostic.com", address: "House 25, Road 2, Dhanmondi", city: "Dhaka", district: "Dhaka", lat: 23.7466, lng: 90.3760, hours: "24/7", priority: "high", emergencyDept: true, rating: 4.4, reviews: 1820 },
  { id: "hos-nhf", name: "National Heart Foundation Hospital", nameBn: "জাতীয় হৃদরোগ ফাউন্ডেশন হাসপাতাল", category: "hospital", phone: "+880-2-58054708", website: "https://nhf.org.bd", address: "Plot 7/2, Section 2, Mirpur", city: "Dhaka", district: "Dhaka", lat: 23.8108, lng: 90.3654, hours: "24/7", priority: "critical", emergencyDept: true, rating: 4.5, reviews: 1640 },
  { id: "hos-cmch", name: "Chattogram Medical College Hospital", nameBn: "চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল", category: "hospital", phone: "+880-31-2502061", website: "https://cmch.gov.bd", address: "K B Fazlul Kader Road, Panchlaish", city: "Chattogram", district: "Chattogram", lat: 22.3597, lng: 91.8307, hours: "24/7", priority: "critical", emergencyDept: true, rating: 4.2, reviews: 2210 },
  { id: "hos-rmch", name: "Rajshahi Medical College Hospital", nameBn: "রাজশাহী মেডিকেল কলেজ হাসপাতাল", category: "hospital", phone: "+880-721-772150", website: "https://rmch.gov.bd", address: "Laxmipur, Rajshahi", city: "Rajshahi", district: "Rajshahi", lat: 24.3712, lng: 88.6011, hours: "24/7", priority: "critical", emergencyDept: true, rating: 4.2, reviews: 1430 },
  { id: "hos-osmani", name: "Sylhet MAG Osmani Medical College Hospital", nameBn: "সিলেট এম এ জি ওসমানী মেডিকেল কলেজ হাসপাতাল", category: "hospital", phone: "+880-821-713667", website: "https://sylhetmag.gov.bd", address: "Medical Road, Sylhet", city: "Sylhet", district: "Sylhet", lat: 24.9001, lng: 91.8587, hours: "24/7", priority: "critical", emergencyDept: true, rating: 4.3, reviews: 1280 },
  { id: "hos-khu-kmch", name: "Khulna Medical College Hospital", nameBn: "খুলনা মেডিকেল কলেজ হাসপাতাল", category: "hospital", phone: "+880-41-760350", address: "Boyra, Khulna", city: "Khulna", district: "Khulna", lat: 22.8460, lng: 89.5274, hours: "24/7", priority: "critical", emergencyDept: true, rating: 4.1, reviews: 980 },

  // ============ BLOOD BANKS ============
  { id: "bld-quantum", name: "Quantum Foundation Blood Bank", nameBn: "কোয়ান্টাম ফাউন্ডেশন ব্লাড ব্যাংক", category: "blood_bank", phone: "+880-2-9351794", whatsapp: "8801714010103", website: "https://quantummethod.org.bd/blood", address: "31/V, Shilpacharya Zainul Abedin Sarak, Shantinagar", city: "Dhaka", district: "Dhaka", lat: 23.7402, lng: 90.4159, hours: "24/7", priority: "critical", rating: 4.8, reviews: 2110, description: "Largest voluntary blood donor network in Bangladesh." },
  { id: "bld-sandhani", name: "Sandhani — DMC Unit", nameBn: "সন্ধানী — ডিএমসি ইউনিট", category: "blood_bank", phone: "+880-2-55165760", website: "https://sandhani.org", address: "Dhaka Medical College, Bakshibazar", city: "Dhaka", district: "Dhaka", lat: 23.7253, lng: 90.3973, hours: "24/7", priority: "high", rating: 4.7, reviews: 1340 },
  { id: "bld-redcrescent", name: "Red Crescent Blood Centre", nameBn: "রেড ক্রিসেন্ট ব্লাড সেন্টার", category: "blood_bank", phone: "+880-2-9330188", whatsapp: "8801811458524", website: "https://bdrcs.org", address: "7/5, Aurangzeb Road, Mohammadpur", city: "Dhaka", district: "Dhaka", lat: 23.7615, lng: 90.3608, hours: "24/7", priority: "high", rating: 4.6, reviews: 920 },
  { id: "bld-badhan", name: "Badhan Voluntary Blood Donors", nameBn: "বাঁধন স্বেচ্ছাসেবী ব্লাড ডোনার", category: "blood_bank", phone: "+880-1534-982674", whatsapp: "8801534982674", website: "https://badhan.org", address: "TSC, University of Dhaka", city: "Dhaka", district: "Dhaka", lat: 23.7330, lng: 90.3950, hours: { open: "08:00", close: "22:00" }, priority: "high", rating: 4.7, reviews: 1560 },

  // ============ MENTAL HEALTH ============
  { id: "mnt-kaan", name: "Kaan Pete Roi — Emotional Support", nameBn: "কান পেতে রই", category: "mental_health", phone: "+880-9612119911", website: "https://kaanpeteroi.org", address: "Confidential", city: "Dhaka", district: "Dhaka", lat: 23.7806, lng: 90.4193, hours: { open: "15:00", close: "03:00" }, priority: "high", rating: 4.8, reviews: 320, description: "Bangladesh's first emotional support helpline." },
  { id: "mnt-nimh", name: "National Institute of Mental Health (NIMH)", nameBn: "জাতীয় মানসিক স্বাস্থ্য ইনস্টিটিউট", category: "mental_health", phone: "+880-2-9112655", website: "https://nimh.gov.bd", address: "Sher-E-Bangla Nagar", city: "Dhaka", district: "Dhaka", lat: 23.7787, lng: 90.3669, hours: "24/7", priority: "high", rating: 4.4, reviews: 410 },

  // ============ COAST GUARD ============
  { id: "cst-hq", name: "Bangladesh Coast Guard HQ", nameBn: "বাংলাদেশ কোস্ট গার্ড সদর দপ্তর", category: "coast_guard", phone: "+880-2-48315364", website: "https://coastguard.gov.bd", address: "Coast Guard Building, Agargaon", city: "Dhaka", district: "Dhaka", lat: 23.7771, lng: 90.3789, hours: "24/7", priority: "high", rating: 4.5, reviews: 180 },
  { id: "cst-ctg", name: "Coast Guard East Zone, Chattogram", nameBn: "কোস্ট গার্ড পূর্ব জোন, চট্টগ্রাম", category: "coast_guard", phone: "+880-31-2502290", address: "Patenga Beach Road", city: "Chattogram", district: "Chattogram", lat: 22.2386, lng: 91.7892, hours: "24/7", priority: "high", rating: 4.4, reviews: 92 },

  // ============ ELECTRICITY ============
  { id: "elc-desco", name: "DESCO Emergency (16120)", nameBn: "ডেসকো জরুরি সেবা (১৬১২০)", category: "electricity", phone: "16120", website: "https://desco.org.bd", address: "DESCO Bhaban, Nikunja-2", city: "Dhaka", district: "Dhaka", lat: 23.8302, lng: 90.4172, hours: "24/7", priority: "high", rating: 4.0, reviews: 320, description: "Power outage hotline for North Dhaka (DESCO area)." },
  { id: "elc-dpdc", name: "DPDC Emergency (16116)", nameBn: "ডিপিডিসি জরুরি সেবা (১৬১১৬)", category: "electricity", phone: "16116", website: "https://dpdc.org.bd", address: "Bidyut Bhaban, Motijheel", city: "Dhaka", district: "Dhaka", lat: 23.7280, lng: 90.4192, hours: "24/7", priority: "high", rating: 4.0, reviews: 410 },

  // ============ GAS ============
  { id: "gas-titas", name: "Titas Gas Emergency (16193)", nameBn: "তিতাস গ্যাস জরুরি (১৬১৯৩)", category: "gas", phone: "16193", website: "https://titasgas.org.bd", address: "Titas Gas Bhaban, Kawran Bazar", city: "Dhaka", district: "Dhaka", lat: 23.7507, lng: 90.3935, hours: "24/7", priority: "critical", rating: 4.1, reviews: 280 },

  // ============ RAILWAY ============
  { id: "rail-helpline", name: "Bangladesh Railway Helpline (163)", nameBn: "বাংলাদেশ রেলওয়ে হেল্পলাইন (১৬৩)", category: "railway", phone: "163", website: "https://railway.gov.bd", address: "Rail Bhaban, Abdul Gani Road", city: "Dhaka", district: "Dhaka", lat: 23.7297, lng: 90.4118, hours: "24/7", priority: "normal", rating: 4.2, reviews: 198 },

  // ============ PHARMACY (24h) ============
  { id: "phr-lazz-dhanmondi", name: "Lazz Pharma — Dhanmondi 24/7", nameBn: "লাজ ফার্মা — ধানমন্ডি ২৪/৭", category: "pharmacy", phone: "+880-9613787801", address: "House 1, Road 11, Dhanmondi", city: "Dhaka", district: "Dhaka", lat: 23.7458, lng: 90.3719, hours: "24/7", priority: "normal", rating: 4.5, reviews: 720 },
  { id: "phr-lazz-gulshan", name: "Lazz Pharma — Gulshan 24/7", nameBn: "লাজ ফার্মা — গুলশান ২৪/৭", category: "pharmacy", phone: "+880-9613787802", address: "Gulshan-1 Circle", city: "Dhaka", district: "Dhaka", lat: 23.7806, lng: 90.4146, hours: "24/7", priority: "normal", rating: 4.4, reviews: 640 },
  { id: "phr-tamanna-ctg", name: "Tamanna Pharmacy — Chattogram", nameBn: "তামান্না ফার্মেসি — চট্টগ্রাম", category: "pharmacy", phone: "+880-31-2854200", address: "GEC Circle, Chattogram", city: "Chattogram", district: "Chattogram", lat: 22.3593, lng: 91.8214, hours: "24/7", priority: "normal", rating: 4.3, reviews: 312 },
];

export function findService(id: string) {
  return SERVICES.find((s) => s.id === id);
}
