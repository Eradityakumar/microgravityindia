import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  partnerCategories,
  planningWorkstreams,
  programmeCategories,
  speakerCategories,
  staffRoles,
  type StaffRole,
} from "./gmf-content";
import { passTierCodes, sponsorshipTierCodes } from "./registration";
import { exhibitionPackageCodes } from "./exhibitor";

const ALL_ADMIN_ROLES: readonly StaffRole[] = [
  "super_admin",
  "event_admin",
  "registration_manager",
  "exhibition_manager",
  "sponsorship_manager",
  "scientific_reviewer",
  "checkin_staff",
];

const CORE_ADMIN_ROLES: readonly StaffRole[] = ["super_admin", "event_admin"];

export const adminPlatformOverview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { requireStaffClient } = await import("./server-guards.server");
    const db = await requireStaffClient(context, ALL_ADMIN_ROLES);

    const [
      settingsRes,
      partnersRes,
      speakersRes,
      sessionsRes,
      ticketsRes,
      registrationsRes,
      exPkgRes,
      exBoothsRes,
      exAppsRes,
      tiersRes,
      sponsorsRes,
      abstractsRes,
      reviewsRes,
      slotsRes,
      meetingsRes,
      planningRes,
      vendorsRes,
      budgetsRes,
      finRecordsRes,
      templatesRes,
      notificationsRes,
      staffRolesRes,
      auditLogsRes,
      interestRes,
    ] = await Promise.all([
      db.from("gmf_event_settings").select("*").eq("id", true).maybeSingle(),
      db.from("gmf_partners").select("*").order("display_order"),
      db.from("gmf_speakers").select("*").order("display_order"),
      db.from("gmf_programme_sessions").select("*").order("day").order("display_order"),
      db.from("gmf_ticket_categories").select("*").order("sort_order"),
      db
        .from("gmf_registrations")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(2000),
      db.from("gmf_exhibition_packages").select("*").order("sort_order"),
      db.from("gmf_exhibition_booths").select("*").order("booth_code"),
      db.from("gmf_exhibition_applications").select("*").order("created_at", { ascending: false }),
      db.from("gmf_sponsorship_tiers").select("*").order("sort_order"),
      db.from("gmf_sponsorship_enquiries").select("*").order("created_at", { ascending: false }),
      db.from("gmf_abstracts").select("*").order("created_at", { ascending: false }),
      db.from("gmf_abstract_reviews").select("*").order("created_at", { ascending: false }),
      db.from("gmf_meeting_slots").select("*").order("day").order("slot_code"),
      db.from("bc_meetings").select("*").order("created_at", { ascending: false }).limit(200),
      db.from("gmf_planning_tasks").select("*").order("created_at", { ascending: false }),
      db.from("gmf_food_vendors").select("*").order("created_at", { ascending: false }),
      db.from("gmf_financial_budgets").select("*").order("kind").order("category"),
      db.from("gmf_financial_records").select("*").order("occurred_on", { ascending: false }),
      db.from("gmf_email_templates").select("*").order("template_key"),
      db.from("gmf_notifications").select("*").order("created_at", { ascending: false }).limit(100),
      db.from("gmf_staff_roles").select("*").order("created_at", { ascending: false }),
      db.from("gmf_audit_logs").select("*").order("created_at", { ascending: false }).limit(100),
      db.from("interest_requests").select("id,status").limit(2000),
    ]);

    const regs = registrationsRes.data ?? [];
    const exBooths = exBoothsRes.data ?? [];
    const exApps = exAppsRes.data ?? [];
    const sponsors = sponsorsRes.data ?? [];
    const abstracts = abstractsRes.data ?? [];
    const speakers = speakersRes.data ?? [];
    const meetings = meetingsRes.data ?? [];

    const byPass: Record<string, number> = {};
    let actualTicketRevenueMinor = 0;
    let pendingPayments = 0;
    let checkedIn = 0;

    for (const r of regs) {
      const key = r.pass_code || r.category;
      byPass[key] = (byPass[key] ?? 0) + 1;
      if (r.payment_status === "verified") actualTicketRevenueMinor += r.amount_minor;
      if (r.status === "payment_pending" || r.payment_status === "unpaid") {
        if (r.amount_minor > 0 && r.status !== "cancelled" && r.status !== "rejected") {
          pendingPayments += 1;
        }
      }
      if (r.checked_in_at) checkedIn += 1;
    }

    const actualExhibitionRevenueMinor = exApps
      .filter((a) => a.payment_status === "verified")
      .reduce((n, a) => n + a.amount_minor, 0);

    const actualSponsorshipRevenueMinor = sponsors
      .filter((s) => s.payment_status === "verified")
      .reduce((n, s) => n + s.amount_minor, 0);

    const stats = {
      totalRegistrations: regs.length,
      confirmedParticipants: regs.filter((r) => r.status === "confirmed").length,
      registrationsByType: byPass,
      actualTicketRevenueMinor,
      confirmedExhibitionBookings: exApps.filter((a) => a.status === "approved").length,
      availableBooths: exBooths.filter((b) => b.status === "available").length,
      actualExhibitionRevenueMinor,
      actualSponsorshipRevenueMinor,
      pendingPayments,
      abstractSubmissions: abstracts.length,
      confirmedSpeakers: speakers.filter((s) => s.confirmation_status === "confirmed").length,
      scheduledB2bMeetings: meetings.filter((m) => m.status === "accepted").length,
      checkedInParticipants: checkedIn,
      contactEnquiries: (interestRes.data ?? []).length,
    };

    return {
      stats,
      eventSettings: settingsRes.data,
      partners: partnersRes.data ?? [],
      speakers,
      sessions: sessionsRes.data ?? [],
      ticketCategories: ticketsRes.data ?? [],
      registrations: regs,
      exhibitionPackages: exPkgRes.data ?? [],
      exhibitionBooths: exBooths,
      exhibitionApplications: exApps,
      sponsorshipTiers: tiersRes.data ?? [],
      sponsorshipEnquiries: sponsors,
      abstracts,
      abstractReviews: reviewsRes.data ?? [],
      meetingSlots: slotsRes.data ?? [],
      meetings,
      planningTasks: planningRes.data ?? [],
      foodVendors: vendorsRes.data ?? [],
      financialBudgets: budgetsRes.data ?? [],
      financialRecords: finRecordsRes.data ?? [],
      emailTemplates: templatesRes.data ?? [],
      notifications: notificationsRes.data ?? [],
      staffRoles: staffRolesRes.data ?? [],
      auditLogs: auditLogsRes.data ?? [],
    };
  });

