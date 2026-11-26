import { Award, BookOpen, Brain, Users, type LucideIcon } from "lucide-react";

export interface ProgramInfo {
  description: string;
  icon: LucideIcon;
  color: string;
}

/** Display details for each program the model can recommend. */
export const PROGRAMS: Record<string, ProgramInfo> = {
  "Elite Scholars Program": {
    description:
      "An intensive track for advanced learners focusing on competitive mathematics and cutting-edge science research projects.",
    icon: Award,
    color: "bg-purple-100 text-purple-700 border-purple-200",
  },
  "Innovation & Design Lab": {
    description:
      "Perfect for creative explorers. Combines stem education with hands-on robotics and digital design.",
    icon: Brain,
    color: "bg-blue-100 text-blue-700 border-blue-200",
  },
  "Collaborative Leaders Track": {
    description:
      "Focuses on soft skills alongside core academics. Develops emotional intelligence and team project management.",
    icon: Users,
    color: "bg-green-100 text-green-700 border-green-200",
  },
  "Foundation Mastery Course": {
    description:
      "Strengthens core academic pillars while building confidence and study habits in a supportive environment.",
    icon: BookOpen,
    color: "bg-amber-100 text-amber-700 border-amber-200",
  },
};
