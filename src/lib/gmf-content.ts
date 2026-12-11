export const editions = {
  switzerland: {
    name: "Switzerland",
    number: 2,
    editionLabel: "2nd Edition",
    dates: "25-26 January 2027",
    venue: "TECHNOPARK® Luzern",
    location: "Root D4 · Lucerne region, Switzerland",
    start: "2027-01-25T00:00:00+01:00",
    end: "2027-01-27T00:00:00+01:00",
    timezone: "Europe/Zurich",
  },
  india: {
    name: "India",
    number: 1,
    editionLabel: "1st Edition",
    dates: "15-16 February 2027",
    venue: "Cambridge Institute of Technology",
    location: "Bengaluru · Karnataka, India",
    start: "2027-02-15T00:00:00+05:30",
    end: "2027-02-17T00:00:00+05:30",
    timezone: "Asia/Kolkata",
  },
} as const;
export const editionOrder = ["india", "switzerland"] as const;
export function editionState(edition: keyof typeof editions, now: Date) {
  const e = editions[edition];
  if (now.getTime() >= Date.parse(e.end)) return { status: "ended" as const, days: 0 };
  if (now.getTime() >= Date.parse(e.start)) return { status: "live" as const, days: 0 };
  return {
    status: "upcoming" as const,
    days: Math.ceil((Date.parse(e.start) - now.getTime()) / 86400000),
  };
}
export const organizers = [
  ["Galactic 3D", "India"],
  ["Cambridge Institute of Technology", "India"],
  ["Space Systems Innovation Platform (SSIP)", "Switzerland"],
] as const;
export const coOrganizers = [
  ["Cellestia Space", "India"],
  ["Space Philic", "India"],
  ["AkashaLabdhi", "India"],
  ["Space Cargo Unlimited", "Europe"],
  ["ATMOS Space Cargo", ""],
  ["Inbound Aerospace", ""],
  ["Wavetech Telecom Private Limited", "India"],
  ["TECHNOPARK® Luzern", "Switzerland"],
  ["Lucerne University of Applied Sciences and Arts (HSLU / BIOTESC)", "Switzerland"],
  ["CoE Space Tech", ""],
] as const;
export const organizingInstitutions = [...organizers, ...coOrganizers] as const;
export const allianceSummary = `${organizers.length} Organizers · ${coOrganizers.length} Co-Organizers`;
export function institutionId(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");
}
export const themes = [
  [
    "Space Biotechnology & Life Sciences",
    "Cellular responses, organoids, tissue engineering and space physiology.",
  ],
  [
    "Pharmaceuticals & Biopharmaceuticals",
    "Protein crystallization, biologics and terrestrial validation of space-derived findings.",
  ],
  [
    "Advanced Materials",
    "Crystal growth, optical fibres, semiconductors and photonics in altered gravity.",
  ],
  ["Advanced Manufacturing", "Additive manufacturing, automation and industrial prototyping."],
  [
    "Orbital Infrastructure",
    "Research platforms, habitats, scientific payload integration and recovery.",
  ],
  [
    "Robotics, Electronics & Connectivity",
    "Scientific instrumentation, RF technologies and data acquisition.",
  ],
  [
    "Artificial Intelligence & Scientific Data",
    "Computational modelling, experimental design and scientific data processing.",
  ],
  [
    "Defence, Security & Dual-Use",
    "Space security, secure communications, resilient infrastructure and responsible dual-use innovation.",
  ],
  [
    "Investment & Commercialisation",
    "Technology transfer, research-to-market pathways and international partnerships.",
  ],
] as const;
export const boothInventory = {
  startup: 12,
  standard: 30,
  premium: 6,
  flagship: 2,
  organizerAllocation: 10,
  sponsorAllocation: 7,
  directSaleAllocation: 33,
  maximum: 50,
} as const;
export const participantCapacity = 1000;

export type EventSettings = {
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
  target_participants: number;
  target_booths: number;
  proposed_workshops: number;
  proposed_presentations: number;
  target_b2b_meetings: string;
  focus_areas: string[];
  abstract_portal_enabled: boolean;
  abstract_deadline: string;
};

export const eventSettingsDefault: EventSettings = {
  event_name: "Global Microgravity Forum India 2027",
  short_name: "GMF India 2027",
  theme: "Beyond Gravity. Beyond Borders.",
  proposed_dates: "15–16 February 2027",
  dates_confirmed: false,
  start_iso: "2027-02-15T09:00:00+05:30",
  end_iso: "2027-02-16T18:30:00+05:30",
  venue_name: "Cambridge Institute of Technology",
  venue_city: "Bengaluru, Karnataka, India",
  venue_confirmed: false,
  duration_days: 2,
  target_participants: 1000,
  target_booths: 50,
  proposed_workshops: 8,
  proposed_presentations: 36,
  target_b2b_meetings: "200+",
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
  abstract_deadline: "To be announced after scientific committee approval",
};

export const speakerCategories = {
  keynote: "Keynote Speakers",
  scientific: "Scientific Speakers",
  industry: "Industry Experts",
  panel: "Panel Members",
  international_delegate: "International Delegates",
} as const;
export type SpeakerCategory = keyof typeof speakerCategories;

export const programmeCategories = {
  keynote: "Keynote sessions",
  scientific_workshop: "Scientific workshops",
  company_presentation: "Company presentations",
  panel_discussion: "Panel discussions",
  international_conference: "International conference sessions",
  b2b_meeting: "B2B meetings",
  scientific_meeting: "Scientific meetings",
  industry_exhibition: "Industry exhibitions",
  networking: "Networking sessions",
} as const;
export type ProgrammeCategory = keyof typeof programmeCategories;