export const adminSaveEventSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      event_name: z.string().trim().min(3).max(200),
      short_name: z.string().trim().min(2).max(60),
      theme: z.string().trim().min(3).max(200),
      proposed_dates: z.string().trim().min(3).max(100),
      dates_confirmed: z.boolean(),
      start_iso: z.string().trim().min(10).max(40),
      end_iso: z.string().trim().min(10).max(40),
      venue_name: z.string().trim().min(2).max(200),
      venue_city: z.string().trim().min(2).max(160),
      venue_confirmed: z.boolean(),
      target_participants: z.number().int().min(1).max(100000),
      target_booths: z.number().int().min(1).max(1000),
      proposed_workshops: z.number().int().min(0).max(100),
      proposed_presentations: z.number().int().min(0).max(500),
      target_b2b_meetings: z.string().trim().min(1).max(40),
      focus_areas: z.array(z.string().trim().min(2).max(120)).min(1).max(15),
      abstract_portal_enabled: z.boolean(),
      abstract_deadline: z.string().trim().min(2).max(200),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireStaffClient, logAudit } = await import("./server-guards.server");
    const db = await requireStaffClient(context, CORE_ADMIN_ROLES);
    const { error } = await db
      .from("gmf_event_settings")
      .update({ ...data, updated_by: context.userId, updated_at: new Date().toISOString() })
      .eq("id", true);
    if (error) throw new Error("Event settings could not be saved.");
    await logAudit({
      actorId: context.userId,
      action: "update_event_settings",
      entityType: "gmf_event_settings",
      entityId: "true",
    });
    return { ok: true };
  });

