import { describe, it, expect } from "vitest";
import { booths, publicPages } from "@/lib/india-public";
import { interestSchema } from "@/lib/interest-schema";
const input = {
  name: "Test Delegate",
  email: "delegate@example.test",
  organization: "Test Research Institute",
  kind: "delegate",
  message: "Research collaboration",
  consent: true,
  website: "",
};
describe("India-only public rules", () => {
  it("contains only India event public pages, with no Swiss event page", () => {
    expect(Object.keys(publicPages)).not.toContain("switzerland");
    expect(Object.keys(publicPages)).not.toContain("editions");
  });
  it("keeps the complete proposed inventory at 50 unique booths", () => {
    expect(booths).toHaveLength(50);
    expect(new Set(booths.map((b) => b.id)).size).toBe(50);
  });
  it("keeps 12 startup booths", () =>
    expect(booths.filter((b) => b.category === "startup")).toHaveLength(12));
  it("keeps 30 standard booths", () =>
    expect(booths.filter((b) => b.category === "standard")).toHaveLength(30));
  it("keeps 6 premium booths", () =>
    expect(booths.filter((b) => b.category === "premium")).toHaveLength(6));
  it("keeps 2 flagship booths", () =>
    expect(booths.filter((b) => b.category === "flagship")).toHaveLength(2));
  it("accepts a valid expression of interest", () =>
    expect(interestSchema.safeParse(input).success).toBe(true));
  it("requires explicit contact consent", () =>
    expect(interestSchema.safeParse({ ...input, consent: false }).success).toBe(false));
  it("rejects invalid email", () =>
    expect(interestSchema.safeParse({ ...input, email: "invalid" }).success).toBe(false));
  it("rejects automated honeypot submissions", () =>
    expect(interestSchema.safeParse({ ...input, website: "spam" }).success).toBe(false));
});
