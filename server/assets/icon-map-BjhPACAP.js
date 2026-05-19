import { AlertCircle, Pill, TrainFront, Gavel, Brain, LifeBuoy, Anchor, Zap, CloudLightning, Baby, HeartHandshake, Stethoscope, Droplet, Hospital, Ambulance, Flame, ShieldAlert } from "lucide-react";
const ICON_MAP = {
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
  AlertCircle
};
function getIcon(name) {
  if (!name) return AlertCircle;
  return ICON_MAP[name] ?? AlertCircle;
}
export {
  getIcon as g
};