export const adminSavePartner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.uuid().optional(),
      name: z.string().trim().min(2).max(160),
      slug: z.string().trim().min(2).max(160),
      logo_url: z.string().trim().max(500),
      description: z.string().trim().max(1000),
      category: z.enum(Object.keys(partnerCategories) as [keyof typeof partnerCategories]),
      website_url: z.string().trim().max(500),
      confirmation_status: z.enum(["prospective", "pending", "confirmed", "declined"]),
      display_order: z.number().int().min(0).max(9999),
      published: z.boolean(),
    }),
  )
  .handler(async ({ context, data }) => {
    if (data.published && data.confirmation_status !== "confirmed") {
      throw new Error("Only confirmed partners may be published publicly.");
    }
    const { requireStaffClient, logAudit } = await import("./server-guards.server");
    const db = await requireStaffClient(context, CORE_ADMIN_ROLES);
    const { id, ...rest } = data;
    const row = { ...rest, updated_at: new Date().toISOString() };
    const { error } = id
      ? await db.from("gmf_partners").update(row).eq("id", id)
      : await db.from("gmf_partners").insert(row);
    if (error) throw new Error("Partner record could not be saved.");
    await logAudit({
      actorId: context.userId,
      action: id ? "update_partner" : "create_partner",
      entityType: "gmf_partners",
      entityId: id ?? data.slug,
    });
    return { ok: true };
  });

export const adminDeletePartner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.uuid() }))
  .handler(async ({ context, data }) => {
    const { requireStaffClient, logAudit } = await import("./server-guards.server");
    const db = await requireStaffClient(context, CORE_ADMIN_ROLES);
    const { error } = await db.from("gmf_partners").delete().eq("id", data.id);
    if (error) throw new Error("Partner could not be deleted.");
    await logAudit({
      actorId: context.userId,
      action: "delete_partner",
      entityType: "gmf_partners",
      entityId: data.id,
    });
    return { ok: true };
  });

export const adminSaveSpeaker = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.uuid().optional(),
      full_name: z.string().trim().min(2).max(140),
      designation: z.string().trim().max(160),
      organization: z.string().trim().max(160),
      country: z.string().trim().max(80),
      bio: z.string().trim().max(2000),
      photo_url: z.string().trim().max(500),
      session_title: z.string().trim().max(240),
      session_details: z.string().trim().max(1000),
      category: z.enum(Object.keys(speakerCategories) as [keyof typeof speakerCategories]),
      confirmation_status: z.enum(["prospective", "invited", "confirmed", "declined"]),
      display_order: z.number().int().min(0).max(9999),
      published: z.boolean(),
    }),
  )
  .handler(async ({ context, data }) => {
    if (data.published && data.confirmation_status !== "confirmed") {
      throw new Error("Only confirmed speakers may be published publicly.");
    }
    const { requireStaffClient, logAudit } = await import("./server-guards.server");
    const db = await requireStaffClient(context, CORE_ADMIN_ROLES);
    const { id, ...rest } = data;
    const row = { ...rest, updated_at: new Date().toISOString() };
    const { error } = id
      ? await db.from("gmf_speakers").update(row).eq("id", id)
      : await db.from("gmf_speakers").insert(row);
    if (error) throw new Error("Speaker profile could not be saved.");
    await logAudit({
      actorId: context.userId,
      action: id ? "update_speaker" : "create_speaker",
      entityType: "gmf_speakers",
      entityId: id ?? data.full_name,
    });
    return { ok: true };
  });

export const adminDeleteSpeaker = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.uuid() }))
  .handler(async ({ context, data }) => {
    const { requireStaffClient, logAudit } = await import("./server-guards.server");
    const db = await requireStaffClient(context, CORE_ADMIN_ROLES);
    const { error } = await db.from("gmf_speakers").delete().eq("id", data.id);
    if (error) throw new Error("Speaker could not be deleted.");
    await logAudit({
      actorId: context.userId,
      action: "delete_speaker",
      entityType: "gmf_speakers",
      entityId: data.id,
    });
    return { ok: true };
  });

