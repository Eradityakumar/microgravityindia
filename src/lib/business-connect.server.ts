export async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}
export async function requireEligible(claims: { email?: unknown }, userId: string) {
  const email = typeof claims.email === "string" ? claims.email.toLowerCase() : "";
  if (!email) throw new Error("Your account has no verified email.");
  const db = await admin();
  const { data: flags, error: fe } = await db
    .from("gmf_activation")
    .select("business_connect_enabled")
    .single();
  if (fe || !flags) throw new Error("Business Connect access cannot be checked.");
  const { data: testUser } = await db
    .from("gmf_test_users")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (!testUser) throw new Error("Business Connect remains restricted to authorized test users.");
  const { data: registration, error: re } = await db
    .from("gmf_registrations")
    .select("status,entitlements")
    .eq("email", email)
    .maybeSingle();
  if (re) throw new Error("Registration access cannot be checked.");
  if (registration) {
    if (
      flags.business_connect_enabled &&
      registration.status === "confirmed" &&
      registration.entitlements.includes("business_connect")
    )
      return db;
    throw new Error("Your confirmed registration must include activated Business Connect access.");
  }
  const { data } = await db.from("bc_eligible").select("email").eq("email", email).maybeSingle();
  if (!data)
    throw new Error(
      "Business Connect is open only to participants with an eligible confirmed ticket.",
    );
  return db;
}
