import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BatteryCharging,
  BatteryFull,
  BookOpen,
  Briefcase,
  Building2,
  CircuitBoard,
  CloudSun,
  Cpu,
  Database,
  Download,
  Droplets,
  Gauge,
  Layers,
  LayoutGrid,
  LineChart,
  Monitor,
  Newspaper,
  Package,
  PenLine,
  Phone,
  Radio,
  Satellite,
  Smartphone,
  Sun,
  Wind,
  Zap,
} from "lucide-react";

export const PRODUCT_GROUP_ICONS: Record<string, LucideIcon> = {
  weather: CloudSun,
  logging: Database,
  analytics: LineChart,
  forecasting: Satellite,
  control: Monitor,
  energy: BatteryCharging,
  mobile: Smartphone,
  "field-edge": CloudSun,
  "plant-software": Monitor,
  "analytics-mobile": LineChart,
};

export const PRODUCT_ITEM_ICONS: Record<string, LucideIcon> = {
  wms: CloudSun,
  dataloggers: Radio,
  heysense: Wind,
  "pv-analyzer": Activity,
  "sky-forecast": Satellite,
  "sun-scada": Gauge,
  cms: LayoutGrid,
  ems: Zap,
  bess: BatteryFull,
  "mobile-apps": Smartphone,
};

export const SOLUTION_ICONS: Record<string, LucideIcon> = {
  "unified-renewable-solution": Layers,
  "pm-kusum": Sun,
  "electrical-panels": CircuitBoard,
  "water-solutions": Droplets,
  "industrial-iot": Cpu,
  "infrastructure-solutions": Building2,
};

export const COMPANY_LINK_ICONS: Record<string, LucideIcon> = {
  about: Building2,
  careers: Briefcase,
  contact: Phone,
  downloads: Download,
  news: Newspaper,
  knowledge: BookOpen,
  blogs: PenLine,
};

export const COMPANY_GROUP_ICONS: Record<string, LucideIcon> = {
  about: Building2,
  learn: BookOpen,
};

export const COMPANY_ITEM_ICONS: Record<string, LucideIcon> = {
  ...COMPANY_LINK_ICONS,
};

export function navIcon(
  map: Record<string, LucideIcon>,
  key: string,
  fallback: LucideIcon = Package,
): LucideIcon {
  return map[key] ?? fallback;
}
