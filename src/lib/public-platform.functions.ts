import { createServerFn } from "@tanstack/react-start";
import type { ExhibitionPackageCode } from "./exhibitor";
import type { PassTierCode, SponsorshipTierCode } from "./registration";

export type PublicEventSettings = {
  event_name: string;
  short_name: string;
  theme: string;
  proposed_dates: string;
  dates_confirmed: boolean;
  start_iso: string;
  end_iso: string;
  venue_name: string;
  venue_city: string;
  venue_confirmed: boolean;
  duration_days: number;
  focus_areas: string[];
  abstract_portal_enabled: boolean;
  abstract_deadline: string | null;
};

export type PublicPartner = {
  id: string;
  name: string;
  slug: string;
  logo_url: string;
  description: string;
  category: string;
  website_url: string;
  display_order: number;
};

export type PublicSpeaker = {
  id: string;
  full_name: string;
  designation: string;
  organization: string;
  country: string;
  bio: string;
  photo_url: string;
  session_title: string;
  session_details: string;
  category: string;
  display_order: number;
};

export type PublicProgrammeSession = {
  id: string;
  day: number;
  session_date: string;
  start_time: string;
  end_time: string;
  title: string;
  category: string;
  description: string;
  room: string;
  speaker_summary: string;
  display_order: number;
};

export type PublicTicketCategory = {
  code: PassTierCode;
  name: string;
  price_minor: number;
  duration_label: string;
  benefits: string[];
  description: string;
  sort_order: number;
};

export type PublicExhibitionPackage = {
  code: ExhibitionPackageCode;
  name: string;
  dimensions: string;
  area_sqm: number;
  price_minor: number;
  description: string;
  sort_order: number;
};

export type PublicSponsorshipTier = {
  code: SponsorshipTierCode;
  name: string;
  price_minor: number;
  slot_count: number;
  benefits: string[];
  brochure_url: string;
  sort_order: number;
};

export type PublicConfirmedSponsor = {
  organization: string;
  website: string;
  interested_tier: string;
  confirmed_logo_url: string;
};

export type PublicFloorBooth = {
  id: string;
  booth_code: string;
  package_code: string;
  dimensions: string;
  status: string;
};

export type PublicPlatformData = {
  eventSettings: PublicEventSettings;
  partners: PublicPartner[];
  speakers: PublicSpeaker[];
  sessions: PublicProgrammeSession[];
  ticketCategories: PublicTicketCategory[];
  exhibitionPackages: PublicExhibitionPackage[];
  sponsorshipTiers: PublicSponsorshipTier[];
  confirmedSponsors: PublicConfirmedSponsor[];
  floorPlanBooths: PublicFloorBooth[];
};

function areaFromDimensions(dimensions: string): number {
  const m = /(\d+(?:\.\d+)?)\s*[×xX*]\s*(\d+(?:\.\d+)?)/.exec(dimensions);
  if (!m) return 0;
  return Math.round(Number(m[1]) * Number(m[2]) * 10) / 10;
}

const defaultEventSettingsPublic: PublicEventSettings = {
  event_name: "Global Microgravity Forum India 2027",
  short_name: "GMF India 2027",
  theme: "Beyond Gravity. Beyond Borders.",
  proposed_dates: "15–16 February 2027",
  dates_confirmed: false,
  start_iso: "2027-02-15T09:00:00+05:30",
  end_iso: "2027-02-16T18:30:00+05:30",
  venue_name: "Cambridge Institute of Technology",
  venue_city: "Bengaluru, India",
  venue_confirmed: false,
  duration_days: 2,
  focus_areas: [
    "Microgravity research",
    "Space technology",
    "Aerospace",
    "Scientific research",
    "Advanced manufacturing",
    "International collaboration",
    "Industry and academic partnerships",
  ],
  abstract_portal_enabled: false,
  abstract_deadline: null,
};

const defaultTicketCategoriesPublic: PublicTicketCategory[] = [
  {
    code: "visitor",
    name: "Visitor Pass",
    price_minor: 50000,
    duration_label: "One-day access",
    benefits: ["One-day access", "Exhibition stalls", "Open forum"],
    description: "Explore the international technology exhibition and open forum sessions.",
    sort_order: 1,
  },
  {
    code: "silver",
    name: "Silver Pass",
    price_minor: 80000,
    duration_label: "Two-day access",
    benefits: ["Two-day access", "Open forum"],
    description: "Full two-day access to the exhibition halls and open forum sessions.",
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
      "Comprehensive two-day conference access including scientific workshops, international panel discussions, and lounge access.",
    sort_order: 3,
  },
  {
    code: "platinum",
    name: "Platinum Pass",
    price_minor: 500000,
    duration_label: "Two-day access",
    benefits: ["Two-day access", "Gold Pass benefits", "Lounge access", "VIP access", "Food"],
    description:
      "Executive two-day delegate experience including full conference access, lounge access, executive hospitality, and VIP access.",
    sort_order: 4,
  },
];

