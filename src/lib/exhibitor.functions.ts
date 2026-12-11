import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { adminVipBases, accessZones, boothTypes } from "./exhibitor";

const EXHIBITOR_DB_MESSAGES = [
  "Exhibitor portal is not active",
  "Only authorized test users",
  "No confirmed exhibitor",
  "All complimentary passes",
  "duplicate participant",
  "VIP access must be assigned",
  "No active VIP",
  "Exhibitor booths must remain",
  "Booth count cannot fall",
  "Exhibitor VIP access is designated",
  "Registration not found",
] as const;

export const myExhibitor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { getAdminDb, getVerifiedEmail } = await import("./server-guards.server");
    const db = await getAdminDb();
    const email = getVerifiedEmail(context.claims);
    const [{ data: flags }, { data: tester }] = await Promise.all([
      db.from("gmf_activation").select("exhibitor_portal_enabled").single(),
      db.from("gmf_test_users").select("user_id").eq("user_id", context.userId).maybeSingle(),
    ]);
    if (!flags?.exhibitor_portal_enabled || !tester) return { allowed: false as const };
    const { data: ex } = await db
      .from("gmf_exhibitors")
      .select("id,company,booth_type,booth_count,status")
      .eq("owner_email", email)
      .neq("status", "cancelled")
      .maybeSingle();
    if (!ex) return { allowed: true as const, exhibitor: null };
    const { data: passes } = await db
      .from("gmf_exhibitor_passes")
      .select(
        "registration_id, gmf_registrations(name,email,organization,role,status,ticket_ref,user_id)",
      )
      .eq("exhibitor_id", ex.id)
      .order("created_at");
    const { data: vip } = await db
      .from("gmf_vip_grants")
      .select("registration_id")
      .eq("exhibitor_id", ex.id)
      .is("revoked_at", null)
      .maybeSingle();
    return {
      allowed: true as const,
      exhibitor: ex,
      vipRegistrationId: vip?.registration_id ?? null,
      passes: (passes ?? []).map((p) => {
        const r = p.gmf_registrations;
        return {
          registrationId: p.registration_id,
          name: r?.name ?? "",
          email: r?.email ?? "",
          organization: r?.organization ?? "",
          role: r?.role ?? "",
          status: r?.status ?? "pending",
          credentialIssued: Boolean(r?.ticket_ref),
          accountActivated: Boolean(r?.user_id),
        };
      }),
    };
  });

const passSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().trim().max(254),
  organization: z.string().trim().min(2).max(160),
  role: z.string().trim().min(2).max(120),
});

export const assignExhibitorPass = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(passSchema)
  .handler(async ({ context, data }) => {
    const { getAdminDb, getVerifiedEmail, safeDbError } = await import("./server-guards.server");
    const db = await getAdminDb();
    const { error } = await db.rpc("gmf_assign_exhibitor_pass", {
      p_owner: context.userId,
      p_owner_email: getVerifiedEmail(context.claims),
      p_name: data.name,
      p_email: data.email.toLowerCase(),
      p_organization: data.organization,
      p_role: data.role,
    });
    if (error)
      throw new Error(safeDbError(error, EXHIBITOR_DB_MESSAGES, "The pass could not be assigned."));
    return { ok: true };
  });

export const designateExhibitorVip = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ registrationId: z.uuid() }))
  .handler(async ({ context, data }) => {
    const { getAdminDb, getVerifiedEmail, safeDbError } = await import("./server-guards.server");
    const db = await getAdminDb();
    const { error } = await db.rpc("gmf_designate_exhibitor_vip", {
      p_owner: context.userId,
      p_owner_email: getVerifiedEmail(context.claims),
      p_registration: data.registrationId,
    });
    if (error)
      throw new Error(
        safeDbError(error, EXHIBITOR_DB_MESSAGES, "VIP designation could not be saved."),
      );
    return { ok: true };
  });

export const exhibitorAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { requireAdminClient } = await import("./server-guards.server");
    const db = await requireAdminClient(context);
    const [ex, passes, grants, audit, checks] = await Promise.all([
      db.from("gmf_exhibitors").select("*").order("created_at"),
      db.from("gmf_exhibitor_passes").select("exhibitor_id"),
      db
        .from("gmf_vip_grants")
        .select(
          "id,registration_id,basis,exhibitor_id,granted_at,gmf_registrations(name,organization,status)",
        )
        .is("revoked_at", null)
        .order("granted_at", { ascending: false }),
      db.from("gmf_vip_audit").select("*").order("created_at", { ascending: false }).limit(50),
      db
        .from("gmf_credential_checks")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(30),
    ]);
    if ([ex, passes, grants, audit, checks].some((r) => r.error))
      throw new Error("Exhibitor administration could not be loaded.");
    const counts = new Map<string, number>();
    for (const p of passes.data ?? [])
      counts.set(p.exhibitor_id, (counts.get(p.exhibitor_id) ?? 0) + 1);
    return {
      exhibitors: (ex.data ?? []).map((e) => ({ ...e, assigned: counts.get(e.id) ?? 0 })),
      grants: grants.data ?? [],
      audit: audit.data ?? [],
      checks: checks.data ?? [],
    };
  });

export const saveExhibitor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.uuid().optional(),
      company: z.string().trim().min(2).max(160),
      owner_email: z.email().trim().max(254),
      booth_type: z.enum(Object.keys(boothTypes) as [keyof typeof boothTypes]),
      booth_count: z.number().int().min(1).max(33),
      status: z.enum(["pending", "confirmed", "cancelled"]),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireAdminClient, safeDbError } = await import("./server-guards.server");
    const db = await requireAdminClient(context);
    const { id, ...rest } = data;
    const row = { ...rest, owner_email: rest.owner_email.toLowerCase() };
    const { error } = id
      ? await db.from("gmf_exhibitors").update(row).eq("id", id)
      : await db.from("gmf_exhibitors").insert({ ...row, created_by: context.userId });
    if (error)
      throw new Error(
        safeDbError(error, EXHIBITOR_DB_MESSAGES, "The exhibitor could not be saved."),
      );
    return { ok: true };
  });

export const adminVip = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      registrationId: z.uuid(),
      action: z.enum(["grant", "revoke"]),
      basis: z.enum([...adminVipBases, "exhibitor"]),
      note: z.string().trim().max(500),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireAdminClient, safeDbError } = await import("./server-guards.server");
    const db = await requireAdminClient(context);
    const { error } = await db.rpc("gmf_admin_vip", {
      p_admin: context.userId,
      p_registration: data.registrationId,
      p_basis: data.basis,
      p_action: data.action,
      p_note: data.note,
    });
    if (error)
      throw new Error(
        safeDbError(error, EXHIBITOR_DB_MESSAGES, "The VIP entitlement could not be saved."),
      );
    return { ok: true };
  });

export const verifyCredential = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      ticket: z.string().trim().min(4).max(40),
      zone: z.enum(Object.keys(accessZones) as [keyof typeof accessZones]),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireAdminClient } = await import("./server-guards.server");
    const db = await requireAdminClient(context);
    const { data: result, error } = await db.rpc("gmf_verify_credential", {
      p_admin: context.userId,
      p_ticket: data.ticket.toUpperCase(),
      p_zone: data.zone,
    });
    if (error || !result) throw new Error("The credential could not be verified.");
    return result as {
      allowed: boolean;
      reason: string;
      name: string | null;
      organization: string | null;
    };
  });