export const partnerCategories = {
  principal_organizer: "Principal Organizer",
  co_organizer: "Co-Organizer",
  academic_partner: "Academic Partner",
  industry_partner: "Industry Partner",
  ecosystem_partner: "Ecosystem Partner",
} as const;
export type PartnerCategory = keyof typeof partnerCategories;

export const staffRoles = {
  super_admin: "Super Admin",
  event_admin: "Event Admin",
  registration_manager: "Registration Manager",
  exhibition_manager: "Exhibition Manager",
  sponsorship_manager: "Sponsorship Manager",
  scientific_reviewer: "Scientific Reviewer",
  checkin_staff: "Check-in Staff",
} as const;
export type StaffRole = keyof typeof staffRoles;

export const planningWorkstreams = {
  objectives_targets: "Event objectives & targets",
  committee: "Committee responsibilities",
  venue: "Venue confirmation",
  partners: "Partner confirmation",
  mou_nda: "MOU & NDA tracking",
  sponsors: "Sponsor outreach",
  speakers: "Speaker outreach",
  logistics: "Logistics management",
  accommodation: "Accommodation",
  catering: "Catering",
  volunteers: "Volunteers",
  security: "Security arrangements",
  hospitality: "Hospitality",
  transportation: "Transportation",
  production_branding: "Production & branding",
  food_trucks: "Food-truck vendor management",
  launch_party: "Launch-party planning",
} as const;
export type PlanningWorkstream = keyof typeof planningWorkstreams;

export const abstractCategories = [
  "Microgravity Life Sciences & Space Biotechnology",
  "Pharmaceuticals & Protein Crystallization",
  "Advanced Materials & Crystal Growth",
  "Orbital & Additive Manufacturing",
  "Space Technology, Payloads & Orbital Infrastructure",
  "Aerospace, Defence & Dual-Use Resilience",
  "Robotics, Electronics & Secure Connectivity",
  "Industry–Academic Collaboration & Commercialisation",
] as const;

export const planningListedPartnerNames = [
  "Space Systems Innovation Platform (SSIP)",
  "Cambridge Institute of Technology",
  "Cellestia Space",
  "Galactic 3D",
  "Space Philic",
  "AkashaLabdhi",
  "Space Cargo Unlimited",
  "Wavetech Telecom Private Limited",
  "TECHNOPARK® Luzern",
  "Lucerne University of Applied Sciences and Arts (HSLU / BIOTESC)",
  "Cambrian Research Park (CRP)",
] as const;
export function pageHead(title: string, description: string, image?: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(image?.startsWith("https://")
        ? [
            { property: "og:image", content: image },
            { name: "twitter:image", content: image },
          ]
        : []),
    ],
  };
}
export const pages: Record<
  string,
  { title: string; eyebrow: string; description: string; paragraphs: string[] }
> = {
  about: {
    title: "A meeting point beyond borders.",
    eyebrow: "ABOUT GMF",
    description:
      "An independent scientific and industrial conference platform connecting research, technology and investment.",
    paragraphs: [
      "The Global Microgravity Forum brings science, industry and investment into a shared international conversation about microgravity research and the emerging orbital economy.",
      "GMF is an independent conference platform. It is not a space agency, launch provider or orbital platform operator, and does not guarantee access to space.",
    ],
  },
  "science-and-technology": {
    title: "From Earth to orbit. And back.",
    eyebrow: "SCIENCE & TECHNOLOGY",
    description: "Explore the research and industrial questions shaping microgravity science.",
    paragraphs: [
      "Microgravity changes the balance of forces in an experiment. Reduced sedimentation and buoyancy-driven convection can create conditions that help researchers investigate biological systems, materials and manufacturing processes.",
      "Results depend on experimental conditions and terrestrial validation. Microgravity does not automatically produce superior products or guarantee medical benefits.",
    ],
  },
  "swiss-india-collaboration": {
    title: "Science without borders. Innovation beyond gravity.",
    eyebrow: "THE INNOVATION BRIDGE",
    description:
      "A bidirectional exchange of science, industrial capability, talent and investment.",
    paragraphs: [
      "Switzerland brings pharmaceutical and biotechnology ecosystems, precision engineering, applied research and international innovation networks. India brings engineering capabilities, scientific talent, biotechnology, entrepreneurship and commercial space innovation.",
      "The forum creates a setting to explore joint research, technology transfer, industrial partnerships and startup internationalisation in both directions. No official government programme or endorsement is implied.",
    ],
  },
  news: {
    title: "News & announcements.",
    eyebrow: "GMF JOURNAL",
    description: "Official updates from the Global Microgravity Forum.",
    paragraphs: [
      "Approved announcements will appear here as they are released. No news articles or media coverage have been published on this platform yet.",
    ],
  },
  media: {
    title: "The media centre.",
    eyebrow: "PRESS & MEDIA",
    description: "Official information and approved assets for the Global Microgravity Forum.",
    paragraphs: [
      "Press releases, event fact sheets, approved photography and media accreditation details will be announced following organizer review. Logos and downloadable media are not yet released.",
    ],
  },
  archive: {
    title: "The conversation continues.",
    eyebrow: "GMF ARCHIVE",
    description: "Previous editions and the continuing international microgravity dialogue.",
    paragraphs: [
      "Verified previous-edition highlights will be added following publication approval. Explore the existing GMF website for its independently maintained event information.",
    ],
  },
  contact: {
    title: "Connect with the forum.",
    eyebrow: "CONTACT",
    description:
      "Official contact arrangements for science, exhibition and international collaboration.",
    paragraphs: [
      "India registration, exhibition, sponsorship and media enquiry channels will be announced after organizer approval. No applications or personal data are collected on this website at this stage.",
      "For the Swiss edition, use the existing official GMF Switzerland website and its contact arrangements.",
    ],
  },
};