const defaultExhibitionPackagesPublic: PublicExhibitionPackage[] = [
  {
    code: "associate",
    name: "Associate",
    dimensions: "2 × 2 m",
    area_sqm: 4,
    price_minor: 7500000,
    description:
      "Compact exhibition showcase ideal for aerospace startups, payload teams, and university spin-offs.",
    sort_order: 1,
  },
  {
    code: "silver",
    name: "Silver",
    dimensions: "3 × 3 m",
    area_sqm: 9,
    price_minor: 15000000,
    description:
      "Standard exhibition booth designed for space technology companies, R&D laboratories, and instrumentation providers.",
    sort_order: 2,
  },
  {
    code: "gold",
    name: "Gold",
    dimensions: "4 × 3 m",
    area_sqm: 12,
    price_minor: 25000000,
    description:
      "Dedicated showcase footprint with meeting space for established aerospace, biotech, and manufacturing leaders.",
    sort_order: 3,
  },
  {
    code: "platinum",
    name: "Platinum",
    dimensions: "6 × 3 m",
    area_sqm: 18,
    price_minor: 40000000,
    description:
      "Flagship exhibition pavilion engineered for mission integrators, hardware demonstrations, and international partners.",
    sort_order: 4,
  },
];

const defaultSponsorshipTiersPublic: PublicSponsorshipTier[] = [
  {
    code: "platinum",
    name: "Platinum Sponsorship",
    price_minor: 100000000,
    slot_count: 1,
    benefits: [
      "Premier brand recognition across summit communications",
      "Executive VIP Lounge hospitality access",
      "Strategic exhibition presence & curated networking introductions",
    ],
    brochure_url: "",
    sort_order: 1,
  },
  {
    code: "gold",
    name: "Gold Sponsorship",
    price_minor: 70000000,
    slot_count: 2,
    benefits: [
      "Prominent recognition across conference venues & digital channels",
      "Executive networking & exhibition participation opportunities",
    ],
    brochure_url: "",
    sort_order: 2,
  },
  {
    code: "silver",
    name: "Silver Sponsorship",
    price_minor: 50000000,
    slot_count: 2,
    benefits: [
      "Institutional brand visibility across programme sessions",
      "Business & scientific matchmaking engagement",
    ],
    brochure_url: "",
    sort_order: 3,
  },
  {
    code: "associate",
    name: "Associate Sponsorship",
    price_minor: 20000000,
    slot_count: 2,
    benefits: [
      "Category partnership acknowledgment across forum channels",
      "Curated delegation & networking participation",
    ],
    brochure_url: "",
    sort_order: 4,
  },
];

const defaultPlatformData: PublicPlatformData = {
  eventSettings: defaultEventSettingsPublic,
  partners: [],
  speakers: [],
  sessions: [],
  ticketCategories: defaultTicketCategoriesPublic,
  exhibitionPackages: defaultExhibitionPackagesPublic,
  sponsorshipTiers: defaultSponsorshipTiersPublic,
  confirmedSponsors: [],
  floorPlanBooths: [],
};

