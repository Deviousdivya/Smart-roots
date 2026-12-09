import {
  BookOpen, Briefcase, Calculator, Cog, Cpu, FlaskConical, GraduationCap, HeartPulse, Lightbulb, Microscope, Monitor, Palette, Scale, Sprout, Stethoscope,
  Users, Wrench, Building2, Landmark, Brush, type LucideIcon,
} from "lucide-react";
import type { FeatureId } from "../data/features";
import type { FieldId } from "../data/fields";

export const FIELD_ICONS: Record<FieldId, LucideIcon> = {
  tech: Cpu,
  eng: Cog,
  sci: FlaskConical,
  health: Stethoscope,
  biz: Briefcase,
  creative: Palette,
  edu: GraduationCap,
  law: Scale,
  trades: Wrench,
  agri: Sprout,
};

export const FEATURE_ICONS: Record<FeatureId, LucideIcon> = {
  realistic: Wrench,
  investigative: Microscope,
  artistic: Brush,
  social: Users,
  enterprising: Landmark,
  conventional: Building2,
  maths: Calculator,
  physical_science: FlaskConical,
  life_science: Sprout,
  computing: Monitor,
  engineering: Cog,
  language: BookOpen,
  people: Users,
  business: Briefcase,
  arts: Palette,
  law_public: Scale,
  health: HeartPulse,
  innovation: Lightbulb,
  leadership: Landmark,
  teamwork: Users,
  detail: Microscope,
};