export const adminSaveSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.uuid().optional(),
      day: z.union([z.literal(1), z.literal(2)]),
      start_time: z.string().trim().min(2).max(40),
      end_time: z.string().trim().min(2).max(40),
      title: z.string().trim().min(3).max(240),
      category: z.enum(Object.keys(programmeCategories) as [keyof typeof programmeCategories]),
      description: z.string().trim().max(2000),
      room: z.string().trim().max(120),
      speaker_summary: z.string().trim().max(240),
      display_order: z.number().int().min(0).max(9999),
      published: z.boolean(),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireStaffClient, logAudit } = await import("./server-guards.server");
    const db = await requireStaffClient(context, CORE_ADMIN_ROLES);
    const { id, ...rest } = data;
    const session_date = data.day === 1 ? "2027-02-15" : "2027-02-16";
    const row = { ...rest, session_date, updated_at: new Date().toISOString() };
    const { error } = id
      ? await db.from("gmf_programme_sessions").update(row).eq("id", id)
      : await db.from("gmf_programme_sessions").insert(row);
    if (error) throw new Error("Programme session could not be saved.");
    await logAudit({
      actorId: context.userId,
      action: id ? "update_session" : "create_session",
      entityType: "gmf_programme_sessions",
      entityId: id ?? data.title,
    });
    return { ok: true };
  });

export const adminDeleteSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.uuid() }))
  .handler(async ({ context, data }) => {
    const { requireStaffClient, logAudit } = await import("./server-guards.server");
    const db = await requireStaffClient(context, CORE_ADMIN_ROLES);
    const { error } = await db.from("gmf_programme_sessions").delete().eq("id", data.id);
    if (error) throw new Error("Programme session could not be deleted.");
    await logAudit({
      actorId: context.userId,
      action: "delete_session",
      entityType: "gmf_programme_sessions",
      entityId: data.id,
    });
    return { ok: true };
  });

export const adminSaveTicketCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      code: z.enum(passTierCodes),
      name: z.string().trim().min(2).max(120),
      price_minor: z.number().int().min(0).max(10_000_000),
      duration_label: z.string().trim().min(2).max(120),
      benefits: z.array(z.string().trim().min(1).max(120)).max(20),
      description: z.string().trim().max(500),
      active: z.boolean(),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireStaffClient, logAudit } = await import("./server-guards.server");
    const db = await requireStaffClient(context, [
      "super_admin",
      "event_admin",
      "registration_manager",
    ]);
    const { code, ...rest } = data;
    const { error } = await db
      .from("gmf_ticket_categories")
      .update({ ...rest, updated_at: new Date().toISOString() })
      .eq("code", code);
    if (error) throw new Error("Ticket category could not be saved.");
    await logAudit({
      actorId: context.userId,
      action: "update_ticket_category",
      entityType: "gmf_ticket_categories",
      entityId: code,
    });
    return { ok: true };
  });

export const adminSaveExhibitionPackage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      code: z.enum(exhibitionPackageCodes),
      name: z.string().trim().min(2).max(100),
      dimensions: z.string().trim().min(2).max(60),
      price_minor: z.number().int().min(0).max(100_000_000),
      allocated_count: z.number().int().min(0).max(50),
      active: z.boolean(),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireStaffClient, logAudit } = await import("./server-guards.server");
    const db = await requireStaffClient(context, [
      "super_admin",
      "event_admin",
      "exhibition_manager",
    ]);
    const { code, ...rest } = data;
    const { error } = await db
      .from("gmf_exhibition_packages")
      .update({ ...rest, updated_at: new Date().toISOString() })
      .eq("code", code);
    if (error) throw new Error("Exhibition package could not be saved.");
    await logAudit({
      actorId: context.userId,
      action: "update_exhibition_package",
      entityType: "gmf_exhibition_packages",
      entityId: code,
    });
    return { ok: true };
  });

