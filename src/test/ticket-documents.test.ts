import { describe, it, expect } from "vitest";
import { ticketQr, invoiceDocument, confirmationEmail } from "@/lib/ticket-documents";
describe("Inactive ticket and receipt preparation", () => {
  it("creates different QR data for unique opaque ticket references", async () => {
    const a = await ticketQr("GMF-IN-0123456789ABCDEF");
    const b = await ticketQr("GMF-IN-FEDCBA9876543210");
    expect(a).toContain("data:image/svg+xml");
    expect(a).not.toBe(b);
  });
  it("rejects invalid ticket references", async () =>
    await expect(ticketQr("anonymous")).rejects.toThrow());
  it("creates GST-inclusive test invoices for INR 1,000 only", () => {
    const d = invoiceDocument({
      reference: "TEST-001",
      name: "Test Delegate",
      organization: "QA Institution",
      gst: 18,
      merchant: "QA Merchant",
      gstin: "TEST-GST",
      address: "QA Address",
      payment: "test-payment",
    });
    expect(d.baseMinor).toBe(84746);
    expect(d.gstMinor).toBe(15254);
    expect(d.totalMinor).toBe(100000);
    expect(d.currency).toBe("INR");
  });
  it("requires approved merchant details before invoice generation", () =>
    expect(() =>
      invoiceDocument({
        reference: "TEST-001",
        name: "Test Delegate",
        organization: "QA Institution",
        gst: 18,
        merchant: "",
        gstin: "",
        address: "",
        payment: "test-payment",
      }),
    ).toThrow());
  it("holds confirmation email preparation without sending", () =>
    expect(
      confirmationEmail({ name: "QA Delegate", ticket: "GMF-IN-0123456789ABCDEF" }).status,
    ).toBe("held"));
});
