import { z } from "zod";

// Official GMF India exhibitor and VIP Lounge policy. The database enforces the same limits.
export const passesPerBooth = 4;
export const passValueMinor = 100000;
export const maxBooths = 50;
export const directSaleBooths = 33;
export const boothTypes = {
  startup: "Startup Booth · 2 × 2 m",
  standard: "Standard Booth · 3 × 3 m",
  premium: "Premium Booth · 4 × 3 m",
  flagship: "Flagship Booth · 6 × 3 m",
} as const;
export type BoothType = keyof typeof boothTypes;
export const vipBases = {
  government: "Government representative",
  speaker: "Official speaker",
  organizer: "Organizer",
  co_organizer: "Co-organizer",
  sponsor: "Official sponsor",
  exhibitor: "Designated exhibitor representative",
} as const;
export type VipBasis = keyof typeof vipBases;
export const adminVipBases = [
  "government",
  "speaker",
  "organizer",
  "co_organizer",
  "sponsor",
] as const;
export const accessZones = {
  conference: "General conference",
  exhibition: "Exhibition",
  workshops: "Workshops",
  business_connect: "GMF Business Connect",
  exhibitor: "Exhibitor area",
  vip: "VIP & Executive Lounge",
} as const;
export type AccessZone = keyof typeof accessZones;
export const exhibitorPassBenefits = [
  "Full two-day event access",
  "Main conference",
  "Panel discussions",
  "Company presentations",
  "International exhibition",
  "Workshops, subject to availability and booking",
  "GMF Business Connect",
  "B2B matchmaking and meeting scheduling",
  "Professional networking",
] as const;

/** Complimentary passes included with a booth allocation; booth type never changes the count. */
export function complimentaryPasses(boothCount: number, _type?: BoothType) {
  if (!Number.isInteger(boothCount) || boothCount < 0) throw new Error("Invalid booth count.");
  return boothCount * passesPerBooth;
}
export function complimentaryValueMinor(boothCount: number) {
  return complimentaryPasses(boothCount) * passValueMinor;
}
/** One automatic VIP entitlement per exhibiting company, regardless of booth count. */
export function exhibitorVipAllowance(_boothCount: number) {
  return 1;
}
/** Registration categories never confer VIP on their own; only an explicit grant does. */
export function hasVipAccess(r: { status: string }, activeGrant: { basis: VipBasis } | null) {
  return r.status === "confirmed" && activeGrant !== null;
}
export function mayAssignPass(assigned: number, boothCount: number) {
  return assigned < complimentaryPasses(boothCount);
}
export function directSaleBoothsWithin(requested: number, alreadyAllocated: number) {
  return requested >= 1 && alreadyAllocated + requested <= directSaleBooths;
}

export const exhibitionPackageCodes = ["associate", "silver", "gold", "platinum"] as const;
export type ExhibitionPackageCode = (typeof exhibitionPackageCodes)[number];

export type ExhibitionPackageSpec = {
  code: ExhibitionPackageCode;
  name: string;
  dimensions: string;
  price_minor: number;
  allocated_count: number;
  description: string;
  active: boolean;
  sort_order: number;
};

export const proposedExhibitionPackages: readonly ExhibitionPackageSpec[] = [
  {
    code: "associate",
    name: "Associate",
    dimensions: "2 × 2 m",
    price_minor: 7500000,
    allocated_count: 10,
    description: "Proposed 2 × 2 m exhibition booth allocation.",
    active: true,
    sort_order: 1,
  },
  {
    code: "silver",
    name: "Silver",
    dimensions: "3 × 3 m",
    price_minor: 15000000,
    allocated_count: 28,
    description: "Proposed 3 × 3 m exhibition booth allocation.",
    active: true,
    sort_order: 2,
  },
  {
    code: "gold",
    name: "Gold",
    dimensions: "4 × 3 m",
    price_minor: 25000000,
    allocated_count: 4,
    description: "Proposed 4 × 3 m exhibition booth allocation.",
    active: true,
    sort_order: 3,
  },
  {
    code: "platinum",
    name: "Platinum",
    dimensions: "6 × 3 m",
    price_minor: 40000000,
    allocated_count: 0,
    description: "Proposed 6 × 3 m flagship exhibition booth tier.",
    active: true,
    sort_order: 4,
  },
];

export const exhibitionTargetBooths = 50;
export const exhibitionDetailedAllocation = 42;
export const exhibitionUnallocatedBooths = exhibitionTargetBooths - exhibitionDetailedAllocation;

export const exhibitionApplicationSchema = z.object({
  company_name: z.string().trim().min(2).max(160),
  contact_name: z.string().trim().min(2).max(100),
  email: z.email().trim().max(254),
  phone: z.string().trim().min(5).max(40),
  country: z.string().trim().min(2).max(80),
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
  package_code: z.enum(exhibitionPackageCodes),
  booth_count: z.number().int().min(1).max(10).default(1),
  company_profile: z.string().trim().max(2000).default(""),
  requirements: z.string().trim().max(2000).default(""),
  consent: z.literal(true),
  trap: z.literal("").default(""),
});

export type BoothGridItem = {
  id: string;
  category: ExhibitionPackageCode;
  label: string;
  dimensions: string;
  areaSqm: number;
  unitPriceMinor: number;
  blocked: boolean;
};

export const boothGridSpecs: Array<{
  category: ExhibitionPackageCode;
  label: string;
  prefix: string;
  count: number;
  dimensions: string;
  areaSqm: number;
  unitPriceMinor: number;
}> = [
  {
    category: "associate",
    label: "Associate",
    prefix: "AS",
    count: 12,
    dimensions: "2 × 2 m",
    areaSqm: 4,
    unitPriceMinor: 7500000,
  },
  {
    category: "silver",
    label: "Silver",
    prefix: "SI",
    count: 30,
    dimensions: "3 × 3 m",
    areaSqm: 9,
    unitPriceMinor: 15000000,
  },
  {
    category: "gold",
    label: "Gold",
    prefix: "GO",
    count: 6,
    dimensions: "4 × 3 m",
    areaSqm: 12,
    unitPriceMinor: 25000000,
  },
  {
    category: "platinum",
    label: "Platinum",
    prefix: "PL",
    count: 2,
    dimensions: "6 × 3 m",
    areaSqm: 18,
    unitPriceMinor: 40000000,
  },
];

export const boothGridItems: BoothGridItem[] = boothGridSpecs.flatMap((spec) =>
  Array.from({ length: spec.count }, (_, idx) => ({
    id: `${spec.prefix}${String(idx + 1).padStart(2, "0")}`,
    category: spec.category,
    label: spec.label,
    dimensions: spec.dimensions,
    areaSqm: spec.areaSqm,
    unitPriceMinor: spec.unitPriceMinor,
    blocked: idx < 2,
  })),
);