export const adminReviewExhibitionApp = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      application_id: z.uuid(),
      booth_id: z.uuid().nullable(),
      status: z.enum(["submitted", "under_review", "approved", "rejected", "cancelled"]),
      payment_status: z.enum(["unpaid", "pending", "verified"]),
      note: z.string().trim().max(1000),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireStaffClient, safeDbError, logAudit } = await import("./server-guards.server");
    const db = await requireStaffClient(context, [
      "super_admin",
      "event_admin",
      "exhibition_manager",
    ]);
    const { error } = await db.rpc("gmf_approve_exhibition_application", {
      p_admin: context.userId,
      p_application_id: data.application_id,
      p_booth_id: data.booth_id ?? "00000000-0000-0000-0000-000000000000",
      p_status: data.status,
      p_payment_status: data.payment_status,
      p_note: data.note,
    });
    if (error) {
      throw new Error(
        safeDbError(
          error,
          [
            "Exhibition administrator access required",
            "Exhibition application not found",
            "Select an available booth",
            "Booth not found",
            "already allocated",
          ],
          "Exhibition application review could not be saved.",
        ),
      );
    }
    await logAudit({
      actorId: context.userId,
      action: "review_exhibition_application",
      entityType: "gmf_exhibition_applications",
      entityId: data.application_id,
      details: { status: data.status, payment_status: data.payment_status },
    });
    return { ok: true };
  });

export const adminSaveSponsorshipTier = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      code: z.enum(sponsorshipTierCodes),
      name: z.string().trim().min(2).max(120),
      price_minor: z.number().int().min(0).max(500_000_000),
      benefits: z.array(z.string().trim().min(1).max(200)).max(25),
      brochure_url: z.string().trim().max(500),
      published: z.boolean(),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireStaffClient, logAudit } = await import("./server-guards.server");
    const db = await requireStaffClient(context, [
      "super_admin",
      "event_admin",
      "sponsorship_manager",
    ]);
    const { code, ...rest } = data;
    const { error } = await db
      .from("gmf_sponsorship_tiers")
      .update({ ...rest, updated_at: new Date().toISOString() })
      .eq("code", code);
    if (error) throw new Error("Sponsorship tier could not be saved.");
    await logAudit({
      actorId: context.userId,
      action: "update_sponsorship_tier",
      entityType: "gmf_sponsorship_tiers",
      entityId: code,
    });
    return { ok: true };
  });

export const adminUpdateSponsorPublic = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.uuid(),
      payment_status: z.enum(["unpaid", "pending", "verified"]),
      amount_minor: z.number().int().min(0).max(500_000_000),
      confirmed_logo_url: z.string().trim().max(500),
      public_approved: z.boolean(),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireStaffClient, logAudit } = await import("./server-guards.server");
    const db = await requireStaffClient(context, [
      "super_admin",
      "event_admin",
      "sponsorship_manager",
    ]);
    const { data: existing } = await db
      .from("gmf_sponsorship_enquiries")
      .select("status")
      .eq("id", data.id)
      .maybeSingle();
    if (data.public_approved && existing?.status !== "contracted") {
      throw new Error("Only contracted sponsors may be approved for public logo display.");
    }
    const { error } = await db
      .from("gmf_sponsorship_enquiries")
      .update({
        payment_status: data.payment_status,
        amount_minor: data.amount_minor,
        confirmed_logo_url: data.confirmed_logo_url,
        public_approved: data.public_approved,
      })
      .eq("id", data.id);
    if (error) throw new Error("Sponsor record could not be updated.");
    await logAudit({
      actorId: context.userId,
      action: "update_sponsor_public",
      entityType: "gmf_sponsorship_enquiries",
      entityId: data.id,
    });
    return { ok: true };
  });

export const adminAssignReviewer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ abstract_id: z.uuid(), reviewer_id: z.uuid() }))
  .handler(async ({ context, data }) => {
    const { requireStaffClient, logAudit } = await import("./server-guards.server");
    const db = await requireStaffClient(context, [
      "super_admin",
      "event_admin",
      "scientific_reviewer",
    ]);
    const { error } = await db.from("gmf_abstract_reviews").upsert(
      {
        abstract_id: data.abstract_id,
        reviewer_id: data.reviewer_id,
        assigned_by: context.userId,
      },
      { onConflict: "abstract_id,reviewer_id" },
    );
    if (error) throw new Error("Reviewer could not be assigned.");
    await db
      .from("gmf_abstracts")
      .update({ status: "under_review", updated_at: new Date().toISOString() })
      .eq("id", data.abstract_id);
    await logAudit({
      actorId: context.userId,
      action: "assign_reviewer",
      entityType: "gmf_abstracts",
      entityId: data.abstract_id,
    });
    return { ok: true };
  });

