import { z } from "zod";
export const registrationCategories = [
  "professional",
  "student",
  "research",
  "association",
] as const;
export type RegistrationCategory = (typeof registrationCategories)[number];
export const registrationPrices = {
  professional: 100000,
  student: 0,
  research: 0,
  association: 100000,
} as const;
export const categoryNames = {
  professional: "Professional & Industry Delegate",
  student: "Student",
  research: "Research & Development Institution Representative",
  association: "Professional & Industry Association Representative",
} as const;
export const accessBenefits = {
  conference: "Main Conference Auditorium",
  panels: "International Panel Discussions",
  presentations: "Company Presentations",
  exhibition: "International Technology Exhibition",
  workshops: "Scientific and Technical Workshops",
  business_connect: "GMF Business Connect, B2B Matchmaking and Meeting Scheduling",
  networking: "Professional Networking",
  food_village: "International Food Truck Village",
  exhibitor: "Exhibitor Status",
  vip: "VIP & Executive Lounge",
} as const;
export const entitlementKeys = Object.keys(accessBenefits) as (keyof typeof accessBenefits)[];
export const defaultEntitlements = entitlementKeys.filter((k) => k !== "vip" && k !== "exhibitor");
export const sponsorshipBenefits = [
  "Premium institutional brand visibility",
  "Approved corporate logo placement",
  "Exhibition opportunities",
  "Delegate credentials",
  "VIP and executive networking access",
  "Company presentations subject to programme approval",
  "GMF Business Connect",
  "International B2B networking",
  "Digital and social media visibility",
  "Event signage",
  "Media and communication opportunities",
] as const;
export const sponsorshipStatuses = [
  "enquiry_received",
  "under_discussion",
  "proposal_issued",
  "reserved",
  "contracted",
  "closed",
] as const;
export const registrationSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    organization: z.string().trim().min(2).max(160),
    role: z.string().trim().max(120),
    category: z.enum(registrationCategories),
    consent: z.literal(true),
  })
  .superRefine((v, ctx) => {
    if ((v.category === "research" || v.category === "association") && v.role.length < 2)
      ctx.addIssue({
        code: "custom",
        path: ["role"],
        message: "Your official role is required for affiliation verification.",
      });
  });
export const sponsorshipSchema = z.object({
  organization: z.string().trim().min(2).max(160),
  country: z.string().trim().min(2).max(80),
  sector: z.string().trim().min(2).max(120),
  contact_name: z.string().trim().min(2).max(100),
  position: z.string().trim().min(2).max(120),
  email: z.email().trim().max(254),
  phone: z.string().trim().min(5).max(40),
  website: z
    .string()
    .trim()
    .max(500)
    .refine((val) => {
      if (val === "") return true;
      try {
        const u = new URL(val);
        return u.protocol === "http:" || u.protocol === "https:";
      } catch {
        return false;
      }
    }, "Please enter a valid http:// or https:// website URL."),
  objectives: z.string().trim().min(5).max(2000),
  requirements: z.string().trim().max(2000),
  consent: z.literal(true),
  trap: z.literal("").default(""),
});
export function canAccessBusinessConnect(r: { status: string; entitlements: string[] }) {
  return r.status === "confirmed" && r.entitlements.includes("business_connect");
}
export function confirmationDisposition(confirmed: number) {
  return confirmed >= 1000 ? "waitlisted" : "confirmed";
}
export function remainingSponsorships(slots: { status: string }[]) {
  if (slots.length !== 2) throw new Error("Exactly two sponsorship opportunities must exist.");
  return slots.filter((s) => s.status === "available").length;
}

export const disabledActivation = {
  registration_enabled: false,
  complimentary_enabled: false,
  payments_enabled: false,
  ticketing_enabled: false,
  delegate_accounts_enabled: false,
  business_connect_enabled: false,
  emails_enabled: false,
  test_mode: true,
} as const;
export function gstBreakdown(rate: 0 | 18) {
  return rate === 18
    ? { base: 84746, gst: 15254, total: 100000 }
    : { base: 100000, gst: 0, total: 100000 };
}
export function maySubmitRegistration(
  category: RegistrationCategory,
  flags: { registration_enabled: boolean; complimentary_enabled: boolean },
  authorizedTestUser: boolean,
) {
  return (
    authorizedTestUser &&
    flags.registration_enabled &&
    (registrationPrices[category] > 0 || flags.complimentary_enabled)
  );
}

