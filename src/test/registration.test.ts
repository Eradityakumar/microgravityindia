import { describe, it, expect } from "vitest";
import {
  registrationPrices,
  registrationSchema,
  sponsorshipSchema,
  gstBreakdown,
  disabledActivation,
  maySubmitRegistration,
  canAccessBusinessConnect,
  confirmationDisposition,
  remainingSponsorships,
} from "@/lib/registration";
describe("Approved GMF registration and launch safeguards", () => {
  it("charges professional delegates INR 1,000 for both days", () =>
    expect(registrationPrices.professional).toBe(100000));
  it("charges associations the standard INR 1,000", () =>
    expect(registrationPrices.association).toBe(100000));
  it("keeps student registration complimentary", () => expect(registrationPrices.student).toBe(0));
  it("keeps research institution registration complimentary", () =>
    expect(registrationPrices.research).toBe(0));
  it("splits 18% inclusive GST into INR 847.46 and INR 152.54", () =>
    expect(gstBreakdown(18)).toEqual({ base: 84746, gst: 15254, total: 100000 }));
  it("never adds GST on top of INR 1,000", () =>
    expect(gstBreakdown(0).total).toBe(gstBreakdown(18).total));
  it("keeps every launch channel off and test mode on", () =>
    expect(disabledActivation).toEqual({
      registration_enabled: false,
      complimentary_enabled: false,
      payments_enabled: false,
      ticketing_enabled: false,
      delegate_accounts_enabled: false,
      business_connect_enabled: false,
      emails_enabled: false,
      test_mode: true,
    }));
  it.each(["professional", "student", "research", "association"] as const)(
    "blocks %s applications while inactive",
    (c) => expect(maySubmitRegistration(c, disabledActivation, true)).toBe(false),
  );
  it("never permits a non-test public registration", () =>
    expect(
      maySubmitRegistration(
        "professional",
        { registration_enabled: true, complimentary_enabled: true },
        false,
      ),
    ).toBe(false));
  it("requires the independent complimentary switch", () =>
    expect(
      maySubmitRegistration(
        "student",
        { registration_enabled: true, complimentary_enabled: false },
        true,
      ),
    ).toBe(false));
  it("allows an authorized paid-category test application only when enabled", () =>
    expect(
      maySubmitRegistration(
        "association",
        { registration_enabled: true, complimentary_enabled: false },
        true,
      ),
    ).toBe(true));
  it("requires institutional role for R&D verification", () =>
    expect(
      registrationSchema.safeParse({
        name: "Test Researcher",
        organization: "Test Institution",
        role: "",
        category: "research",
        consent: true,
      }).success,
    ).toBe(false));
  it.each(["pending", "payment_pending", "waitlisted", "rejected", "cancelled"])(
    "denies private networking to %s registration",
    (status) =>
      expect(canAccessBusinessConnect({ status, entitlements: ["business_connect"] })).toBe(false),
  );
  it("requires the Business Connect entitlement for a confirmed registration", () =>
    expect(canAccessBusinessConnect({ status: "confirmed", entitlements: [] })).toBe(false));
  it("allows confirmed entitled participants", () =>
    expect(
      canAccessBusinessConnect({ status: "confirmed", entitlements: ["business_connect"] }),
    ).toBe(true));
  it("places the 1,001st person on the waiting list", () => {
    expect(confirmationDisposition(999)).toBe("confirmed");
    expect(confirmationDisposition(1000)).toBe("waitlisted");
  });
  it("counts exactly two sponsorship opportunities", () => {
    expect(remainingSponsorships([{ status: "available" }, { status: "available" }])).toBe(2);
    expect(remainingSponsorships([{ status: "reserved" }, { status: "available" }])).toBe(1);
    expect(remainingSponsorships([{ status: "contracted" }, { status: "closed" }])).toBe(0);
    expect(() =>
      remainingSponsorships([
        { status: "available" },
        { status: "available" },
        { status: "available" },
      ]),
    ).toThrow();
  });
  it("rejects unsafe sponsorship website URL protocols", () => {
    const base = {
      organization: "Org",
      country: "India",
      sector: "Aerospace",
      contact_name: "Test User",
      position: "Director",
      email: "test@example.com",
      phone: "+91 9999999999",
      objectives: "Strategic sponsorship enquiry",
      requirements: "",
      consent: true,
      trap: "",
    };
    expect(sponsorshipSchema.safeParse({ ...base, website: "https://example.com" }).success).toBe(
      true,
    );
    expect(sponsorshipSchema.safeParse({ ...base, website: "" }).success).toBe(true);
    expect(sponsorshipSchema.safeParse({ ...base, website: "javascript:alert(1)" }).success).toBe(
      false,
    );
    expect(sponsorshipSchema.safeParse({ ...base, website: "data:text/html,hi" }).success).toBe(
      false,
    );
  });
});
