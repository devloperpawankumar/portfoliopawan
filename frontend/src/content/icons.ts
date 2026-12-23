// Names must match the ICONS list in backend/lib/schema.js.
import {
  Award, Briefcase, Cloud, Code, Cpu, Database, Globe, GraduationCap, Palette, Rocket, Shield,
  Smartphone, Star, Trophy, Wrench, Zap, type LucideIcon,
} from 'lucide-react';

const icons: Record<string, LucideIcon> = {
  Award, Briefcase, Cloud, Code, Cpu, Database, Globe, GraduationCap, Palette, Rocket, Shield,
  Smartphone, Star, Trophy, Wrench, Zap,
};

export const icon = (name: string) => icons[name] ?? Code;
