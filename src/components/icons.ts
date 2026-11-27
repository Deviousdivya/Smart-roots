import { Brain, BookOpen, Calculator, FlaskConical, Handshake, Lightbulb, Rocket, Sprout, Target, Users, type LucideIcon } from "lucide-react";
import type { TraitId } from "../data/traits";

export const TRAIT_ICONS: Record<TraitId, LucideIcon> = {
  math: Calculator,
  science: FlaskConical,
  language: BookOpen,
  focus: Target,
  curiosity: Lightbulb,
  social: Users,
};

export const PROGRAM_ICONS: Record<string, LucideIcon> = {
  "elite-scholars": Brain,
  "innovation-design-lab": Rocket,
  "collaborative-leaders": Handshake,
  "foundation-mastery": Sprout,
};
