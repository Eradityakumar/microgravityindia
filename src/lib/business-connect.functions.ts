import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { matchScore, needsReview, pickSchedule, profileSchema } from "./business-connect";

const publicFields =
  "user_id,display_name,organization,job_title,country,bio,sectors,interests,availability";

export const bcMe = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    try {
      const { requireEligible } = await import("./business-connect.server");
      const db = await requireEligible(context.claims, context.userId);
      const { data } = await db
        .from("bc_profiles")
        .select("*")
        .eq("user_id", context.userId)
        .maybeSingle();
      return { eligible: true as const, profile: data, reason: "" };
    } catch (e) {
      return {
        eligible: false as const,
        profile: null,
        reason: e instanceof Error ? e.message : "",
      };
    }
  });

export const bcSaveProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(profileSchema)
  .handler(async ({ context, data }) => {
    const { requireEligible } = await import("./business-connect.server");
    const db = await requireEligible(context.claims, context.userId);
    const { data: existing } = await db
      .from("bc_profiles")
      .select("review_status,sectors,interests")
      .eq("user_id", context.userId)
      .maybeSingle();
    const sensitive = needsReview(data.sectors, data.interests);
    const changedSensitive =
      !existing ||
      JSON.stringify([existing.sectors, existing.interests]) !==
        JSON.stringify([data.sectors, data.interests]);
    const review_status = sensitive
      ? changedSensitive || existing?.review_status !== "approved"
        ? "pending"
        : "approved"
      : "approved";
    const { error } = await db.from("bc_profiles").upsert({
      user_id: context.userId,
      ...data,
      review_status,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error("Your profile could not be saved.");
    return { review_status };
  });

export const bcDirectory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { requireEligible } = await import("./business-connect.server");
    const db = await requireEligible(context.claims, context.userId);
    const { data: me } = await db
      .from("bc_profiles")
      .select("*")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (!me) return [];
    const { data } = await db
      .from("bc_profiles")
      .select(publicFields)
      .eq("review_status", "approved")
      .eq("invitation_only", false)
      .neq("user_id", context.userId)
      .limit(1000);
    return (data ?? [])
      .map((p) => ({ ...p, score: matchScore(me, p), availability: undefined }))
      .sort((a, b) => b.score - a.score);
  });

export const bcRequestMeeting = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      recipient: z.uuid(),
      message: z.string().trim().max(600),
      confidential: z.boolean(),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireEligible } = await import("./business-connect.server");
    const db = await requireEligible(context.claims, context.userId);
    const { data: me } = await db
      .from("bc_profiles")
      .select("review_status")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (me?.review_status !== "approved")
      throw new Error("Your profile must be approved before requesting meetings.");
    const { data: them } = await db
      .from("bc_profiles")
      .select("user_id")
      .eq("user_id", data.recipient)
      .eq("review_status", "approved")
      .maybeSingle();
    if (!them) throw new Error("This participant is not available.");
    const { count } = await db
      .from("bc_meetings")
      .select("id", { count: "exact", head: true })
      .eq("requester", context.userId)
      .eq("recipient", data.recipient)
      .in("status", ["pending", "accepted"]);
    if ((count ?? 0) > 0)
      throw new Error("You already have an open request with this participant.");
    const { data: inserted, error } = await db
      .from("bc_meetings")
      .insert({ requester: context.userId, ...data })
      .select("id")
      .single();
    if (error || !inserted) throw new Error("The request could not be sent.");
    const { data: recipientReg } = await db
      .from("gmf_registrations")
      .select("email")
      .eq("user_id", data.recipient)
      .maybeSingle();
    if (recipientReg?.email) {
      const { queueNotification } = await import("./notification.server");
      await queueNotification({
        templateKey: "b2b_request",
        recipientEmail: recipientReg.email,
        referenceId: inserted.id,
        dedupeKey: `b2b_request:${inserted.id}`,
        vars: { reference: inserted.id },
      });
    }
    return { ok: true };
  });

