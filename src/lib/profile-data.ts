/**
 * Profile data model — Firestore ready.
 *
 * Firestore path:  tenants/{tenantId}
 * Document shape: exactly `TenantProfileDoc` below.
 * The UI reads/writes this shape directly, so switching from localStorage to
 * Firestore only requires swapping the persistence layer (see profile-store.ts),
 * never the components.
 */

export type SocialLinks = {
  whatsapp: string;
  instagram: string;
  linkedin: string;
  facebook: string;
  github: string;
  website: string;
};

export type ExperienceItem = {
  id: string;
  title: string;
  subtitle: string;
  period: string;
  highlights: string[];
};

export type ProjectItem = {
  id: string;
  title: string;
  description: string;
  link: string;
  tags: string[];
};

export type ContactConfig = {
  /** Human readable phone, e.g. "+91 8700579873" */
  phoneDisplay: string;
  /** E.164 digits without "+", e.g. "918700579873" — used for tel: links */
  phoneDigits: string;
};

export type TenantProfileDoc = {
  name: string;
  tags: string[];
  bio: string;
  avatar: string;
  links: SocialLinks;
  experience: ExperienceItem[];
  projects: ProjectItem[];
  contact: ContactConfig;
  /**
   * UID of the authenticated owner (Firebase Auth). Written by the client on
   * every write so Firestore rules can match `request.auth.uid`.
   */
  ownerUid?: string;
};

export const defaultProfileData: TenantProfileDoc = {
  name: "LAKHAN NIRWAN",
  tags: ["Website Building", "NFC Cards"],
  bio: "Digital Creator | Web Developer | Helping businesses and restaurants automate loyalty, digital stamping & customer engagement with smart NFC cards & software.",
  avatar: "/avatar/1000005832.jpg",
  links: {
    whatsapp: "https://wa.me/918700579873",
    instagram:
      "https://www.instagram.com/exotic.lucky_nirwan?evlk=MXViZTg5aWg4MWYyaA==",
    linkedin:
      "https://www.linkedin.com/in/lakhan-nirwan-60615a439?utm_source=share_via&utm_content=profile&utm_medium=member_android",
    facebook: "",
    github: "",
    website: "",
  },
  experience: [
    {
      id: "nfc-smart-cards",
      title: "NFC Smart Cards",
      subtitle: "Smart business cards & digital identity",
      period: "Flagship Service",
      highlights: [
        "Tap-to-connect NFC cards that save contact details instantly",
        "One-tap access to portfolio, website and social profiles",
        "Custom card designs for brands, creators and restaurants",
      ],
    },
    {
      id: "website-building",
      title: "Website Building",
      subtitle: "Custom websites & landing pages",
      period: "Core Service",
      highlights: [
        "Modern, mobile-first business websites built for conversions",
        "Fast, SEO-friendly builds with easy content updates",
        "Contact forms, payment gateways and analytics included",
      ],
    },
    {
      id: "restaurant-loyalty",
      title: "Restaurant Loyalty Systems",
      subtitle: "Digital stamping & repeat customer engagement",
      period: "Solution",
      highlights: [
        "Digital stamp cards that replace paper loyalty punch cards",
        "Automated WhatsApp reminders, offers and reward campaigns",
        "Customer data capture that turns visitors into regulars",
      ],
    },
  ],
  projects: [
    {
      id: "project-loyalty",
      title: "Digital Loyalty & Stamping Platform",
      description:
        "An NFC-based loyalty system for restaurants — customers scan to collect digital stamps, unlock rewards and get re-engaged over WhatsApp.",
      link: "",
      tags: ["NFC", "Loyalty", "WhatsApp API"],
    },
    {
      id: "project-website",
      title: "Business Website Builder",
      description:
        "A fast, mobile-first website builder tuned for small businesses, with instant editing, contact capture and payment support.",
      link: "",
      tags: ["Next.js", "Tailwind", "Payments"],
    },
    {
      id: "project-smart-card",
      title: "Smart NFC Card Studio",
      description:
        "A web studio for designing and provisioning NFC business cards — pick a design, write the profile, and the card is ready to tap.",
      link: "",
      tags: ["React", "NFC", "Design System"],
    },
  ],
  contact: {
    phoneDisplay: "+91 8700579873",
    phoneDigits: "918700579873",
  },
};

/**
 * Normalizes a WhatsApp value into a full chat URL.
 * Accepts: full URL, "+91 8700579873", "918700579873" or "8700579873".
 */
export function normalizeWhatsAppUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;

  const digits = trimmed.replace(/\D/g, "");
  if (!digits) return "";
  const withCountry = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${withCountry}`;
}

/**
 * Normalizes a plain web link so the anchor always has an absolute URL.
 * Accepts "facebook.com/x" or "https://facebook.com/x".
 */
export function normalizeWebUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed)) return trimmed;
  if (/^(mailto|tel):/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

/** Extracts dial digits from a WhatsApp value, defaulting to the configured phone. */
export function normalizePhoneDigits(value: string, fallback = "918700579873"): string {
  const digits = value.replace(/\D/g, "");
  if (!digits) return fallback;
  if (digits.length === 10) return `91${digits}`;
  return digits;
}