export const adminUpdateAbstractStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.uuid(),
      status: z.enum(["submitted", "under_review", "revision_requested", "accepted", "rejected"]),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireStaffClient, logAudit } = await import("./server-guards.server");
    const db = await requireStaffClient(context, [
      "super_admin",
      "event_admin",
      "scientific_reviewer",
    ]);
    const { data: row, error } = await db
      .from("gmf_abstracts")
      .update({ status: data.status, updated_at: new Date().toISOString() })
      .eq("id", data.id)
      .select("submission_ref,author_name,email")
      .single();
    if (error || !row) throw new Error("Abstract status could not be updated.");
    const { queueNotification } = await import("./notification.server");
    await queueNotification({
      templateKey: "abstract_decision",
      recipientEmail: row.email,
      referenceId: row.submission_ref,
      dedupeKey: `abstract_decision:${row.submission_ref}:${data.status}`,
      vars: { name: row.author_name, reference: row.submission_ref, status: data.status },
    });
    await logAudit({
      actorId: context.userId,
      action: "update_abstract_status",
      entityType: "gmf_abstracts",
      entityId: data.id,
      details: { status: data.status },
    });
    return { ok: true };
  });

export const adminSaveMeetingSlot = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      slot_code: z.string().trim().min(4).max(40),
      day: z.union([z.literal(1), z.literal(2)]),
      label: z.string().trim().min(3).max(120),
      location: z.string().trim().min(2).max(160),
      capacity_tables: z.number().int().min(1).max(50),
      active: z.boolean(),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireStaffClient } = await import("./server-guards.server");
    const db = await requireStaffClient(context, CORE_ADMIN_ROLES);
    const { error } = await db
      .from("gmf_meeting_slots")
      .upsert({ ...data, updated_at: new Date().toISOString() });
    if (error) throw new Error("Meeting slot could not be saved.");
    return { ok: true };
  });

export const adminCheckInParticipant = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ ticket_ref: z.string().trim().min(4).max(40) }))
  .handler(async ({ context, data }) => {
    const { requireStaffClient, logAudit } = await import("./server-guards.server");
    const db = await requireStaffClient(context, ["super_admin", "event_admin", "checkin_staff"]);
    const ticket = data.ticket_ref.toUpperCase();
    const { data: reg } = await db
      .from("gmf_registrations")
      .select("id,name,organization,status,checked_in_at")
      .eq("ticket_ref", ticket)
      .maybeSingle();
    if (!reg) throw new Error("Ticket reference not recognised.");
    if (reg.status !== "confirmed") throw new Error("Registration is not confirmed.");
    if (reg.checked_in_at) {
      return {
        alreadyCheckedIn: true,
        name: reg.name,
        organization: reg.organization,
        at: reg.checked_in_at,
      };
    }
    const now = new Date().toISOString();
    await db
      .from("gmf_registrations")
      .update({ checked_in_at: now, checked_in_by: context.userId })
      .eq("id", reg.id);
    await logAudit({
      actorId: context.userId,
      action: "checkin_participant",
      entityType: "gmf_registrations",
      entityId: reg.id,
      details: { ticket },
    });
    return { alreadyCheckedIn: false, name: reg.name, organization: reg.organization, at: now };
  });

export const adminSavePlanningTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.uuid().optional(),
      workstream: z.enum(Object.keys(planningWorkstreams) as [keyof typeof planningWorkstreams]),
      title: z.string().trim().min(2).max(200),
      description: z.string().trim().max(1500),
      assignee: z.string().trim().max(120),
      priority: z.enum(["low", "medium", "high", "critical"]),
      deadline: z.string().trim().max(20).nullable(),
      status: z.enum(["todo", "in_progress", "blocked", "done"]),
      notes: z.string().trim().max(1500),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireStaffClient, logAudit } = await import("./server-guards.server");
    const db = await requireStaffClient(context, CORE_ADMIN_ROLES);
    const { id, deadline, ...rest } = data;
    const row = {
      ...rest,
      deadline: deadline && deadline.length > 0 ? deadline : null,
      updated_at: new Date().toISOString(),
    };
    const { error } = id
      ? await db.from("gmf_planning_tasks").update(row).eq("id", id)
      : await db.from("gmf_planning_tasks").insert({ ...row, created_by: context.userId });
    if (error) throw new Error("Planning task could not be saved.");
    await logAudit({
      actorId: context.userId,
      action: id ? "update_planning_task" : "create_planning_task",
      entityType: "gmf_planning_tasks",
      entityId: id ?? data.title,
    });
    return { ok: true };
  });

