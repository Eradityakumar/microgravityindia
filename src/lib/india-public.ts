import orbit from "@/assets/indian-ocean-horizon.asset.json";
import crystals from "@/assets/crystals.asset.json";
import manufacturing from "@/assets/manufacturing.asset.json";
import robotics from "@/assets/robotics.asset.json";
import auditorium from "@/assets/india/auditorium.asset.json";
import { indiaCampus, indiaPhotos } from "./india-media";
import { allianceSummary } from "./gmf-content";
export const media = {
  orbit: orbit.url,
  crystals: crystals.url,
  manufacturing: manufacturing.url,
  robotics: robotics.url,
  auditorium: auditorium.url,
  campus: indiaCampus.url,
  lounge: indiaPhotos[4].full,
  workspace: indiaPhotos[3].full,
  seminar: indiaPhotos[7].full,
};
export const publicPages = {
  about: {
    label: "About",
    title: "A shared frontier. An Indian destination.",
    intro:
      "Global Microgravity Forum India 2027 is an independent international conference, technology exhibition and business summit connecting science, industry and investment.",
    image: media.orbit,
  },
  organizers: {
    label: "Organizers",
    title: "The Organizations Behind the Forum.",
    intro: `${allianceSummary}. An international alliance bringing together scientific excellence, industrial capabilities and technological innovation.`,
    image: media.campus,
  },
  programme: {
    label: "Programme",
    title: "Two days. A world of possibility.",
    intro:
      "15-16 February 2027 · Bengaluru. Scientific exchange, industrial perspectives and international collaboration. All times use Asia/Kolkata.",
    image: media.auditorium,
  },
  speakers: {
    label: "Speakers",
    title: "Ideas that move industries forward.",
    intro:
      "International speaker announcements coming soon. Names, affiliations and portraits will be published only after confirmation.",
    image: media.auditorium,
  },
  panels: {
    label: "Panel discussions",
    title: "Different perspectives. Shared questions.",
    intro:
      "Proposed conversations about the microgravity economy, biotechnology, pharmaceutical innovation, orbital infrastructure, space security, dual-use technologies and international cooperation.",
    image: media.seminar,
  },
  "company-presentations": {
    label: "Company presentations",
    title: "Technology. Capabilities. Collaboration.",
    intro:
      "Present your technology, research capabilities, and industrial innovations to international scientists, space leaders, and institutional partners.",
    image: media.workspace,
  },
  workshops: {
    label: "Workshops",
    title: "From scientific curiosity to real-world applications.",
    intro:
      "Scientific and technical workshops connecting experimental design, advanced manufacturing, orbital connectivity, and commercialisation.",
    image: media.manufacturing,
  },
  exhibition: {
    label: "Exhibition",
    title: "Exhibition Opportunities",
    intro:
      "Showcase your innovations, connect with global industry leaders, and explore new opportunities in microgravity, space technology, aerospace and advanced manufacturing at Global Microgravity Forum India 2027.",
    image: media.robotics,
  },
  exhibitors: {
    label: "Exhibitors",
    title: "The innovators shaping what comes next.",
    intro:
      "The confirmed exhibitor directory will be released following participation approval. No companies are presented as confirmed exhibitors yet.",
    image: media.manufacturing,
  },
  "floor-plan": {
    label: "Exhibition Floor Plan",
    title: "Interactive Exhibition Booths",
    intro:
      "Browse exhibition booth spaces across Associate (12), Silver (30), Gold (6), and Platinum (2) categories and select an available slot to enquire.",
    image: media.workspace,
  },
  sponsorship: {
    label: "Sponsorship",
    title: "Become Part of the Next Frontier.",
    intro:
      "Partner with Global Microgravity Forum India 2027 to position your organisation alongside international researchers, aerospace pioneers, and industrial leaders.",
    image: media.orbit,
  },
  investment: {
    label: "Business & Investment",
    title: "Where global partnerships take shape.",
    intro:
      "A meeting point for investors, technology companies, research institutions and industrial leaders to explore collaboration and research-to-market pathways.",
    image: media.workspace,
  },
  b2b: {
    label: "B2B networking",
    title: "From introductions to possibilities.",
    intro:
      "Structured scientific and business partnering connecting delegates, researchers, exhibitors, and investors across both forum days.",
    image: media.workspace,
  },
  "vip-lounge": {
    label: "VIP & Executive Lounge",
    title: "Where Global Leaders Connect.",
    intro:
      "An exclusive environment designed for high-level institutional dialogue, executive networking and strategic international partnerships.",
    image: media.lounge,
  },
  "food-truck-village": {
    label: "Food Truck Village",
    title: "Where innovation meets culture.",
    intro:
      "A planned outdoor food and informal networking experience. Vendors, menus, opening hours and hospitality arrangements are not yet confirmed.",
    image: media.campus,
  },
  venue: {
    label: "Venue",
    title: "A campus built for connection.",
    intro:
      "Cambridge Institute of Technology · Bengaluru, Karnataka, India. Explore authentic photographs of the existing campus, auditorium and collaborative spaces.",
    image: media.campus,
  },
  travel: {
    label: "Destination Bengaluru",
    title: "Meet in Bengaluru. Connect with the world.",
    intro:
      "An international destination for engineering, scientific research and technology. GMF India meets at Cambridge Institute of Technology, 15-16 February 2027.",
    image: media.campus,
  },
  registration: {
    label: "Registration",
    title: "Your Gateway to the Global Microgravity Economy.",
    intro:
      "Explore Visitor, Silver, Gold, and Platinum pass categories for Global Microgravity Forum India 2027 in Bengaluru and register your interest with our team.",
    image: media.orbit,
  },
  "call-for-speakers": {
    label: "Call for Speakers",
    title: "Bring your perspective to the frontier.",
    intro:
      "Express your interest in contributing to GMF India. Submissions are reviewed; applying does not guarantee a speaking invitation.",
    image: media.auditorium,
  },
  media: {
    label: "Media centre",
    title: "A global conversation. A credible story.",
    intro:
      "Approved press releases, media assets and accreditation information will be published following review.",
    image: media.orbit,
  },
  news: {
    label: "News",
    title: "The next chapter starts here.",
    intro:
      "Official GMF India announcements will appear as they are approved. No media coverage or partnerships are implied.",
    image: media.orbit,
  },
  faq: {
    label: "Visitor information",
    title: "Your questions. Clear answers.",
    intro:
      "Essential information for GMF India 2027, from the event dates to participation and venue arrangements.",
    image: media.campus,
  },
  contact: {
    label: "Contact",
    title: "Let’s start a conversation.",
    intro:
      "Contact the GMF India team about science, participation, exhibition, sponsorship or international collaboration.",
    image: media.workspace,
  },
  "science-and-technology": {
    label: "Science & Technology",
    title: "The next frontier is beyond Earth.",
    intro:
      "Explore the potential of altered-gravity research, pharmaceuticals, biotechnology, advanced materials and orbital manufacturing, with scientific rigour and terrestrial validation.",
    image: media.crystals,
  },
  "defence-and-dual-use": {
    label: "Defence, Security & Dual-Use",
    title: "Defence, Security & Dual-Use Technologies",
    intro:
      "A strategic pillar of GMF India 2027, connecting space, aerospace, security and industry through institutional collaboration, research and responsible innovation.",
    image: media.orbit,
  },
  "swiss-india-collaboration": {
    label: "International collaboration",
    title: "Two nations. One shared frontier.",
    intro:
      "From Switzerland to India. From India to Switzerland. A bidirectional exchange of scientific knowledge, industrial expertise, technology and investment.",
    image: media.orbit,
  },
  archive: {
    label: "India archive",
    title: "The conversation continues.",
    intro:
      "Verified GMF India highlights and scientific outcomes will be published after the event and content review.",
    image: media.auditorium,
  },
} as const;
export type PublicPageKey = keyof typeof publicPages;
export const primaryNav = [
  { to: "/about", label: "About" },
  { to: "/programme", label: "Programme" },
  { to: "/speakers", label: "Speakers" },
  { to: "/exhibition", label: "Exhibition" },
  { to: "/workshops", label: "Workshops" },
  { to: "/investment", label: "Business & Investment" },
  { to: "/venue", label: "Venue" },
  { to: "/sponsorship", label: "Sponsorship" },
] as const;
export const tracks = [
  "Main Stage",
  "Panel Discussions",
  "Company Presentations",
  "Workshops",
  "B2B Meetings",
  "Exhibition",
  "VIP Programme",
  "Networking",
] as const;
export const boothCategories = ["startup", "standard", "premium", "flagship"] as const;
export type BoothCategory = (typeof boothCategories)[number];
export const booths = boothCategories.flatMap((category) =>
  Array.from(
    {
      length:
        category === "startup" ? 12 : category === "standard" ? 30 : category === "premium" ? 6 : 2,
    },
    (_, i) => ({
      id: `${category === "startup" ? "SU" : category === "standard" ? "ST" : category === "premium" ? "PR" : "FL"}${String(i + 1).padStart(2, "0")}`,
      category,
      dimensions:
        category === "startup"
          ? "2 × 2 m"
          : category === "standard"
            ? "3 × 3 m"
            : category === "premium"
              ? "4 × 3 m"
              : "6 × 3 m",
    }),
  ),
);
