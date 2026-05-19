// Centralized lucide icon registry. Importing `* as Icons from "lucide-react"`
// pulls all ~1,400 icons into the bundle; this map only references the icons
// actually used by the app so tree-shaking can do its job.
import {
  ShieldAlert,
  Flame,
  Ambulance,
  Hospital,
  Droplet,
  Stethoscope,
  HeartHandshake,
  Baby,
  CloudLightning,
  Zap,
  Anchor,
  LifeBuoy,
  Brain,
  Gavel,
  TrainFront,
  Pill,
  AlertCircle,
  type LucideIcon,
} from "lucide-react";

export const ICON_MAP: Record<string, LucideIcon> = {
  ShieldAlert,
  Flame,
  Ambulance,
  Hospital,
  Droplet,
  Stethoscope,
  HeartHandshake,
  Baby,
  CloudLightning,
  Zap,
  Anchor,
  LifeBuoy,
  Brain,
  Gavel,
  TrainFront,
  Pill,
  AlertCircle,
};

export function getIcon(name: string | undefined): LucideIcon {
  if (!name) return AlertCircle;
  return ICON_MAP[name] ?? AlertCircle;
}
