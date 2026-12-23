import { Briefcase, Dribbble, ExternalLink, Figma, Github, Globe, PlayCircle, type LucideIcon } from "lucide-react";
import type { LinkTypeValue } from "@/lib/validations";

const ICONS: Record<LinkTypeValue, LucideIcon> = {
  LIVE: Globe,
  GITHUB: Github,
  FIGMA: Figma,
  BEHANCE: Briefcase,
  DRIBBBLE: Dribbble,
  VIDEO: PlayCircle,
  CUSTOM: ExternalLink,
};

export const LINK_TYPE_LABELS: Record<LinkTypeValue, string> = {
  LIVE: "Live project",
  GITHUB: "GitHub",
  FIGMA: "Figma",
  BEHANCE: "Behance",
  DRIBBBLE: "Dribbble",
  VIDEO: "Demo video",
  CUSTOM: "Link",
};

export function LinkIcon({ type, className }: { type: LinkTypeValue; className?: string }) {
  const Icon = ICONS[type] ?? ExternalLink;
  return <Icon className={className} aria-hidden />;
}
