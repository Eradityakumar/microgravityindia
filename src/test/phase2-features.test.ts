import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  gstBreakdownForAmount,
  proposedPassTiers,
  proposedSponsorshipTiers,
} from "@/lib/registration";
import {
  boothGridItems,
  exhibitionApplicationSchema,
  exhibitionDetailedAllocation,
  exhibitionTargetBooths,
  exhibitionUnallocatedBooths,
  proposedExhibitionPackages,
} from "@/lib/exhibitor";
import { interestSchema } from "@/lib/interest-schema";
import {
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from "@/lib/razorpay.server";
import { sanitizeCsvCell, toCsv } from "@/lib/server-guards.server";
import { validatePdfPayload } from "@/lib/abstracts.functions";

describe("Phase 2 Razorpay HMAC verification", () => {
  it("verifies valid payment signatures and rejects tampered values", () => {
    const secret = "test_rzp_secret_123";
    const orderId = "order_ABC123";
    const paymentId = "pay_XYZ789";
    const validSig = createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex");

    expect(
      verifyRazorpayPaymentSignature({ orderId, paymentId, signature: validSig, secret }),
    ).toBe(true);
    expect(
      verifyRazorpayPaymentSignature({
        orderId: "order_TAMPERED",
        paymentId,
        signature: validSig,
        secret,
      }),
    ).toBe(false);
    expect(
      verifyRazorpayPaymentSignature({ orderId, paymentId, signature: validSig, secret: "" }),
    ).toBe(false);
  });

  it("verifies valid webhook body signatures and rejects altered payloads", () => {
    const secret = "whsec_test_999";
    const body = JSON.stringify({ event: "payment.captured", payload: { amount: 250000 } });
    const sig = createHmac("sha256", secret).update(body).digest("hex");

    expect(verifyRazorpayWebhookSignature(body, sig, secret)).toBe(true);
    expect(verifyRazorpayWebhookSignature(body + " ", sig, secret)).toBe(false);
    expect(verifyRazorpayWebhookSignature(body, "deadbeef", secret)).toBe(false);
  });
});

describe("Phase 2 Abstract PDF payload validation", () => {
  it("accepts a valid %PDF- file under 5 MB", () => {
    const buf = validatePdfPayload(
      "paper.pdf",
      Buffer.from("%PDF-1.7\n%mock-body\n%%EOF").toString("base64"),
    );
    expect(buf).not.toBeNull();
    expect(buf?.subarray(0, 5).toString("ascii")).toBe("%PDF-");
  });

  it("rejects non-PDF extensions, spoofed headers, and oversized payloads", () => {
    expect(() =>
      validatePdfPayload("script.exe", Buffer.from("%PDF-1.7").toString("base64")),
    ).toThrow(/Only PDF/);
    expect(() =>
      validatePdfPayload("fake.pdf", Buffer.from("MZ<html>not-pdf</html>").toString("base64")),
    ).toThrow(/Invalid PDF/);
    expect(() =>
      validatePdfPayload("huge.pdf", Buffer.alloc(5 * 1024 * 1024 + 10, 0x25).toString("base64")),
    ).toThrow(/5 MB/);
  });
});

describe("Phase 2 CSV formula sanitization", () => {
  it("neutralizes spreadsheet formula prefixes and escapes quotes cleanly", () => {
    expect(sanitizeCsvCell("=CMD|'/C calc'!A0")).toBe("\"'=CMD|'/C calc'!A0\"");
    expect(sanitizeCsvCell("+1+2")).toBe('"\'+1+2"');
    expect(sanitizeCsvCell("-100")).toBe('"\'-100"');
    expect(sanitizeCsvCell("@SUM(A1:A2)")).toBe('"\'@SUM(A1:A2)"');
    const csv = toCsv(
      ["Name", "Formula"],
      [['Alice "Space"', '=HYPERLINK("https://evil.example")']],
    );
    expect(csv).toContain('"Alice ""Space"""');
    expect(csv).toContain('"\'=HYPERLINK(""https://evil.example"")"');
  });
});

describe("Phase 2 Commercial tiers and booth allocations", () => {
  it("enforces proposed pass prices and excludes unpublished AAA tier", () => {
    const byCode = new Map(proposedPassTiers.map((t) => [t.code, t]));
    expect(byCode.get("visitor")?.price_minor).toBe(50000);
    expect(byCode.get("silver")?.price_minor).toBe(80000);
    expect(byCode.get("gold")?.price_minor).toBe(250000);
    expect(byCode.get("platinum")?.price_minor).toBe(500000);
    expect(byCode.get("complimentary")?.price_minor).toBe(0);
    expect(byCode.has("aaa" as never)).toBe(false);

    const gst = gstBreakdownForAmount(295000, 18);
    expect(gst.gst).toBe(45000);
    expect(gst.base).toBe(250000);
    expect(gst.total).toBe(295000);
  });

  it("keeps detailed booth allocation at 42 and unallocated reserve at 8 (target 50)", () => {
    const sum = proposedExhibitionPackages.reduce((acc, pkg) => acc + pkg.allocated_count, 0);
    expect(sum).toBe(42);
    expect(exhibitionDetailedAllocation).toBe(42);
    expect(exhibitionUnallocatedBooths).toBe(8);
    expect(exhibitionTargetBooths).toBe(50);
  });

  it("includes exact proposed sponsorship tiers", () => {
    const byCode = new Map(proposedSponsorshipTiers.map((s) => [s.code, s.price_minor]));
    expect(byCode.get("platinum")).toBe(100000000);
    expect(byCode.get("gold")).toBe(70000000);
    expect(byCode.get("silver")).toBe(50000000);
    expect(byCode.get("associate")).toBe(20000000);
  });

  it("validates redesigned exhibition enquiry payloads without internal allocation fields", () => {
    const ok = exhibitionApplicationSchema.safeParse({
      company_name: "Orbital Dynamics India Pvt Ltd",
      contact_name: "Asha Rao",
      email: "asha@orbitaldynamics.example",
      phone: "+91 9876543210",
      country: "India",
      website: "",
      package_code: "gold",
      requirements: "4 × 3 m payload mock-up display",
      consent: true,
      trap: "",
    });
    expect(ok.success).toBe(true);
    if (ok.success) {
      expect(ok.data.booth_count).toBe(1);
    }
  });

  it("validates delegate registration interest submissions without pricing", () => {
    const res = interestSchema.safeParse({
      name: "Dr. Vikram Sarabhai Lab",
      email: "vikram@research.example",
      organization: "Indian Space Research Group",
      kind: "delegate",
      message: "Pass category of interest: Gold Pass",
      consent: true,
      website: "",
    });
    expect(res.success).toBe(true);
  });

  it("renders 50 booths (Associate 12, Silver 30, Gold 6, Platinum 2) blocking the first 2 per tier", () => {
    expect(boothGridItems).toHaveLength(50);
    const byCat = {
      associate: boothGridItems.filter((b) => b.category === "associate"),
      silver: boothGridItems.filter((b) => b.category === "silver"),
      gold: boothGridItems.filter((b) => b.category === "gold"),
      platinum: boothGridItems.filter((b) => b.category === "platinum"),
    };
    expect(byCat.associate).toHaveLength(12);
    expect(byCat.silver).toHaveLength(30);
    expect(byCat.gold).toHaveLength(6);
    expect(byCat.platinum).toHaveLength(2);

    for (const items of Object.values(byCat)) {
      expect(items[0]?.blocked).toBe(true);
      expect(items[1]?.blocked).toBe(true);
      for (const rest of items.slice(2)) {
        expect(rest.blocked).toBe(false);
      }
    }

    expect(byCat.associate[0]?.unitPriceMinor).toBe(7500000);
    expect(byCat.silver[0]?.unitPriceMinor).toBe(15000000);
    expect(byCat.gold[0]?.unitPriceMinor).toBe(25000000);
    expect(byCat.platinum[0]?.unitPriceMinor).toBe(40000000);
  });
});
