import {
  Facebook,
  Github,
  Globe,
  Instagram,
  Linkedin,
} from "lucide-react";
import {
  normalizeWebUrl,
  normalizeWhatsAppUrl,
  type SocialLinks,
} from "@/lib/profile-data";

export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.9-4.45 9.9-9.91C21.95 6.45 17.5 2 12.04 2Zm5.8 14.05c-.24.68-1.42 1.32-1.96 1.36-.54.04-.99.24-3.3-.69-2.79-1.1-4.55-3.94-4.69-4.13-.14-.19-1.12-1.49-1.12-2.84 0-1.35.71-2.02.96-2.29.25-.28.55-.35.73-.35.18 0 .37 0 .53.01.17.01.4-.07.62.48.24.57.81 1.96.88 2.1.07.14.12.31.02.5-.09.19-.14.31-.28.47-.14.16-.3.36-.42.48-.14.12-.29.26-.12.51.16.24.73 1.2 1.56 1.95 1.07.95 1.97 1.25 2.21 1.39.24.14.38.12.52-.07.14-.19.59-.69.75-.93.16-.24.32-.2.55-.12.23-.34.86-.49 1.1-.6.23-.11.46-.08.63.04.16.12.99.39 1 .92 0 .53-.07.96-.07 1.36z" />
    </svg>
  );
}

export type SocialItem = {
  key: keyof SocialLinks;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  bg: string;
  href: string;
};

/**
 * Builds the social tiles for a profile.
 * Only links with a non-empty value produce a tile, so the grid grows and
 * shrinks with the profile — nothing empty is ever rendered.
 */
export function buildSocialItems(links: SocialLinks): SocialItem[] {
  const items: SocialItem[] = [
    {
      key: "whatsapp",
      label: "WhatsApp",
      icon: WhatsAppIcon,
      bg: "#25D366",
      href: normalizeWhatsAppUrl(links.whatsapp),
    },
    {
      key: "instagram",
      label: "Instagram",
      icon: Instagram,
      bg: "linear-gradient(45deg,#F9CE34 0%,#EE2A7B 50%,#6228D7 100%)",
      href: normalizeWebUrl(links.instagram),
    },
    {
      key: "linkedin",
      label: "LinkedIn",
      icon: Linkedin,
      bg: "#0A66C2",
      href: normalizeWebUrl(links.linkedin),
    },
    {
      key: "facebook",
      label: "Facebook",
      icon: Facebook,
      bg: "#1877F2",
      href: normalizeWebUrl(links.facebook),
    },
    {
      key: "github",
      label: "GitHub",
      icon: Github,
      bg: "#24292E",
      href: normalizeWebUrl(links.github),
    },
    {
      key: "website",
      label: "Website",
      icon: Globe,
      bg: "#2563EB",
      href: normalizeWebUrl(links.website),
    },
  ];

  return items.filter((item) => item.href.length > 0);
}