export const bcMeetings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { requireEligible } = await import("./business-connect.server");
    const db = await requireEligible(context.claims, context.userId);
    const { data } = await db
      .from("bc_meetings")
      .select("*")
      .or(`requester.eq.${context.userId},recipient.eq.${context.userId}`)
      .order("created_at", { ascending: false });
    const ids = [...new Set((data ?? []).flatMap((m) => [m.requester, m.recipient]))];
    const { data: people } = ids.length
      ? await db
          .from("bc_profiles")
          .select("user_id,display_name,organization,job_title")
          .in("user_id", ids)
      : { data: [] };
    const byId = new Map((people ?? []).map((p) => [p.user_id, p]));
    return (data ?? []).map((m) => {
      const incoming = m.recipient === context.userId;
      const other = byId.get(incoming ? m.requester : m.recipient);
      return {
        id: m.id,
        incoming,
        status: m.status,
        slot: m.slot,
        table_no: m.table_no,
        message: m.message,
        confidential: m.confidential,
        with: other
          ? {
              name: other.display_name,
              organization: other.organization,
              job_title: other.job_title,
            }
          : null,
      };
    });
  });

export const bcRespond = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.uuid(),
      action: z.enum(["accept", "decline", "cancel", "reschedule"]),
      slot: z.string().optional(),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireEligible } = await import("./business-connect.server");
    const db = await requireEligible(context.claims, context.userId);
    const { data: m } = await db.from("bc_meetings").select("*").eq("id", data.id).maybeSingle();
    if (!m || (m.requester !== context.userId && m.recipient !== context.userId))
      throw new Error("Meeting not found.");
    const now = new Date().toISOString();
    if (data.action === "decline") {
      if (m.recipient !== context.userId || m.status !== "pending")
        throw new Error("This request cannot be declined.");
      await db.from("bc_meetings").update({ status: "declined", updated_at: now }).eq("id", m.id);
      return { ok: true };
    }
    if (data.action === "cancel") {
      if (!["pending", "accepted"].includes(m.status))
        throw new Error("This meeting cannot be cancelled.");
      await db
        .from("bc_meetings")
        .update({ status: "cancelled", slot: null, table_no: null, updated_at: now })
        .eq("id", m.id);
      return { ok: true };
    }
    if (data.action === "accept" && (m.recipient !== context.userId || m.status !== "pending"))
      throw new Error("This request cannot be accepted.");
    if (data.action === "reschedule" && m.status !== "accepted")
      throw new Error("Only accepted meetings can be rescheduled.");
    const { data: ps } = await db
      .from("bc_profiles")
      .select("user_id,availability")
      .in("user_id", [m.requester, m.recipient]);
    const a = ps?.find((p) => p.user_id === m.requester)?.availability ?? [];
    const b = ps?.find((p) => p.user_id === m.recipient)?.availability ?? [];
    const { data: accepted } = await db
      .from("bc_meetings")
      .select("id,requester,recipient,slot,table_no")
      .eq("status", "accepted")
      .neq("id", m.id);
    const busy = (accepted ?? [])
      .filter((x) => [x.requester, x.recipient].some((u) => u === m.requester || u === m.recipient))
      .flatMap((x) => (x.slot ? [x.slot] : []));
    const tablesTaken: Record<string, number[]> = {};
    for (const x of accepted ?? [])
      if (x.slot && x.table_no !== null) (tablesTaken[x.slot] ??= []).push(x.table_no);
    const pick = pickSchedule({
      availA: a,
      availB: b,
      busy,
      tablesTaken,
      preferred: data.action === "reschedule" ? data.slot : undefined,
    });
    if (!pick)
      throw new Error(
        "No shared free time slot and table is available. Update availability and try again.",
      );
    const { error } = await db
      .from("bc_meetings")
      .update({ status: "accepted", slot: pick.slot, table_no: pick.table, updated_at: now })
      .eq("id", m.id);
    if (error) throw new Error("That slot was just taken. Please try again.");
    const { data: participantRegs } = await db
      .from("gmf_registrations")
      .select("email")
      .in("user_id", [m.requester, m.recipient]);
    const { queueNotification } = await import("./notification.server");
    for (const p of participantRegs ?? []) {
      await queueNotification({
        templateKey: "b2b_confirmed",
        recipientEmail: p.email,
        referenceId: m.id,
        dedupeKey: `b2b_confirmed:${m.id}:${pick.slot}:${p.email}`,
        vars: { slot: pick.slot, table: String(pick.table) },
      });
    }
    return { ok: true, ...pick };
  });

