import ssip from "@/assets/organizers/ssip.webp.asset.json";
import cambridge from "@/assets/organizers/cambridge-institute-of-technology-v2.png.asset.json";
import cellestia from "@/assets/organizers/cellestia-space-supplied-logo.png.asset.json";
import galactic from "@/assets/organizers/galactic-3d-official.svg.asset.json";
import philic from "@/assets/organizers/space-philic-light-v1.png.asset.json";
import akashalabdhi from "@/assets/organizers/akashalabdhi.webp.asset.json";
import cargo from "@/assets/organizers/space-cargo-unlimited.webp.asset.json";
import inbound from "@/assets/organizers/inbound-aerospace.png.asset.json";
import atmos from "@/assets/organizers/atmos-space-cargo.png.asset.json";
import wavetech from "@/assets/organizers/wavetech-telecom.webp.asset.json";
import technopark from "@/assets/organizers/technopark-luzern.png.asset.json";
import hslu from "@/assets/organizers/hslu-biotesc-trimmed.png.asset.json";
import coe from "@/assets/organizers/coe-space-tech.png.asset.json";
import type { organizingInstitutions } from "./gmf-content";

type OrganizerName = (typeof organizingInstitutions)[number][0];
/**
 * Optical presentation inside the shared invisible zone of each category.
 * scale: share of the zone's logo box the artwork may occupy (1 = full box).
 * x / y: optical offsets in px; caption: restrained name shown under the mark.
 */
type Presentation = {
  caption: string;
  maxWidth: number;
  maxHeight: number;
  scale?: number;
  x?: number;
  y?: number;
  showCaption?: boolean;
};
type OrganizerLogo = {
  src: string;
  width: number;
  height: number;
  href?: string;
  presentation: Presentation;
};

export const organizerLogos: Record<OrganizerName, OrganizerLogo> = {
  "CoE Space Tech": {
    src: coe.url,
    width: 204,
    height: 192,
    href: "https://coespacetech.com",
    presentation: { caption: "CoE Space Tech", maxWidth: 104, maxHeight: 98 },
  },
  "Space Systems Innovation Platform (SSIP)": {
    src: ssip.url,
    width: 498,
    height: 500,
    href: "https://www.ssip-pl.ch/",
    presentation: { caption: "SSIP", maxWidth: 104, maxHeight: 104 },
  },
  "Cambridge Institute of Technology": {
    src: cambridge.url,
    width: 1811,
    height: 1405,
    href: "https://engg.cambridge.edu.in/",
    presentation: { caption: "Cambridge Institute of Technology", maxWidth: 150, maxHeight: 108 },
  },
  "Cellestia Space": {
    src: cellestia.url,
    width: 1485,
    height: 783,
    href: "https://cellestia.space/",
    presentation: { caption: "Cellestia Space", maxWidth: 176, maxHeight: 88 },
  },
  "Galactic 3D": {
    src: galactic.url,
    width: 1667,
    height: 520,
    href: "https://www.galactic-3d.com/",
    presentation: { caption: "Galactic 3D", maxWidth: 224, maxHeight: 70, y: 2 },
  },
  "Space Philic": {
    src: philic.url,
    width: 2400,
    height: 791,
    href: "https://www.spacephilic.com/",
    presentation: { caption: "Space Philic", maxWidth: 184, maxHeight: 62 },
  },
  AkashaLabdhi: {
    src: akashalabdhi.url,
    width: 323,
    height: 102,
    href: "https://akashalabdhi.space/",
    presentation: { caption: "AkashaLabdhi", maxWidth: 176, maxHeight: 56 },
  },
  "Space Cargo Unlimited": {
    src: cargo.url,
    width: 203,
    height: 117,
    href: "https://space-cu.com/",
    presentation: { caption: "Space Cargo Unlimited", maxWidth: 128, maxHeight: 74 },
  },
  "ATMOS Space Cargo": {
    src: atmos.url,
    width: 672,
    height: 141,
    href: "https://atmos-space-cargo.com",
    presentation: { caption: "ATMOS Space Cargo", maxWidth: 190, maxHeight: 42 },
  },
  "Inbound Aerospace": {
    src: inbound.url,
    width: 248,
    height: 136,
    href: "https://inboundaerospace.com",
    presentation: { caption: "Inbound Aerospace", maxWidth: 150, maxHeight: 70 },
  },
  "Wavetech Telecom Private Limited": {
    src: wavetech.url,
    width: 499,
    height: 500,
    href: "https://www.linkedin.com/company/wavetech-telecom-private-limited/",
    presentation: { caption: "Wavetech Telecom", maxWidth: 76, maxHeight: 76 },
  },
  "TECHNOPARK® Luzern": {
    src: technopark.url,
    width: 1024,
    height: 193,
    href: "https://www.technopark-luzern.ch/en/",
    presentation: { caption: "TECHNOPARK® Luzern", maxWidth: 196, maxHeight: 40, y: 2 },
  },
  "Lucerne University of Applied Sciences and Arts (HSLU / BIOTESC)": {
    src: hslu.url,
    width: 266,
    height: 148,
    href: "https://www.hslu.ch/en/biotesc/",
    presentation: { caption: "HSLU · BIOTESC", maxWidth: 150, maxHeight: 82 },
  },
};
