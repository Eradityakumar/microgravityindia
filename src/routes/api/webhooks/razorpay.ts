import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/webhooks/razorpay")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const webhookSecret = process.env["RAZORPAY_WEBHOOK_SECRET"];
        if (!webhookSecret) {
          return new Response("Webhook secret not configured", { status: 503 });
        }

        const signature = request.headers.get("x-razorpay-signature") ?? "";
        const rawBody = await request.text();
        const { verifyRazorpayWebhookSignature } = await import("@/lib/razorpay.server");
        if (!verifyRazorpayWebhookSignature(rawBody, signature, webhookSecret)) {
          return new Response("Invalid webhook signature", { status: 401 });
        }

        let payload: {
          event?: string;
          payload?: {
            payment?: {
              entity?: {
                id?: string;
                order_id?: string;
                amount?: number;
                currency?: string;
                status?: string;
              };
            };
          };
        };
        try {
          payload = JSON.parse(rawBody) as typeof payload;
        } catch {
          return new Response("Invalid JSON payload", { status: 400 });
        }

        const payment = payload.payload?.payment?.entity;
        if (payload.event !== "payment.captured" || !payment?.order_id || !payment.id) {
          return new Response(JSON.stringify({ received: true }), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }

        const { getAdminDb } = await import("@/lib/server-guards.server");
        const db = await getAdminDb();
        const { data: activation } = await db
          .from("gmf_activation")
          .select("payments_enabled")
          .eq("id", true)
          .maybeSingle();
        if (!activation?.payments_enabled) {
          return new Response("Payments disabled", { status: 409 });
        }

        const { data: order } = await db
          .from("gmf_payment_orders")
          .select("id,registration_id,amount_minor,currency,status")
          .eq("provider_order_id", payment.order_id)
          .maybeSingle();

        if (
          !order ||
          order.amount_minor !== payment.amount ||
          order.currency !== payment.currency
        ) {
          return new Response("Order mismatch", { status: 400 });
        }

        if (order.status !== "paid") {
          await db
            .from("gmf_payment_orders")
            .update({ status: "paid", provider_payment_id: payment.id })
            .eq("id", order.id);
          await db
            .from("gmf_registrations")
            .update({ payment_status: "verified", updated_at: new Date().toISOString() })
            .eq("id", order.registration_id);
        }

        return new Response(JSON.stringify({ ok: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      },
    },
  },
});
