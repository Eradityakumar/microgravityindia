import QRCode from "qrcode";
import { gstBreakdown } from "./registration";
export async function ticketQr(reference: string) {
  if (!/^GMF-IN-[A-F0-9]{16}$/.test(reference)) throw new Error("Invalid ticket reference.");
  const svg = await QRCode.toString(reference, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 4,
    width: 240,
  });
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
export function invoiceDocument(input: {
  reference: string;
  name: string;
  organization: string;
  gst: 0 | 18;
  merchant: string;
  gstin: string;
  address: string;
  payment: string;
}) {
  if (!input.merchant.trim() || !input.address.trim() || (input.gst === 18 && !input.gstin.trim()))
    throw new Error("Approved merchant and GST details are required for an invoice.");
  const amount = gstBreakdown(input.gst);
  return {
    label: "TEST MODE ONLY · NOT A LIVE TAX INVOICE",
    invoiceReference: input.reference,
    merchant: { name: input.merchant, gstin: input.gstin, address: input.address },
    delegate: { name: input.name, organization: input.organization },
    description: "GMF India 2027 · Full two-day registration · 15-16 February 2027",
    currency: "INR",
    baseMinor: amount.base,
    gstMinor: amount.gst,
    totalMinor: amount.total,
    gstRate: input.gst,
    paymentReference: input.payment,
  };
}
export function confirmationEmail(input: { name: string; ticket: string }) {
  return {
    subject: "GMF India 2027 registration confirmation",
    text: `Dear ${input.name},\nYour registration reference is ${input.ticket}.\n15-16 February 2027, Cambridge Institute of Technology, Bengaluru.\nAccess follows your approved credentials. Workshops require availability and advance booking. Food and beverages are purchased separately; VIP access requires authorization.\n`,
    status: "held" as const,
  };
}
