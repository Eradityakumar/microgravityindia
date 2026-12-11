import { describe, expect, it } from "vitest";
import { organizerLogos } from "@/lib/organizer-logos";
import {
  editions,
  editionOrder,
  editionState,
  boothInventory,
  participantCapacity,
  organizers,
  coOrganizers,
  organizingInstitutions,
} from "@/lib/gmf-content";
describe("GMF edition rules", () => {
  it("identifies India as the first edition and primary website edition", () => {
    expect(editions.india.number).toBe(1);
    expect(editionOrder[0]).toBe("india");
  });
  it("identifies Switzerland as the second edition", () => {
    expect(editions.switzerland.number).toBe(2);
    expect(editionOrder[1]).toBe("switzerland");
  });
  it("keeps India on 15–16 February 2027 in Asia/Kolkata", () => {
    expect(editions.india.start).toBe("2027-02-15T00:00:00+05:30");
    expect(editions.india.end).toBe("2027-02-17T00:00:00+05:30");
    expect(editions.india.timezone).toBe("Asia/Kolkata");
  });
  it("keeps Switzerland on 25–26 January 2027 in Europe/Zurich", () => {
    expect(editions.switzerland.start).toBe("2027-01-25T00:00:00+01:00");
    expect(editions.switzerland.end).toBe("2027-01-27T00:00:00+01:00");
    expect(editions.switzerland.timezone).toBe("Europe/Zurich");
  });
  it("switches India to archive at its local end boundary", () => {
    expect(editionState("india", new Date("2027-02-16T18:29:59Z")).status).toBe("live");
    expect(editionState("india", new Date("2027-02-16T18:30:00Z")).status).toBe("ended");
  });
  it("switches Switzerland to archive at its local end boundary", () => {
    expect(editionState("switzerland", new Date("2027-01-26T22:59:59Z")).status).toBe("live");
    expect(editionState("switzerland", new Date("2027-01-26T23:00:00Z")).status).toBe("ended");
  });
  it("caps the planned inventory at 50 booths including allocations", () => {
    expect(boothInventory.maximum).toBe(50);
    expect(
      boothInventory.startup +
        boothInventory.standard +
        boothInventory.premium +
        boothInventory.flagship,
    ).toBe(50);
    expect(
      boothInventory.organizerAllocation +
        boothInventory.sponsorAllocation +
        boothInventory.directSaleAllocation,
    ).toBe(50);
  });
  it("keeps the India unique participant planning capacity at 1000", () => {
    expect(participantCapacity).toBe(1000);
  });
  it("keeps exactly three principal organizers in their approved display order", () => {
    expect(organizers.map(([name]) => name)).toEqual([
      "Galactic 3D",
      "Cambridge Institute of Technology",
      "Space Systems Innovation Platform (SSIP)",
    ]);
  });
  it("includes CoE Space Tech as the eighth co-organizer after the approved existing institutions", () => {
    expect(coOrganizers.map(([name]) => name)).toEqual([
      "Cellestia Space",
      "Space Philic",
      "AkashaLabdhi",
      "Space Cargo Unlimited",
      "ATMOS Space Cargo",
      "Inbound Aerospace",
      "Wavetech Telecom Private Limited",
      "TECHNOPARK® Luzern",
      "Lucerne University of Applied Sciences and Arts (HSLU / BIOTESC)",
      "CoE Space Tech",
    ]);
    expect(new Set(organizingInstitutions.map(([name]) => name)).size).toBe(13);
  });
  it("provides one distinct original logo for each of the eleven organizing institutions", () => {
    expect(Object.keys(organizerLogos)).toHaveLength(13);
    expect(new Set(organizingInstitutions.map(([name]) => organizerLogos[name].src)).size).toBe(13);
    for (const [name] of organizingInstitutions) {
      expect(organizerLogos[name].src).toMatch(/^\/assets\/organizers\//);
      expect(organizerLogos[name].width).toBeGreaterThan(0);
      expect(organizerLogos[name].height).toBeGreaterThan(0);
    }
  });
  it.each([
    ["CoE Space Tech", "https://coespacetech.com"],
    ["Inbound Aerospace", "https://inboundaerospace.com"],
    ["Galactic 3D", "https://www.galactic-3d.com/"],
    ["Space Systems Innovation Platform (SSIP)", "https://www.ssip-pl.ch/"],
    ["Cambridge Institute of Technology", "https://engg.cambridge.edu.in/"],
    ["Cellestia Space", "https://cellestia.space/"],
    ["Space Philic", "https://www.spacephilic.com/"],
    ["AkashaLabdhi", "https://akashalabdhi.space/"],
    ["Space Cargo Unlimited", "https://space-cu.com/"],
    ["ATMOS Space Cargo", "https://atmos-space-cargo.com"],
    [
      "Wavetech Telecom Private Limited",
      "https://www.linkedin.com/company/wavetech-telecom-private-limited/",
    ],
    ["TECHNOPARK® Luzern", "https://www.technopark-luzern.ch/en/"],
    [
      "Lucerne University of Applied Sciences and Arts (HSLU / BIOTESC)",
      "https://www.hslu.ch/en/biotesc/",
    ],
  ] as const)("uses the approved official link for %s", (name, href) => {
    expect(organizerLogos[name].href).toBe(href);
  });
});
