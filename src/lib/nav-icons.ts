import type { LucideIcon } from "lucide-react";
import {
  Activity,
  BarChart3,
  BatteryCharging,
  BatteryFull,
  BookOpen,
  Briefcase,
  Building2,
  Cable,
  CircuitBoard,
  CloudRain,
  CloudSun,
  Cpu,
  Database,
  Download,
  Droplets,
  Factory,
  FileText,
  FlaskConical,
  Gauge,
  Handshake,
  Headphones,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  Lightbulb,
  LineChart,
  Mail,
  MessageSquare,
  Monitor,
  Package,
  Phone,
  Plug,
  PlugZap,
  Radio,
  Router,
  Satellite,
  Shield,
  SlidersHorizontal,
  Smartphone,
  SquareStack,
  Sun,
  Target,
  Tractor,
  Users,
  Waves,
  Wheat,
  Wind,
  Wrench,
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
};

export const PRODUCT_ITEM_ICONS: Record<string, LucideIcon> = {
  wms: CloudSun,
  dataloggers: Radio,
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

export const SOLUTION_ITEM_ICONS: Record<string, LucideIcon> = {
  scada: Monitor,
  ppc: SlidersHorizontal,
  cms: LayoutDashboard,
  "advance-analytics": BarChart3,
  "ams-cmms": Wrench,
  "ems-bess": BatteryCharging,
  "component-a": Factory,
  "component-b": Tractor,
  "component-c": Plug,
  "acdb-dcdb": SquareStack,
  "lt-panels": Cable,
  "scada-panels": CircuitBoard,
  "solar-pumping": Droplets,
  "level-flow": Waves,
  "water-quality": FlaskConical,
  "remote-monitoring": Radio,
  "energy-metering": Gauge,
  gateways: Router,
  "street-lighting": Lightbulb,
  "ev-charging": PlugZap,
  "site-security": Shield,
};

export const INDUSTRY_ICONS: Record<string, LucideIcon> = {
  solar: Sun,
  "energy-management": Zap,
  wind: Wind,
  agriculture: Wheat,
  meteorological: CloudRain,
  defence: Shield,
};

export const COMPANY_LINK_ICONS: Record<string, LucideIcon> = {
  about: Building2,
  careers: Briefcase,
  downloads: Download,
  contact: Phone,
};

export const COMPANY_PILLAR_ICONS: Record<string, LucideIcon> = {
  focus: Target,
  engineering: Cpu,
  partnership: Handshake,
};

export const COMPANY_GROUP_ICONS: Record<string, LucideIcon> = {
  about: Building2,
  work: Target,
  careers: Briefcase,
  downloads: Download,
  contact: Phone,
};

export const COMPANY_ITEM_ICONS: Record<string, LucideIcon> = {
  story: BookOpen,
  ...COMPANY_PILLAR_ICONS,
  ...COMPANY_LINK_ICONS,
};

export const QUICK_LINK_ICONS: Record<string, LucideIcon> = {
  "All products & specs": Package,
  "Datasheets & downloads": FileText,
  "Request a demo": MessageSquare,
  "All solutions": Layers,
  "Plan your stack": Headphones,
  "All industries": Factory,
  "Talk to an engineer": Users,
  "About us": Building2,
  Careers: Briefcase,
  "Contact us": Mail,
};

export function navIcon(
  map: Record<string, LucideIcon>,
  key: string,
  fallback: LucideIcon = Package,
): LucideIcon {
  return map[key] ?? fallback;
}
