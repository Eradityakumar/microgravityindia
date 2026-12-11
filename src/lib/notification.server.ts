import { getAdminDb } from "./server-guards.server";

function interpolateTemplate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => vars[key] ?? "");
}

/**
 * Queues a deduplicated notification record using configurable DB templates.
 * External email delivery stays held unless `emails_enabled` is turned on AND a real provider key is configured.
 */
export async function queueNotification(opts: {
  templateKey: string;
  recipientEmail: string;
  referenceId: string;
  dedupeKey: string;
  registrationId?: string | null;
  vars: Record<string, string>;
}) {
  const db = await getAdminDb();

  const [{ data: tpl }, { data: activation }] = await Promise.all([
    db
      .from("gmf_email_templates")
      .select("subject,body_template,active")
      .eq("template_key", opts.templateKey)
      .maybeSingle(),
    db.from("gmf_activation").select("emails_enabled").eq("id", true).maybeSingle(),
  ]);

  if (tpl && !tpl.active) return { queued: false as const, status: "disabled" as const };

  const subject = interpolateTemplate(
    tpl?.subject ?? `GMF India 2027 — ${opts.templateKey}`,
    opts.vars,
  );
  const body = interpolateTemplate(
    tpl?.body_template ?? `Reference: ${opts.referenceId}`,
    opts.vars,
  );

  // Never send live emails unless emails_enabled is explicitly true and Resend credentials exist.
  let status: "held" | "sent" = "held";
  const resendKey = process.env["RESEND_API_KEY"];
  const emailFrom = process.env["EMAIL_FROM"];

  const { error } = await db.from("gmf_notifications").insert({
    registration_id: opts.registrationId ?? null,
    kind: opts.templateKey,
    template_key: opts.templateKey,
    recipient_email: opts.recipientEmail.toLowerCase(),
    reference_id: opts.referenceId,
    subject,
    body,
    dedupe_key: opts.dedupeKey,
    status: "held",
  });

  if (error) {
    // Unique constraint on dedupe_key prevents duplicate notifications cleanly.
    if (error.code === "23505") return { queued: false as const, status: "duplicate" as const };
    return { queued: false as const, status: "held" as const };
  }

  if (activation?.emails_enabled && resendKey && emailFrom) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: emailFrom,
          to: [opts.recipientEmail.toLowerCase()],
          subject,
          text: body,
        }),
      });
      if (res.ok) {
        status = "sent";
        await db
          .from("gmf_notifications")
          .update({ status: "sent" })
          .eq("dedupe_key", opts.dedupeKey);
      }
    } catch {
      // Remain safely in held state if external provider fails.
    }
  }

  return { queued: true as const, status };
}