export const bcAdminOverview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { requireAdminClient } = await import("./server-guards.server");
    const db = await requireAdminClient(context);
    const [{ data: eligible }, { data: pending }] = await Promise.all([
      db.from("bc_eligible").select("*").order("created_at", { ascending: false }),
      db
        .from("bc_profiles")
        .select("user_id,display_name,organization,job_title,country,bio,sectors,interests")
        .eq("review_status", "pending"),
    ]);
    return { eligible: eligible ?? [], pending: pending ?? [] };
  });

export const bcAdminEligible = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      email: z.email().trim().max(254),
      ticket_ref: z.string().trim().max(80),
      remove: z.boolean(),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireAdminClient } = await import("./server-guards.server");
    const db = await requireAdminClient(context);
    const email = data.email.toLowerCase();
    const { error } = data.remove
      ? await db.from("bc_eligible").delete().eq("email", email)
      : await db.from("bc_eligible").upsert({ email, ticket_ref: data.ticket_ref });
    if (error) throw new Error("Unable to update eligibility.");
    return { ok: true };
  });

export const bcAdminReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ user_id: z.uuid(), status: z.enum(["approved", "rejected"]) }))
  .handler(async ({ context, data }) => {
    const { requireAdminClient } = await import("./server-guards.server");
    const db = await requireAdminClient(context);
    const { error } = await db
      .from("bc_profiles")
      .update({ review_status: data.status })
      .eq("user_id", data.user_id);
    if (error) throw new Error("Unable to update review.");
    return { ok: true };
  });

export const bcMessageThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ meeting_id: z.uuid() }))
  .handler(async ({ context, data }) => {
    const { requireEligible } = await import("./business-connect.server");
    const db = await requireEligible(context.claims, context.userId);
    const { data: m } = await db
      .from("bc_meetings")
      .select("requester,recipient")
      .eq("id", data.meeting_id)
      .maybeSingle();
    if (!m || (m.requester !== context.userId && m.recipient !== context.userId))
      throw new Error("Meeting not found.");
    const { data: messages, error } = await db
      .from("gmf_bc_messages")
      .select("id,sender,body,created_at")
      .eq("meeting_id", data.meeting_id)
      .order("created_at")
      .limit(500);
    if (error) throw new Error("Messages could not be loaded.");
    return (messages ?? []).map((x) => ({ ...x, mine: x.sender === context.userId }));
  });
export const bcSendMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ meeting_id: z.uuid(), body: z.string().trim().min(1).max(2000) }))
  .handler(async ({ context, data }) => {
    const { requireEligible } = await import("./business-connect.server");
    const db = await requireEligible(context.claims, context.userId);
    const { data: m } = await db
      .from("bc_meetings")
      .select("requester,recipient,status")
      .eq("id", data.meeting_id)
      .maybeSingle();
    if (
      !m ||
      (m.requester !== context.userId && m.recipient !== context.userId) ||
      !["pending", "accepted"].includes(m.status)
    )
      throw new Error("This conversation is not available.");
    const { error } = await db
      .from("gmf_bc_messages")
      .insert({ meeting_id: data.meeting_id, sender: context.userId, body: data.body });
    if (error) throw new Error("Message could not be sent.");
    return { ok: true };
  });
