import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const myTicketDocuments = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ registration_id: z.uuid() }))
  .handler(async ({ context, data }) => {
    const { getAdminDb, getVerifiedEmail } = await import("./server-guards.server");
    const email = getVerifiedEmail(context.claims);
    const db = await getAdminDb();
    const { data: testUser } = await db
      .from("gmf_test_users")
      .select("user_id")
      .eq("user_id", context.userId)
      .maybeSingle();
    const { data: flags } = await db.from("gmf_activation").select("*").single();
    if (!testUser || !flags?.ticketing_enabled || !flags.delegate_accounts_enabled)
      throw new Error("Ticket issuance and delegate accounts are disabled.");
    const { data: r, error } = await db
      .from("gmf_registrations")
      .select("id,email,name,organization,status,ticket_ref,entitlements")
      .eq("id", data.registration_id)
      .eq("email", email)
      .maybeSingle();
    if (error || r?.status !== "confirmed" || !r.ticket_ref)
      throw new Error("Confirmed registration required.");
    const { ticketQr, invoiceDocument, confirmationEmail } = await import("./ticket-documents");
    const qr = await ticketQr(r.ticket_ref);
    const { data: order } = await db
      .from("gmf_payment_orders")
      .select("*")
      .eq("registration_id", r.id)
      .eq("status", "paid")
      .maybeSingle();
    let invoice = null;
    if (order?.provider_payment_id) {
      invoice = invoiceDocument({
        reference: `TEST-${r.ticket_ref}`,
        name: r.name,
        organization: r.organization,
        gst: order.gst_rate === 18 ? 18 : 0,
        merchant: flags.merchant_name,
        gstin: flags.merchant_gstin,
        address: flags.merchant_address,
        payment: order.provider_payment_id,
      });
      const { error: ie } = await db.from("gmf_invoices").upsert(
        {
          registration_id: r.id,
          payment_order_id: order.id,
          invoice_ref: invoice.invoiceReference,
          document: invoice,
        },
        { onConflict: "registration_id" },
      );
      if (ie) throw new Error("Invoice could not be saved.");
    }
    return {
      ticket: r.ticket_ref,
      qr,
      entitlements: r.entitlements,
      invoice,
      emailPreview: confirmationEmail({ name: r.name, ticket: r.ticket_ref }),
      testMode: true,
    };
  });
