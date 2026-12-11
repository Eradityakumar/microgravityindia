import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/integrations/supabase/types";
import type { StaffRole } from "./gmf-content";

export async function getAdminDb() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export function getVerifiedEmail(claims: { email?: unknown }): string {
  const email = typeof claims.email === "string" ? claims.email.trim().toLowerCase() : "";
  if (!email) {
    throw new Error("A verified email is required.");
  }
  return email;
}

export async function requireAdminClient(context: {
  supabase: SupabaseClient<Database>;
  userId: string;
}) {
  const { data, error } = await context.supabase.rpc("has_role", {
    _user_id: context.userId,
    _role: "admin",
  });
  if (error || !data) {
    throw new Error("Administrator access required.");
  }
  return getAdminDb();
}

export async function requireStaffClient(
  context: {
    supabase: SupabaseClient<Database>;
    userId: string;
  },
  allowedRoles: readonly StaffRole[],
) {
  const { data, error } = await context.supabase.rpc("has_staff_role", {
    _user_id: context.userId,
    _roles: [...allowedRoles],
  });
  if (error || !data) {
    throw new Error("Authorized staff role required.");
  }
  return getAdminDb();
}

export async function logAudit(opts: {
  actorId: string;
  actorRole?: string;
  action: string;
  entityType: string;
  entityId?: string;
  details?: Record<string, Json>;
}) {
  try {
    const db = await getAdminDb();
    await db.from("gmf_audit_logs").insert({
      actor_id: opts.actorId,
      actor_role: opts.actorRole ?? "admin",
      action: opts.action,
      entity_type: opts.entityType,
      entity_id: opts.entityId ?? "",
      details: opts.details ?? {},
    });
  } catch {
    // Audit logging should not mask primary operation failures if secondary write fails.
  }
}

/**
 * Neutralizes spreadsheet formula injection (=, +, -, @, tab, CR) before CSV cell quoting.
 */
export function sanitizeCsvCell(value: unknown): string {
  const raw = value == null ? "" : String(value);
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function toCsv(headers: readonly string[], rows: readonly unknown[][]): string {
  return [
    headers.map((h) => sanitizeCsvCell(h)).join(","),
    ...rows.map((r) => r.map((cell) => sanitizeCsvCell(cell)).join(",")),
  ].join("\r\n");
}

export function safeDbError(
  error: { message: string } | null,
  knownMessages: readonly string[],
  fallback: string,
): string {
  if (error && knownMessages.some((k) => error.message.includes(k))) {
    return error.message;
  }
  return fallback;
}
