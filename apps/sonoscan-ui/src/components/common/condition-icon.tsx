import {
  Activity,
  Bone,
  CircleDot,
  Droplets,
  Filter,
  FlaskConical,
  Flower2,
  HeartPulse,
  ShieldCheck,
  Sun,
  Waves,
  Wind,
  type LucideIcon,
} from "lucide-react";

import type { ConditionIconKey } from "@/types/catalog";

const ICONS: Record<ConditionIconKey, LucideIcon> = {
  droplet: Droplets,
  heart: HeartPulse,
  thyroid: Activity,
  liver: FlaskConical,
  kidney: Filter,
  anemia: CircleDot,
  vitamins: Sun,
  hormones: Waves,
  allergy: Wind,
  bone: Bone,
  women: Flower2,
  wellness: ShieldCheck,
};

export function ConditionIcon({
  name,
  className,
}: {
  name: ConditionIconKey;
  className?: string;
}) {
  const Icon = ICONS[name];
  return <Icon className={className} aria-hidden />;
}
