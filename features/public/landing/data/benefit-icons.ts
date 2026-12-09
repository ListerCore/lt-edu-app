import { Award, BadgeCheck, BookOpen, CalendarDays, Clock, Globe, GraduationCap, Heart, Landmark, Laptop, MapPin, ShieldCheck, Smartphone, Sparkles, Star, Users, Video } from 'lucide';
import type { IconInput } from 'morphicons/react';

// Icons a highlight, benefit card or hero line may pick (BENEFIT_ICONS in lib/site-sections.ts, SiteBenefitIcons in
// the API). One map for every public block, so a key the editor offers never falls back to the star in one of them
export const benefitIcons: Record<string, IconInput> = {
  award: Award,
  graduation: GraduationCap,
  clock: Clock,
  calendar: CalendarDays,
  smartphone: Smartphone,
  laptop: Laptop,
  video: Video,
  globe: Globe,
  landmark: Landmark,
  users: Users,
  book: BookOpen,
  shield: ShieldCheck,
  'badge-check': BadgeCheck,
  sparkles: Sparkles,
  map: MapPin,
  heart: Heart,
  star: Star,
};