export const passTierCodes = ["visitor", "silver", "gold", "platinum", "complimentary"] as const;
export type PassTierCode = (typeof passTierCodes)[number];

export type PassTier = {
  code: PassTierCode;
  name: string;
  price_minor: number;
  duration_label: string;
  benefits: string[];
  description: string;
  active: boolean;
  sort_order: number;
};

export const proposedPassTiers: readonly PassTier[] = [
  {
    code: "visitor",
    name: "Visitor Pass",
    price_minor: 50000,
    duration_label: "One-day access",
    benefits: ["One-day access", "Exhibition stalls", "Open forum"],
    description:
      "Proposed single-day visitor access covering exhibition stalls and the open forum.",
    active: false,
    sort_order: 1,
  },
  {
    code: "silver",
    name: "Silver Pass",
    price_minor: 80000,
    duration_label: "Two-day access",
    benefits: ["Two-day access", "Open forum"],
    description: "Proposed two-day conference open forum access.",
    active: false,
    sort_order: 2,
  },
  {
    code: "gold",
    name: "Gold Pass",
    price_minor: 250000,
    duration_label: "Two-day access",
    benefits: [
      "Two-day access",
      "Silver Pass benefits",
      "Scientific workshops",
      "Panel discussions",
      "Lounge access",
    ],
    description:
      "Proposed full two-day pass including Silver Pass benefits, scientific workshops, panel discussions, and lounge access.",
    active: false,
    sort_order: 3,
  },
  {
    code: "platinum",
    name: "Platinum Pass",
    price_minor: 500000,
    duration_label: "Two-day access",
    benefits: ["Two-day access", "Gold Pass benefits", "Lounge access", "VIP access", "Food"],
    description:
      "Proposed executive two-day pass including Gold Pass benefits, lounge access, VIP access, and food.",
    active: false,
    sort_order: 4,
  },
  {
    code: "complimentary",
    name: "Complimentary (Students, Colleges & R&D)",
    price_minor: 0,
    duration_label: "Two-day access (subject to approval)",
    benefits: ["Two-day access", "Subject to affiliation verification"],
    description:
      "Complimentary registration for eligible students, colleges, and research organisations subject to committee approval.",
    active: false,
    sort_order: 5,
  },
];

export const passTierPrices: Record<PassTierCode, number> = {
  visitor: 50000,
  silver: 80000,
  gold: 250000,
  platinum: 500000,
  complimentary: 0,
};

export function gstBreakdownForAmount(amountMinor: number, rate: 0 | 18) {
  if (amountMinor <= 0 || rate === 0) {
    return { base: amountMinor, gst: 0, total: amountMinor };
  }
  const gst = Math.round((amountMinor * 18) / 118);
  return { base: amountMinor - gst, gst, total: amountMinor };
}

export const passRegistrationSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().trim().max(254),
  phone: z.string().trim().min(5).max(40),
  country: z.string().trim().min(2).max(80),
  organization: z.string().trim().min(2).max(160),
  role: z.string().trim().min(2).max(120),
  category: z.enum(registrationCategories),
  pass_code: z.enum(passTierCodes),
  consent: z.literal(true),
});

export const sponsorshipTierCodes = ["platinum", "gold", "silver", "associate"] as const;
export type SponsorshipTierCode = (typeof sponsorshipTierCodes)[number];

export const proposedSponsorshipTiers = [
  {
    code: "platinum" as const,
    name: "Platinum Sponsor",
    price_minor: 100000000,
    benefits: [] as string[],
    brochure_url: "",
    published: true,
    sort_order: 1,
  },
  {
    code: "gold" as const,
    name: "Gold Sponsor",
    price_minor: 70000000,
    benefits: [] as string[],
    brochure_url: "",
    published: true,
    sort_order: 2,
  },
  {
    code: "silver" as const,
    name: "Silver Sponsor",
    price_minor: 50000000,
    benefits: [] as string[],
    brochure_url: "",
    published: true,
    sort_order: 3,
  },
  {
    code: "associate" as const,
    name: "Associate Sponsor",
    price_minor: 20000000,
    benefits: [] as string[],
    brochure_url: "",
    published: true,
    sort_order: 4,
  },
] as const;

export const extendedSponsorshipSchema = sponsorshipSchema.extend({
  interested_tier: z.enum([...sponsorshipTierCodes, ""]).default(""),
});

export function formatInrFromMinor(minor: number): string {
  return `₹${(minor / 100).toLocaleString("en-IN")}`;
}
