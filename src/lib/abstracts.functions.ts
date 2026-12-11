import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { abstractCategories } from "./gmf-content";

export const abstractSchema = z.object({
  title: z.string().trim().min(5).max(300),
  author_name: z.string().trim().min(2).max(120),
  co_authors: z.string().trim().max(500),
  email: z.email().trim().max(254),
  institution: z.string().trim().min(2).max(180),
  country: z.string().trim().min(2).max(80),
  category: z.enum(abstractCategories),
  abstract_text: z.string().trim().min(50).max(6000),
  keywords: z.array(z.string().trim().min(2).max(60)).min(1).max(8),
  pdf_filename: z.string().trim().max(180).default(""),
  pdf_base64: z.string().max(7_200_000).default(""),
});

export function validatePdfPayload(filename: string, base64: string): Buffer | null {
  if (!filename && !base64) return null;
  if (!filename.toLowerCase().endsWith(".pdf")) {
    throw new Error("Only PDF attachments (.pdf) are accepted.");
  }
  const clean = base64.replace(/^data:application\/pdf;base64,/, "");
  const bytes = Buffer.from(clean, "base64");
  if (bytes.length === 0 || bytes.length > 5 * 1024 * 1024) {
    throw new Error("PDF attachment must be between 1 byte and 5 MB.");
  }
  if (bytes.subarray(0, 5).toString("ascii") !== "%PDF-") {
    throw new Error("Invalid PDF file signature.");
  }
  return bytes;
}

export const submitAbstract = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(abstractSchema)
  .handler(async ({ context, data }) => {
    const { getAdminDb, getVerifiedEmail } = await import("./server-guards.server");
    const email = getVerifiedEmail(context.claims);
    const db = await getAdminDb();

    const { data: settings } = await db
      .from("gmf_event_settings")
      .select("abstract_portal_enabled")
      .eq("id", true)
      .maybeSingle();
    if (!settings?.abstract_portal_enabled) {
      throw new Error(
        "Call for Abstracts submission portal is awaiting scientific committee approval.",
      );
    }

    const pdfBytes = validatePdfPayload(data.pdf_filename, data.pdf_base64);
    let pdfStoragePath = "";

    if (pdfBytes) {
      const bucket = process.env["ABSTRACTS_STORAGE_BUCKET"] ?? "abstract-pdfs";
      const safeName = data.pdf_filename.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80);
      const path = `${context.userId}/${Date.now()}-${safeName}`;
      const { error: uploadError } = await db.storage.from(bucket).upload(path, pdfBytes, {
        contentType: "application/pdf",
        upsert: false,
      });
      if (uploadError) {
        throw new Error(
          "Abstract PDF could not be stored securely. Please contact administration.",
        );
      }
      pdfStoragePath = path;
    }

    const { data: row, error } = await db
      .from("gmf_abstracts")
      .insert({
        user_id: context.userId,
        title: data.title,
        author_name: data.author_name,
        co_authors: data.co_authors,
        email,
        institution: data.institution,
        country: data.country,
        category: data.category,
        abstract_text: data.abstract_text,
        keywords: data.keywords,
        pdf_filename: data.pdf_filename,
        pdf_storage_path: pdfStoragePath,
        status: "submitted",
      })
      .select("submission_ref")
      .single();

    if (error || !row) throw new Error("Your abstract submission could not be saved.");

    const { queueNotification } = await import("./notification.server");
    await queueNotification({
      templateKey: "abstract_ack",
      recipientEmail: email,
      referenceId: row.submission_ref,
      dedupeKey: `abstract_ack:${row.submission_ref}`,
      vars: { name: data.author_name, reference: row.submission_ref },
    });

    return { reference: row.submission_ref };
  });

export const myAbstracts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { getAdminDb, getVerifiedEmail } = await import("./server-guards.server");
    const email = getVerifiedEmail(context.claims);
    const db = await getAdminDb();

    const [{ data: mine }, { data: assignedReviews }, { data: isStaff }] = await Promise.all([
      db
        .from("gmf_abstracts")
        .select("id,submission_ref,title,category,status,pdf_filename,created_at,updated_at")
        .or(`user_id.eq.${context.userId},email.eq.${email}`)
        .order("created_at", { ascending: false }),
      db
        .from("gmf_abstract_reviews")
        .select("id,abstract_id,recommendation,comments,reviewed_at")
        .eq("reviewer_id", context.userId),
      context.supabase.rpc("has_staff_role", {
        _user_id: context.userId,
        _roles: ["super_admin", "event_admin", "scientific_reviewer"],
      }),
    ]);

    const reviewAbstractIds = (assignedReviews ?? []).map((r) => r.abstract_id);
    const { data: reviewAbstracts } =
      isStaff && reviewAbstractIds.length > 0
        ? await db
            .from("gmf_abstracts")
            .select(
              "id,submission_ref,title,author_name,co_authors,institution,country,category,abstract_text,keywords,pdf_filename,status,created_at",
            )
            .in("id", reviewAbstractIds)
        : { data: [] };

    return {
      mine: mine ?? [],
      isReviewer: Boolean(isStaff),
      assignedReviews: (assignedReviews ?? []).map((rev) => ({
        ...rev,
        abstract: (reviewAbstracts ?? []).find((a) => a.id === rev.abstract_id) ?? null,
      })),
    };
  });

export const submitAbstractReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      review_id: z.uuid(),
      recommendation: z.enum(["accept", "minor_revision", "major_revision", "reject"]),
      comments: z.string().trim().min(5).max(3000),
    }),
  )
  .handler(async ({ context, data }) => {
    const { data: allowed } = await context.supabase.rpc("has_staff_role", {
      _user_id: context.userId,
      _roles: ["super_admin", "event_admin", "scientific_reviewer"],
    });
    if (!allowed) throw new Error("Scientific reviewer permission required.");

    const { getAdminDb } = await import("./server-guards.server");
    const db = await getAdminDb();

    const { data: review } = await db
      .from("gmf_abstract_reviews")
      .select("id,abstract_id,reviewer_id")
      .eq("id", data.review_id)
      .maybeSingle();
    if (!review || review.reviewer_id !== context.userId) {
      throw new Error("Assigned review record not found.");
    }

    const { error } = await db
      .from("gmf_abstract_reviews")
      .update({
        recommendation: data.recommendation,
        comments: data.comments,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", data.review_id);
    if (error) throw new Error("Review could not be saved.");
    return { ok: true };
  });