export const getPublicPlatformData = createServerFn({ method: "GET" }).handler(
  async (): Promise<PublicPlatformData> => {
    if (!process.env["SUPABASE_URL"] || !process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
      return defaultPlatformData;
    }

    try {
      const { getAdminDb } = await import("./server-guards.server");
      const db = await getAdminDb();

      const [
        settingsRes,
        partnersRes,
        speakersRes,
        sessionsRes,
        ticketsRes,
        exPkgRes,
        exBoothsRes,
        tiersRes,
        sponsorsRes,
      ] = await Promise.all([
        db
          .from("gmf_event_settings")
          .select(
            "event_name,short_name,theme,proposed_dates,dates_confirmed,start_iso,end_iso,venue_name,venue_city,venue_confirmed,duration_days,focus_areas,abstract_portal_enabled,abstract_deadline",
          )
          .eq("id", true)
          .maybeSingle(),
        db
          .from("gmf_partners")
          .select("id,name,slug,logo_url,description,category,website_url,display_order")
          .eq("published", true)
          .eq("confirmation_status", "confirmed")
          .order("display_order"),
        db
          .from("gmf_speakers")
          .select(
            "id,full_name,designation,organization,country,bio,photo_url,session_title,session_details,category,display_order",
          )
          .eq("published", true)
          .eq("confirmation_status", "confirmed")
          .order("display_order"),
        db
          .from("gmf_programme_sessions")
          .select(
            "id,day,session_date,start_time,end_time,title,category,description,room,speaker_summary,display_order",
          )
          .eq("published", true)
          .order("day")
          .order("display_order"),
        db
          .from("gmf_ticket_categories")
          .select("code,name,price_minor,duration_label,benefits,description,sort_order")
          .neq("code", "complimentary")
          .order("sort_order"),
        db
          .from("gmf_exhibition_packages")
          .select("code,name,dimensions,price_minor,description,sort_order")
          .eq("active", true)
          .order("sort_order"),
        db
          .from("gmf_exhibition_booths")
          .select("id,booth_code,package_code,dimensions,status")
          .eq("floor_plan_published", true)
          .order("booth_code"),
        db
          .from("gmf_sponsorship_tiers")
          .select("code,name,price_minor,benefits,brochure_url,sort_order")
          .eq("published", true)
          .order("sort_order"),
        db
          .from("gmf_sponsorship_enquiries")
          .select("organization,website,interested_tier,confirmed_logo_url")
          .eq("public_approved", true)
          .eq("status", "contracted"),
      ]);

      const s = settingsRes.data;
      const eventSettings: PublicEventSettings = s
        ? {
            event_name: s.event_name,
            short_name: s.short_name,
            theme: s.theme,
            proposed_dates: s.proposed_dates,
            dates_confirmed: s.dates_confirmed,
            start_iso: s.start_iso,
            end_iso: s.end_iso,
            venue_name: s.venue_name,
            venue_city: s.venue_city,
            venue_confirmed: s.venue_confirmed,
            duration_days: s.duration_days,
            focus_areas: s.focus_areas,
            abstract_portal_enabled: s.abstract_portal_enabled,
            abstract_deadline: s.abstract_deadline,
          }
        : defaultEventSettingsPublic;

      const booths = exBoothsRes.data ?? [];

      const pkgs: PublicExhibitionPackage[] =
        exPkgRes.data && exPkgRes.data.length > 0
          ? exPkgRes.data.map((p) => {
              const fallback = defaultExhibitionPackagesPublic.find((d) => d.code === p.code);
              return {
                code: p.code as ExhibitionPackageCode,
                name: p.name,
                dimensions: p.dimensions,
                area_sqm: areaFromDimensions(p.dimensions) || (fallback?.area_sqm ?? 0),
                price_minor: p.price_minor ?? fallback?.price_minor ?? 0,
                description: fallback?.description ?? p.description,
                sort_order: p.sort_order,
              };
            })
          : defaultExhibitionPackagesPublic;

      const ticketCategories: PublicTicketCategory[] =
        ticketsRes.data && ticketsRes.data.length > 0
          ? ticketsRes.data.map((t) => {
              const fallback = defaultTicketCategoriesPublic.find((d) => d.code === t.code);
              return {
                code: t.code as PassTierCode,
                name: t.name,
                price_minor: t.price_minor ?? fallback?.price_minor ?? 0,
                duration_label: t.duration_label,
                benefits: t.benefits,
                description: t.description,
                sort_order: t.sort_order,
              };
            })
          : defaultTicketCategoriesPublic;

      const sponsorshipTiers: PublicSponsorshipTier[] =
        tiersRes.data && tiersRes.data.length > 0
          ? tiersRes.data.map((t) => {
              const fallback = defaultSponsorshipTiersPublic.find((d) => d.code === t.code);
              return {
                code: t.code as SponsorshipTierCode,
                name: t.name.endsWith("Sponsor")
                  ? t.name.replace(/ Sponsor$/, " Sponsorship")
                  : t.name,
                price_minor: t.price_minor ?? fallback?.price_minor ?? 0,
                slot_count: fallback?.slot_count ?? 1,
                benefits: t.benefits.length > 0 ? t.benefits : (fallback?.benefits ?? []),
                brochure_url: t.brochure_url,
                sort_order: t.sort_order,
              };
            })
          : defaultSponsorshipTiersPublic;

      return {
        eventSettings,
        partners: partnersRes.data ?? [],
        speakers: speakersRes.data ?? [],
        sessions: sessionsRes.data ?? [],
        ticketCategories,
        exhibitionPackages: pkgs,
        sponsorshipTiers,
        confirmedSponsors: sponsorsRes.data ?? [],
        floorPlanBooths: booths.map(({ id, booth_code, package_code, dimensions, status }) => ({
          id,
          booth_code,
          package_code,
          dimensions,
          status,
        })),
      };
    } catch (err) {
      console.warn("[getPublicPlatformData] Falling back to defaults:", err);
      return defaultPlatformData;
    }
  },
);
