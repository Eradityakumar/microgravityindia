import { createHmac, timingSafeEqual } from "node:crypto";

export function verifyHmacSha256(payload: string, signature: string, secret: string): boolean {
  if (!payload || !signature || !secret) return false;
  const expected = createHmac("sha256", secret).update(payload, "utf8").digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(signature.trim().toLowerCase(), "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function verifyRazorpayPaymentSignature(opts: {
  orderId: string;
  paymentId: string;
  signature: string;
  secret: string;
}): boolean {
  return verifyHmacSha256(`${opts.orderId}|${opts.paymentId}`, opts.signature, opts.secret);
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signatureHeader: string,
  webhookSecret: string,
): boolean {
  return verifyHmacSha256(rawBody, signatureHeader, webhookSecret);
}

export async function createRazorpayOrder(opts: {
  amountMinor: number;
  currency?: string;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<{ id: string; amount: number; currency: string; keyId: string }> {
  const keyId = process.env["RAZORPAY_KEY_ID"];
  const keySecret = process.env["RAZORPAY_KEY_SECRET"];
  if (!keyId || !keySecret) {
    throw new Error(
      "Razorpay gateway credentials (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are not configured.",
    );
  }

  const auth = Buffer.from(`${keyId}:${keySecret}`, "utf8").toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: opts.amountMinor,
      currency: opts.currency ?? "INR",
      receipt: opts.receipt,
      notes: opts.notes ?? {},
    }),
  });

  if (!res.ok) {
    throw new Error("Payment order could not be created with the payment provider.");
  }

  const body = (await res.json()) as { id?: string; amount?: number; currency?: string };
  if (!body.id || typeof body.amount !== "number") {
    throw new Error("Invalid payment order response from payment provider.");
  }

  return {
    id: body.id,
    amount: body.amount,
    currency: body.currency ?? "INR",
    keyId,
  };
}