export const adminDeletePlanningTask = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.uuid() }))
  .handler(async ({ context, data }) => {
    const { requireStaffClient } = await import("./server-guards.server");
    const db = await requireStaffClient(context, CORE_ADMIN_ROLES);
    const { error } = await db.from("gmf_planning_tasks").delete().eq("id", data.id);
    if (error) throw new Error("Planning task could not be deleted.");
    return { ok: true };
  });

export const adminSaveFoodVendor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.uuid().optional(),
      vendor_name: z.string().trim().min(2).max(160),
      cuisine: z.string().trim().max(120),
      contact_name: z.string().trim().max(120),
      email: z.string().trim().max(254),
      phone: z.string().trim().max(40),
      stall_fee_minor: z.number().int().min(0).max(50_000_000),
      status: z.enum(["prospective", "approved", "contracted", "declined"]),
      notes: z.string().trim().max(1000),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireStaffClient } = await import("./server-guards.server");
    const db = await requireStaffClient(context, CORE_ADMIN_ROLES);
    const { id, ...rest } = data;
    const row = { ...rest, updated_at: new Date().toISOString() };
    const { error } = id
      ? await db.from("gmf_food_vendors").update(row).eq("id", id)
      : await db.from("gmf_food_vendors").insert(row);
    if (error) throw new Error("Food vendor could not be saved.");
    return { ok: true };
  });

export const adminAddFinancialRecord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      record_type: z.enum(["expense", "manual_revenue"]),
      category: z.string().trim().min(2).max(80),
      description: z.string().trim().min(2).max(300),
      amount_minor: z.number().int().min(0).max(1_000_000_000),
      status: z.enum(["planned", "approved", "paid", "received"]),
      reference: z.string().trim().max(120),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireStaffClient, logAudit } = await import("./server-guards.server");
    const db = await requireStaffClient(context, CORE_ADMIN_ROLES);
    const { error } = await db
      .from("gmf_financial_records")
      .insert({ ...data, recorded_by: context.userId });
    if (error) throw new Error("Financial record could not be saved.");
    await logAudit({
      actorId: context.userId,
      action: "create_financial_record",
      entityType: "gmf_financial_records",
      entityId: data.category,
    });
    return { ok: true };
  });

export const adminSaveBudgetLine = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.uuid(),
      projected_minor: z.number().int().min(0).max(10_000_000_000),
      notes: z.string().trim().max(300),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireStaffClient } = await import("./server-guards.server");
    const db = await requireStaffClient(context, CORE_ADMIN_ROLES);
    const { error } = await db
      .from("gmf_financial_budgets")
      .update({
        projected_minor: data.projected_minor,
        notes: data.notes,
        updated_at: new Date().toISOString(),
      })
      .eq("id", data.id);
    if (error) throw new Error("Budget line could not be updated.");
    return { ok: true };
  });

export const adminSaveEmailTemplate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      template_key: z.string().trim().min(2).max(80),
      subject: z.string().trim().min(2).max(200),
      body_template: z.string().trim().min(2).max(4000),
      active: z.boolean(),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireStaffClient } = await import("./server-guards.server");
    const db = await requireStaffClient(context, CORE_ADMIN_ROLES);
    const { template_key, ...rest } = data;
    const { error } = await db
      .from("gmf_email_templates")
      .update({ ...rest, updated_at: new Date().toISOString() })
      .eq("template_key", template_key);
    if (error) throw new Error("Email template could not be saved.");
    return { ok: true };
  });

