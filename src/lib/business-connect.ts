import { z } from "zod";

export const bcSectors = [
  "Aerospace",
  "Defence",
  "Space security",
  "National security",
  "Dual-use technologies",
  "Cybersecurity",
  "Secure communications",
  "Advanced manufacturing",
  "Robotics",
  "Electronics",
  "Semiconductors",
  "Strategic materials",
  "Research and development",
  "Government and institutional cooperation",
  "Industrial partnerships",
  "Deep-tech investment",
  "Microgravity research",
  "Biotechnology",
  "Pharmaceuticals",
] as const;

/** Profiles in these sectors are held for administrative review before they are discoverable. */
export const sensitiveSectors: readonly string[] = [
  "Defence",
  "Space security",
  "National security",
  "Dual-use technologies",
];

export const bcTables = 20;
const days = ["2027-02-15", "2027-02-16"];
export const bcSlots = days.flatMap((d) =>
  Array.from({ length: 14 }, (_, i) => {
    const m = 600 + i * 30;
    return `${d}T${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  }),
);
export function slotLabel(slot: string) {
  const [d, t] = slot.split("T");
  return `${d === "2027-02-15" ? "15" : "16"} Feb · ${t} IST`;
}

export const profileSchema = z.object({
  display_name: z.string().trim().min(2).max(100),
  organization: z.string().trim().min(2).max(160),
  job_title: z.string().trim().max(120),
  country: z.string().trim().max(80),
  bio: z.string().trim().max(1200),
  sectors: z.array(z.enum(bcSectors)).min(1).max(8),
  interests: z.array(z.enum(bcSectors)).min(1).max(8),
  availability: z.array(z.string().refine((s) => bcSlots.includes(s))).max(bcSlots.length),
  invitation_only: z.boolean(),
});
export type ProfileInput = z.infer<typeof profileSchema>;

export function needsReview(sectors: readonly string[], interests: readonly string[]) {
  return [...sectors, ...interests].some((s) => sensitiveSectors.includes(s));
}

type MatchProfile = {
  sectors: readonly string[];
  interests: readonly string[];
  availability: readonly string[];
};
/** Complementary match: what they offer meets what I seek (and the reverse), plus shared sectors and shared availability. 0-100. */
export function matchScore(me: MatchProfile, them: MatchProfile) {
  const overlap = (a: readonly string[], b: readonly string[]) =>
    a.filter((x) => b.includes(x)).length;
  const seekMet = me.interests.length
    ? overlap(me.interests, them.sectors) / me.interests.length
    : 0;
  const offerMet = them.interests.length
    ? overlap(them.interests, me.sectors) / them.interests.length
    : 0;
  const shared = Math.min(1, overlap(me.sectors, them.sectors) / 3);
  const avail = overlap(me.availability, them.availability) > 0 ? 1 : 0;
  return Math.round(seekMet * 40 + offerMet * 30 + shared * 15 + avail * 15);
}

/** First slot both are available and free, with the lowest free table. */
export function pickSchedule(opts: {
  availA: readonly string[];
  availB: readonly string[];
  busy: readonly string[];
  tablesTaken: Record<string, number[]>;
  preferred?: string | undefined;
}) {
  const candidates = opts.preferred ? [opts.preferred] : bcSlots;
  for (const slot of candidates) {
    if (!opts.availA.includes(slot) || !opts.availB.includes(slot) || opts.busy.includes(slot))
      continue;
    const taken = opts.tablesTaken[slot] ?? [];
    for (let t = 1; t <= bcTables; t++) if (!taken.includes(t)) return { slot, table: t };
  }
  return null;
}

export function meetingIcs(m: { id: string; slot: string; table: number; title: string }) {
  const start = new Date(m.slot + ":00+05:30");
  const end = new Date(start.getTime() + 30 * 60000);
  const f = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GMF India 2027//Business Connect//EN",
    "BEGIN:VEVENT",
    `UID:${m.id}@microgravityindia.com`,
    `DTSTAMP:${f(new Date())}`,
    `DTSTART:${f(start)}`,
    `DTEND:${f(end)}`,
    `SUMMARY:${m.title.replace(/[,\r;\n]/g, " ")}`,
    `LOCATION:B2B Networking Centre table ${m.table}\\, Cambridge Institute of Technology\\, Bengaluru`,
    "BEGIN:VALARM",
    "TRIGGER:-PT15M",
    "ACTION:DISPLAY",
    "DESCRIPTION:GMF Business Connect meeting",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
