import { describe, expect, it } from "vitest";
import {
  complimentaryPasses,
  complimentaryValueMinor,
  exhibitorVipAllowance,
  hasVipAccess,
  mayAssignPass,
  directSaleBoothsWithin,
  maxBooths,
  adminVipBases,
} from "@/lib/exhibitor";

describe("exhibitor policy", () => {
  it("every booth type includes exactly four passes", () => {
    for (const t of ["startup", "standard", "premium", "flagship"] as const)
      expect(complimentaryPasses(1, t)).toBe(4);
  });
  it("four passes are worth INR 4,000 per booth", () => {
    expect(complimentaryValueMinor(1)).toBe(400000);
  });
  it("50 booths include 200 passes", () => {
    expect(complimentaryPasses(maxBooths)).toBe(200);
  });
  it("a company gets one VIP entitlement even with several booths", () => {
    expect(exhibitorVipAllowance(3)).toBe(1);
  });
  it("a fifth pass cannot be assigned for one booth", () => {
    expect(mayAssignPass(3, 1)).toBe(true);
    expect(mayAssignPass(4, 1)).toBe(false);
  });
  it("registration category alone never grants VIP", () => {
    expect(hasVipAccess({ status: "confirmed" }, null)).toBe(false);
    expect(hasVipAccess({ status: "pending" }, { basis: "exhibitor" })).toBe(false);
    expect(hasVipAccess({ status: "confirmed" }, { basis: "exhibitor" })).toBe(true);
  });
  it("administrators cannot grant VIP to ordinary delegate categories", () => {
    expect(adminVipBases).not.toContain("professional");
    expect(adminVipBases).not.toContain("student");
    expect(adminVipBases).not.toContain("exhibitor");
  });
  it("direct-sale booths stay within 33", () => {
    expect(directSaleBoothsWithin(3, 30)).toBe(true);
    expect(directSaleBoothsWithin(4, 30)).toBe(false);
  });
});
