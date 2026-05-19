import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Hours, Service } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function isOpen(hours: Hours, now: Date = new Date()): boolean {
  if (hours === "24/7") return true;
  const [oh, om] = hours.open.split(":").map(Number);
  const [ch, cm] = hours.close.split(":").map(Number);
  const cur = now.getHours() * 60 + now.getMinutes();
  const o = oh * 60 + om;
  const c = ch * 60 + cm;
  return c > o ? cur >= o && cur <= c : cur >= o || cur <= c;
}

export function formatHours(hours: Hours): string {
  if (hours === "24/7") return "Open 24/7";
  return `${hours.open} – ${hours.close}`;
}

// Haversine distance in km
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

export function telHref(phone: string) {
  return `tel:${phone.replace(/\s+/g, "")}`;
}

export function waHref(phone: string, msg = "Emergency: I need help.") {
  const num = phone.replace(/[^\d]/g, "");
  return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
}

export function mapsDirHref(s: Pick<Service, "lat" | "lng" | "name">) {
  return `https://www.openstreetmap.org/directions?from=&to=${s.lat},${s.lng}`;
}