export const adminSaveStaffRole = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      user_id: z.uuid(),
      staff_role: z.enum(Object.keys(staffRoles) as [StaffRole]),
      remove: z.boolean(),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireStaffClient, logAudit } = await import("./server-guards.server");
    const db = await requireStaffClient(context, ["super_admin"]);
    const { error } = data.remove
      ? await db.from("gmf_staff_roles").delete().eq("user_id", data.user_id)
      : await db.from("gmf_staff_roles").upsert({
          user_id: data.user_id,
          staff_role: data.staff_role,
          assigned_by: context.userId,
        });
    if (error) throw new Error("Staff role assignment could not be saved.");
    await logAudit({
      actorId: context.userId,
      action: data.remove ? "remove_staff_role" : "assign_staff_role",
      entityType: "gmf_staff_roles",
      entityId: data.user_id,
      details: { role: data.staff_role },
    });
    return { ok: true };
  });

export const adminExportCsv = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      dataset: z.enum(["registrations", "exhibitors", "sponsorships", "abstracts", "finance"]),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireStaffClient, toCsv, logAudit } = await import("./server-guards.server");
    const db = await requireStaffClient(context, CORE_ADMIN_ROLES);

    let csv = "";
    if (data.dataset === "registrations") {
      const { data: rows } = await db.from("gmf_registrations").select("*").order("created_at");
      csv = toCsv(
        [
          "ID",
          "Name",
          "Email",
          "Phone",
          "Country",
          "Organization",
          "Category",
          "Pass",
          "Status",
          "Payment",
          "AmountINR",
          "Ticket",
          "CheckedInAt",
        ],
        (rows ?? []).map((r) => [
          r.id,
          r.name,
          r.email,
          r.phone,
          r.country,
          r.organization,
          r.category,
          r.pass_code,
          r.status,
          r.payment_status,
          (r.amount_minor / 100).toFixed(2),
          r.ticket_ref ?? "",
          r.checked_in_at ?? "",
        ]),
      );
    } else if (data.dataset === "exhibitors") {
      const { data: rows } = await db
        .from("gmf_exhibition_applications")
        .select("*")
        .order("created_at");
      csv = toCsv(
        [
          "Reference",
          "Company",
          "Contact",
          "Email",
          "Phone",
          "Country",
          "Package",
          "Booths",
          "Status",
          "Payment",
          "AmountINR",
        ],
        (rows ?? []).map((r) => [
          r.reference,
          r.company_name,
          r.contact_name,
          r.email,
          r.phone,
          r.country,
          r.package_code,
          r.booth_count,
          r.status,
          r.payment_status,
          (r.amount_minor / 100).toFixed(2),
        ]),
      );
    } else if (data.dataset === "sponsorships") {
      const { data: rows } = await db
        .from("gmf_sponsorship_enquiries")
        .select("*")
        .order("created_at");
      csv = toCsv(
        [
          "Reference",
          "Organization",
          "Country",
          "Sector",
          "Contact",
          "Email",
          "Tier",
          "Status",
          "Payment",
          "AmountINR",
        ],
        (rows ?? []).map((r) => [
          r.reference,
          r.organization,
          r.country,
          r.sector,
          r.contact_name,
          r.email,
          r.interested_tier,
          r.status,
          r.payment_status,
          (r.amount_minor / 100).toFixed(2),
        ]),
      );
    } else if (data.dataset === "abstracts") {
      const { data: rows } = await db.from("gmf_abstracts").select("*").order("created_at");
      csv = toCsv(
        [
          "Reference",
          "Title",
          "Author",
          "Email",
          "Institution",
          "Country",
          "Category",
          "Status",
          "PDF",
        ],
        (rows ?? []).map((r) => [
          r.submission_ref,
          r.title,
          r.author_name,
          r.email,
          r.institution,
          r.country,
          r.category,
          r.status,
          r.pdf_filename,
        ]),
      );
    } else {
      const { data: rows } = await db
        .from("gmf_financial_records")
        .select("*")
        .order("occurred_on");
      csv = toCsv(
        ["ID", "Date", "Type", "Category", "Description", "Status", "AmountINR", "Reference"],
        (rows ?? []).map((r) => [
          r.id,
          r.occurred_on,
          r.record_type,
          r.category,
          r.description,
          r.status,
          (r.amount_minor / 100).toFixed(2),
          r.reference,
        ]),
      );
    }

    await logAudit({ actorId: context.userId, action: "export_csv", entityType: data.dataset });
    return { csv, filename: `gmf-india-2027-${data.dataset}.csv` };
  });
