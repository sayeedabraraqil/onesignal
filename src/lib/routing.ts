export type RouteProfile = "driving" | "foot";

export interface RouteResult {
  coords: [number, number][]; // [lat, lng]
  distanceKm: number;
  durationMin: number;
}

const OSRM_BASE = "https://router.project-osrm.org/route/v1";

export async function getRoute(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
  profile: RouteProfile = "driving",
  signal?: AbortSignal,
): Promise<RouteResult> {
  const url = `${OSRM_BASE}/${profile}/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
  const ctrl = new AbortController();
  const timeoutId = setTimeout(() => ctrl.abort(), 9000);
  const composed = mergeSignals(signal, ctrl.signal);
  try {
    const res = await fetch(url, { signal: composed });
    if (!res.ok) throw new Error(`OSRM HTTP ${res.status}`);
    const json = await res.json();
    const route = json?.routes?.[0];
    if (!route) throw new Error("No route");
    const coords: [number, number][] = (route.geometry.coordinates as [number, number][])
      .map(([lng, lat]) => [lat, lng]);
    return {
      coords,
      distanceKm: route.distance / 1000,
      durationMin: route.duration / 60,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export function googleMapsDirUrl(
  from: { lat: number; lng: number } | null | undefined,
  to: { lat: number; lng: number },
  mode: "driving" | "walking" = "driving",
) {
  const dest = `${to.lat},${to.lng}`;
  if (!from) {
    return `https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=${mode}`;
  }
  return `https://www.google.com/maps/dir/?api=1&origin=${from.lat},${from.lng}&destination=${dest}&travelmode=${mode}`;
}

function mergeSignals(...signals: (AbortSignal | undefined)[]): AbortSignal {
  const ctrl = new AbortController();
  for (const s of signals) {
    if (!s) continue;
    if (s.aborted) { ctrl.abort(); break; }
    s.addEventListener("abort", () => ctrl.abort(), { once: true });
  }
  return ctrl.signal;
}
