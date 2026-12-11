import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { exhibitionApplicationSchema, proposedExhibitionPackages } from "./exhibitor";

export const submitExhibitionApplication = createServerFn({ method: "POST" })
  .inputValidator(exhibitionApplicationSchema)
  .handler(async ({ data }) => {
    const { enforceRateLimit } = await import("./rate-limit.server");
    enforceRateLimit(
      "exhibition",
      10,
      15 * 60 * 1000,
      "Several exhibition applications have already been received from your network. Please try again later.",
    );

    const { getAdminDb } = await import("./server-guards.server");
    const db = await getAdminDb();
    const { trap: _trap, ...values } = data;
    const email = values.email.toLowerCase();
    const since = new Date(Date.now() - 3600000).toISOString();

    const { count, error: countError } = await db
      .from("gmf_exhibition_applications")
      .select("id", { count: "exact", head: true })
      .eq("email", email)
      .gte("created_at", since);
    if (countError) throw new Error("Unable to submit application right now.");
    if ((count ?? 0) >= 3) {
      throw new Error(
        "Several exhibition applications have already been received for this email. Please try again later.",
      );
    }

    const { count: duplicateCount, error: dupError } = await db
      .from("gmf_exhibition_applications")
      .select("id", { count: "exact", head: true })
      .eq("email", email)
      .eq("package_code", values.package_code)
      .in("status", ["submitted", "under_review", "approved"]);
    if (dupError) throw new Error("Unable to submit application right now.");
    if ((duplicateCount ?? 0) > 0) {
      throw new Error(
        "An active exhibition enquiry for this email and booth category is already on file.",
      );
    }

    const { data: pkg } = await db
      .from("gmf_exhibition_packages")
      .select("price_minor,active")
      .eq("code", values.package_code)
      .maybeSingle();
    if (pkg && !pkg.active) {
      throw new Error("The selected exhibition booth package is currently unavailable.");
    }
    const fallbackPkg = proposedExhibitionPackages.find((p) => p.code === values.package_code);
    const unitPrice = pkg?.price_minor ?? fallbackPkg?.price_minor ?? 0;

    const { data: row, error } = await db
      .from("gmf_exhibition_applications")
      .insert({
        company_name: values.company_name,
        contact_name: values.contact_name,
        email,
        phone: values.phone,
        country: values.country,
        website: values.website,
        package_code: values.package_code,
        booth_count: values.booth_count,
        company_profile: values.company_profile,
        requirements: values.requirements,
        amount_minor: unitPrice * values.booth_count,
        consent: values.consent,
      })
      .select("reference")
      .single();
    if (error || !row) throw new Error("The exhibition application could not be saved.");

    const { queueNotification } = await import("./notification.server");
    await queueNotification({
      templateKey: "exhibition_ack",
      recipientEmail: email,
      referenceId: row.reference,
      dedupeKey: `exhibition_ack:${row.reference}`,
      vars: { name: values.contact_name, reference: row.reference },
    });

    return { reference: row.reference };
  });

export const lookupExhibitionStatus = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({ reference: z.string().trim().min(6).max(40), email: z.email().trim().max(254) }),
  )
  .handler(async ({ data }) => {
    const { enforceRateLimit } = await import("./rate-limit.server");
    enforceRateLimit("exhibition-lookup", 20, 15 * 60 * 1000);
    const { getAdminDb } = await import("./server-guards.server");
    const db = await getAdminDb();
    const { data: app } = await db
      .from("gmf_exhibition_applications")
      .select("reference,company_name,package_code,booth_count,status,payment_status,created_at")
      .eq("reference", data.reference.toUpperCase())
      .eq("email", data.email.toLowerCase())
      .maybeSingle();
    if (!app) throw new Error("No exhibition application matched that reference and email.");
    return app;
  });
