export type ServiceCategory =
  | "police"
  | "fire"
  | "ambulance"
  | "hospital"
  | "blood_bank"
  | "clinic"
  | "women_helpline"
  | "child_helpline"
  | "disaster"
  | "electricity"
  | "gas"
  | "coast_guard"
  | "rescue"
  | "mental_health"
  | "anti_corruption"
  | "railway"
  | "pharmacy";

export type Priority = "critical" | "high" | "normal";

export type Hours = "24/7" | { open: string; close: string };

export interface Service {
  id: string;
  name: string;
  nameBn?: string;
  category: ServiceCategory;
  phone: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  address: string;
  city: string;
  district?: string;
  lat: number;
  lng: number;
  hours: Hours;
  priority: Priority;
  rating?: number;
  reviews?: number;
  photo?: string;
  description?: string;
  emergencyDept?: boolean;
}

export interface CategoryMeta {
  id: ServiceCategory;
  label: string;
  labelBn: string;
  short: string;
  shortBn: string;
  icon: string; // lucide name
  tone: "emergency" | "trust" | "warning" | "success";
}
