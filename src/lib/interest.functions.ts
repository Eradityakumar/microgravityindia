import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { interestSchema } from "./interest-schema";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const submitInterest = createServerFn({ method: "POST" })
  .inputValidator(interestSchema)
  .handler(async ({ data }) => {
    const { enforceRateLimit } = await import("./rate-limit.server");
    enforceRateLimit(
      "interest",
      10,
      15 * 60 * 1000,
      "Several requests have already been received from your network. Please try again later.",
    );
    const { getAdminDb } = await import("./server-guards.server");
    const supabaseAdmin = await getAdminDb();
    const since = new Date(Date.now() - 3600000).toISOString();
    const { count, error: countError } = await supabaseAdmin
      .from("interest_requests")
      .select("id", { count: "exact", head: true })
      .eq("email", data.email.toLowerCase())
      .gte("created_at", since);
    if (countError) throw new Error("Unable to submit right now. Please try again.");
    if ((count ?? 0) >= 3)
      throw new Error(
        "Several requests have already been received for this email. Please try again later.",
      );
    const { data: row, error } = await supabaseAdmin
      .from("interest_requests")
      .insert({
        name: data.name,
        email: data.email.toLowerCase(),
        organization: data.organization,
        kind: data.kind,
        message: data.message,
        consent: data.consent,
      })
      .select("reference")
      .single();
    if (error || !row) throw new Error("Your request could not be saved. Please try again.");
    return { reference: row.reference };
  });

export const listInterest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { requireAdminClient } = await import("./server-guards.server");
    await requireAdminClient(context);
    const { data, error } = await context.supabase
      .from("interest_requests")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1000);
    if (error) throw new Error("Unable to load requests.");
    return data;
  });

export const updateInterest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({ id: z.uuid(), status: z.enum(["new", "reviewing", "contacted", "closed"]) }),
  )
  .handler(async ({ context, data }) => {
    const { requireAdminClient } = await import("./server-guards.server");
    await requireAdminClient(context);
    const { data: row, error } = await context.supabase
      .from("interest_requests")
      .update({ status: data.status })
      .eq("id", data.id)
      .select("id,status")
      .single();
    if (error || !row) throw new Error("Unable to update request.");
    return row;
  });
