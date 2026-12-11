import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  registrationSchema,
  registrationPrices,
  extendedSponsorshipSchema,
  sponsorshipStatuses,
  entitlementKeys,
  passTierCodes,
  passTierPrices,
  gstBreakdownForAmount,
} from "./registration";
import { editionState } from "./gmf-content";

const COMMERCIAL_DB_MESSAGES = [
  "Administrator access required",
  "Participant capacity reached",
  "Registration not found",
  "Invalid review action",
  "Record the affiliation verification",
  "Verified payment is required",
  "Only confirmed participant entitlements",
  "Sponsorship or exhibition capacity exceeded",
  "Invalid sponsorship status",
  "Approved agreement or reservation note required",
  "Release the existing allocation",
  "Only two sponsorship slots exist",
  "Sponsorship booths must remain",
  "Explicit test activation authorization required",
  "Ticket issuance is disabled",
] as const;

const DEFAULT_PUBLIC_INVENTORY = {
  capacity_reached: false,
  activation: {
    registration_enabled: false,
    complimentary_enabled: false,
    delegate_accounts_enabled: false,
    business_connect_enabled: false,
    exhibitor_portal_enabled: false,
    payments_enabled: false,
    test_mode: true,
  },
};

export const publicInventory = createServerFn({ method: "GET" }).handler(async () => {
  if (!process.env["SUPABASE_URL"] || !process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
    return DEFAULT_PUBLIC_INVENTORY;
  }
  try {
    // Inventory is not readable by visitors directly; return only public capacity status flags.
    const { getAdminDb } = await import("./server-guards.server");
    const db = await getAdminDb();
    const { data, error } = await db
      .from("gmf_inventory")
      .select("confirmed_count,participant_limit")
      .eq("id", true)
      .maybeSingle();
    if (error || !data) {
      console.warn(
        "[publicInventory] Falling back to disabled defaults (gmf_inventory unavailable):",
        error?.message ?? "no row",
      );
      return DEFAULT_PUBLIC_INVENTORY;
    }
    const { data: activation, error: ae } = await db.rpc("gmf_public_commercial_status");
    if (ae || !activation) {
      console.warn(
        "[publicInventory] Falling back to disabled defaults (gmf_public_commercial_status unavailable):",
        ae?.message ?? "no row",
      );
      return DEFAULT_PUBLIC_INVENTORY;
    }
    return {
      capacity_reached: data.confirmed_count >= data.participant_limit,
      activation,
    };
  } catch (err) {
    console.warn("[publicInventory] Falling back to disabled defaults:", err);
    return DEFAULT_PUBLIC_INVENTORY;
  }
});

export const myRegistration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { getAdminDb, getVerifiedEmail } = await import("./server-guards.server");
    const email = getVerifiedEmail(context.claims);
    const supabaseAdmin = await getAdminDb();
    const { data, error } = await supabaseAdmin
      .from("gmf_registrations")
      .select(
        "id,name,email,organization,role,category,status,entitlements,ticket_ref,amount_minor,payment_status,created_at",
      )
      .eq("email", email)
      .maybeSingle();
    if (error) throw new Error("Registration could not be loaded.");
    // An exhibitor representative activates their individual credential by signing in with the verified assigned email.
    if (data && data.category === "exhibitor")
      await supabaseAdmin
        .from("gmf_registrations")
        .update({ user_id: context.userId })
        .eq("id", data.id)
        .is("user_id", null);
    return data;
  });

export const testDelegateAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { getAdminDb } = await import("./server-guards.server");
    const db = await getAdminDb();
    const { data: flags, error: fe } = await db
      .from("gmf_activation")
      .select(
        "delegate_accounts_enabled,registration_enabled,complimentary_enabled,ticketing_enabled",
      )
      .single();
    const { data: testUser, error: te } = await db
      .from("gmf_test_users")
      .select("user_id")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (fe || te) throw new Error("Account activation cannot be checked.");
    return { allowed: Boolean(flags?.delegate_accounts_enabled && testUser), flags };
  });

export const applyRegistration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    registrationSchema.extend({
      phone: z.string().trim().max(40).default(""),
      country: z.string().trim().max(80).default(""),
      pass_code: z.enum([...passTierCodes, ""]).default(""),
    }),
  )
  .handler(async ({ context, data }) => {
    if (editionState("india", new Date()).status === "ended")
      throw new Error("Registration has closed for this event.");
    const { getAdminDb, getVerifiedEmail } = await import("./server-guards.server");
    const email = getVerifiedEmail(context.claims);
    const db = await getAdminDb();
    const { data: flags } = await db
      .from("gmf_activation")
      .select("registration_enabled,complimentary_enabled")
      .single();
    const { data: testUser } = await db
      .from("gmf_test_users")
      .select("user_id")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (!flags?.registration_enabled || !testUser) throw new Error("Registration Opening Soon");

    const effectivePrice =
      data.pass_code !== "" ? passTierPrices[data.pass_code] : registrationPrices[data.category];

    if (effectivePrice === 0 && !flags.complimentary_enabled)
      throw new Error("Complimentary Registration Opening Soon");
    const { data: inventory, error: ie } = await db
      .from("gmf_inventory")
      .select("confirmed_count")
      .single();
    if (ie || !inventory) throw new Error("Availability could not be checked.");
    const { data: existing } = await db
      .from("gmf_registrations")
      .select("id")
      .eq("email", email)
      .maybeSingle();
    if (existing)
      throw new Error(
        "You already have a registration. Check its status in your delegate account.",
      );
    const { data: created, error } = await db
      .from("gmf_registrations")
      .insert({
        name: data.name,
        organization: data.organization,
        role: data.role,
        category: data.category,
        consent: data.consent,
        phone: data.phone,
        country: data.country,
        pass_code: data.pass_code,
        email,
        user_id: context.userId,
        amount_minor: effectivePrice,
        status:
          inventory.confirmed_count >= 1000
            ? "waitlisted"
            : effectivePrice > 0
              ? "payment_pending"
              : "pending",
      })
      .select("id")
      .single();
    if (error || !created)
      throw new Error("Registration could not be saved, or an application already exists.");

    const { queueNotification } = await import("./notification.server");
    await queueNotification({
      templateKey: "registration_ack",
      recipientEmail: email,
      referenceId: created.id,
      registrationId: created.id,
      dedupeKey: `registration_ack:${created.id}`,
      vars: { name: data.name, reference: created.id },
    });
    return { ok: true };
  });

export const createRegistrationOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ registration_id: z.uuid() }))
  .handler(async ({ context, data }) => {
    const { getAdminDb, getVerifiedEmail } = await import("./server-guards.server");
    const email = getVerifiedEmail(context.claims);
    const db = await getAdminDb();

    const [{ data: flags }, { data: testUser }] = await Promise.all([
      db.from("gmf_activation").select("payments_enabled,gst_rate,test_mode").single(),
      db.from("gmf_test_users").select("user_id").eq("user_id", context.userId).maybeSingle(),
    ]);

    if (!flags?.payments_enabled || !testUser) {
      throw new Error("Payments remain disabled until committee and gateway approval.");
    }

    const { data: reg } = await db
      .from("gmf_registrations")
      .select("id,email,amount_minor,payment_status,status")
      .eq("id", data.registration_id)
      .eq("email", email)
      .maybeSingle();

    if (!reg || reg.amount_minor <= 0) {
      throw new Error("Paid registration record not found.");
    }
    if (reg.payment_status === "verified") {
      throw new Error("Payment for this registration is already verified.");
    }

    const { createRazorpayOrder } = await import("./razorpay.server");
    const order = await createRazorpayOrder({
      amountMinor: reg.amount_minor,
      receipt: `gmf_${reg.id.slice(0, 12)}`,
      notes: { registration_id: reg.id },
    });

    const gstRate = flags.gst_rate === 18 ? 18 : 0;
    const split = gstBreakdownForAmount(reg.amount_minor, gstRate);

    const { error } = await db.from("gmf_payment_orders").upsert(
      {
        registration_id: reg.id,
        provider_order_id: order.id,
        amount_minor: reg.amount_minor,
        currency: "INR",
        gst_rate: gstRate,
        base_minor: split.base,
        gst_minor: split.gst,
        status: "pending",
        test_mode: flags.test_mode,
      },
      { onConflict: "registration_id" },
    );
    if (error) throw new Error("Payment order record could not be initialized.");

    return order;
  });

export const verifyRegistrationPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      registration_id: z.uuid(),
      razorpay_order_id: z.string().trim().min(4).max(120),
      razorpay_payment_id: z.string().trim().min(4).max(120),
      razorpay_signature: z.string().trim().min(16).max(200),
    }),
  )
  .handler(async ({ context, data }) => {
    const { getAdminDb, getVerifiedEmail } = await import("./server-guards.server");
    const email = getVerifiedEmail(context.claims);
    const db = await getAdminDb();

    const { data: flags } = await db.from("gmf_activation").select("payments_enabled").single();
    if (!flags?.payments_enabled) {
      throw new Error("Payments are currently disabled.");
    }

    const keySecret = process.env["RAZORPAY_KEY_SECRET"];
    if (!keySecret) {
      throw new Error("Payment verification secret is not configured.");
    }

    const { verifyRazorpayPaymentSignature } = await import("./razorpay.server");
    const valid = verifyRazorpayPaymentSignature({
      orderId: data.razorpay_order_id,
      paymentId: data.razorpay_payment_id,
      signature: data.razorpay_signature,
      secret: keySecret,
    });
    if (!valid) {
      throw new Error("Invalid payment signature.");
    }

    const { data: order } = await db
      .from("gmf_payment_orders")
      .select("id,registration_id,provider_order_id")
      .eq("registration_id", data.registration_id)
      .eq("provider_order_id", data.razorpay_order_id)
      .maybeSingle();

    const { data: reg } = await db
      .from("gmf_registrations")
      .select("id,name,email")
      .eq("id", data.registration_id)
      .eq("email", email)
      .maybeSingle();

    if (!order || !reg) throw new Error("Matching payment order not found.");

    await db
      .from("gmf_payment_orders")
      .update({ status: "paid", provider_payment_id: data.razorpay_payment_id })
      .eq("id", order.id);

    await db
      .from("gmf_registrations")
      .update({ payment_status: "verified", updated_at: new Date().toISOString() })
      .eq("id", reg.id);

    const { queueNotification } = await import("./notification.server");
    await queueNotification({
      templateKey: "payment_confirmed",
      recipientEmail: reg.email,
      referenceId: data.razorpay_payment_id,
      registrationId: reg.id,
      dedupeKey: `payment_confirmed:${reg.id}`,
      vars: { name: reg.name, reference: data.razorpay_payment_id },
    });

    return { ok: true };
  });

export const submitSponsorship = createServerFn({ method: "POST" })
  .inputValidator(extendedSponsorshipSchema)
  .handler(async ({ data }) => {
    if (editionState("india", new Date()).status === "ended")
      throw new Error("Sponsorship enquiries have closed for this event.");
    const { enforceRateLimit } = await import("./rate-limit.server");
    enforceRateLimit(
      "sponsorship",
      10,
      15 * 60 * 1000,
      "Several sponsorship enquiries have already been received from your network. Please try again later.",
    );
    const { getAdminDb } = await import("./server-guards.server");
    const db = await getAdminDb();
    const { trap: _trap, ...values } = data;
    const email = values.email.toLowerCase();
    const since = new Date(Date.now() - 3600000).toISOString();
    const { count, error: countError } = await db
      .from("gmf_sponsorship_enquiries")
      .select("id", { count: "exact", head: true })
      .eq("email", email)
      .gte("created_at", since);
    if (countError) throw new Error("Unable to submit right now. Please try again.");
    if ((count ?? 0) >= 3)
      throw new Error(
        "Several sponsorship enquiries have already been received for this email. Please try again later.",
      );
    const { data: row, error } = await db
      .from("gmf_sponsorship_enquiries")
      .insert({ ...values, email })
      .select("reference")
      .single();
    if (error || !row) throw new Error("The sponsorship enquiry could not be saved.");

    const { queueNotification } = await import("./notification.server");
    await queueNotification({
      templateKey: "sponsorship_ack",
      recipientEmail: email,
      referenceId: row.reference,
      dedupeKey: `sponsorship_ack:${row.reference}`,
      vars: { name: values.contact_name, reference: row.reference },
    });

    return { reference: row.reference };
  });

export const commercialAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { requireAdminClient } = await import("./server-guards.server");
    const db = await requireAdminClient(context);
    const [registrations, enquiries, slots, packages, inventory, activation, testUsers] =
      await Promise.all([
        db
          .from("gmf_registrations")
          .select("*")
          .order("created_at", { ascending: true })
          .limit(3000),
        db
          .from("gmf_sponsorship_enquiries")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(1000),
        db.from("gmf_sponsorship_slots").select("*").order("slot"),
        db.from("gmf_access_packages").select("*"),
        db.from("gmf_inventory").select("*").single(),
        db.from("gmf_activation").select("*").single(),
        db.from("gmf_test_users").select("*"),
      ]);
    if (
      [registrations, enquiries, slots, packages, inventory, activation, testUsers].some(
        (r) => r.error,
      )
    )
      throw new Error("Administration could not be loaded.");
    return {
      registrations: registrations.data ?? [],
      enquiries: enquiries.data ?? [],
      slots: slots.data ?? [],
      packages: packages.data ?? [],
      inventory: inventory.data,
      activation: activation.data,
      testUsers: testUsers.data ?? [],
    };
  });

const entitlements = z.array(z.enum(entitlementKeys)).max(10);

export const reviewRegistration = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.uuid(),
      action: z.enum(["approve", "reject", "cancel", "waitlist", "entitlements"]),
      note: z.string().trim().max(2000),
      entitlements,
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireAdminClient, safeDbError } = await import("./server-guards.server");
    const db = await requireAdminClient(context);
    const { data: row, error } = await db.rpc("gmf_review_registration", {
      p_id: data.id,
      p_admin: context.userId,
      p_action: data.action,
      p_note: data.note,
      p_entitlements: data.entitlements,
    });
    if (error)
      throw new Error(
        safeDbError(error, COMMERCIAL_DB_MESSAGES, "Registration review could not be saved."),
      );
    return row;
  });

export const updateAccessPackage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      category: z.enum([
        "professional",
        "student",
        "research",
        "association",
        "guest",
        "sponsorship",
      ]),
      entitlements,
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireAdminClient } = await import("./server-guards.server");
    const db = await requireAdminClient(context);
    const { error } = await db
      .from("gmf_access_packages")
      .update({ entitlements: data.entitlements })
      .eq("category", data.category);
    if (error) throw new Error("Access package could not be saved.");
    return { ok: true };
  });

export const updateSponsorshipEnquiry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.uuid(), status: z.enum(sponsorshipStatuses) }))
  .handler(async ({ context, data }) => {
    const { requireAdminClient } = await import("./server-guards.server");
    const db = await requireAdminClient(context);
    if (["reserved", "contracted"].includes(data.status))
      throw new Error("Reserve or contract through one of the two inventory slots.");
    const { data: slot } = await db
      .from("gmf_sponsorship_slots")
      .select("slot")
      .eq("enquiry_id", data.id)
      .maybeSingle();
    if (slot) throw new Error("Update this enquiry through its allocated sponsorship slot.");
    const { error } = await db
      .from("gmf_sponsorship_enquiries")
      .update({ status: data.status })
      .eq("id", data.id);
    if (error) throw new Error("Enquiry could not be updated.");
    return { ok: true };
  });

export const allocateSponsorship = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      slot: z.number().int().min(1).max(2),
      enquiry: z.uuid().nullable(),
      status: z.enum(["available", "reserved", "contracted", "closed"]),
      note: z.string().trim().max(2000),
      benefits: z.array(z.string().max(200)).max(20),
      booths: z.number().int().min(0).max(7),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireAdminClient, safeDbError } = await import("./server-guards.server");
    const db = await requireAdminClient(context);
    if (data.status !== "available" && !data.enquiry)
      throw new Error("Choose an enquiry to allocate.");
    const { error } = await db.rpc("gmf_allocate_sponsor", {
      p_slot: data.slot,
      p_enquiry: data.enquiry ?? "00000000-0000-0000-0000-000000000000",
      p_status: data.status,
      p_note: data.note,
      p_benefits: data.benefits,
      p_booths: data.booths,
      p_admin: context.userId,
    });
    if (error)
      throw new Error(
        safeDbError(error, COMMERCIAL_DB_MESSAGES, "Sponsorship allocation could not be saved."),
      );
    return { ok: true };
  });

export const addInstitutionalGuest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      email: z.email().trim().max(254),
      name: z.string().trim().min(2).max(100),
      organization: z.string().trim().min(2).max(160),
      role: z.enum([
        "speaker",
        "organizer",
        "co-organizer",
        "exhibitor",
        "sponsor",
        "vip",
        "institutional guest",
      ]),
      note: z.string().trim().min(5).max(2000),
      entitlements,
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireAdminClient, safeDbError } = await import("./server-guards.server");
    const db = await requireAdminClient(context);
    const email = data.email.toLowerCase();
    const { data: activation } = await db
      .from("gmf_activation")
      .select("ticketing_enabled")
      .single();
    if (!activation?.ticketing_enabled)
      throw new Error("Ticket issuance is disabled. No guest registration was created.");
    const { data: existing } = await db
      .from("gmf_registrations")
      .select("id,guest_roles")
      .eq("email", email)
      .maybeSingle();
    if (existing) {
      const { error } = await db
        .from("gmf_registrations")
        .update({ guest_roles: [...new Set([...existing.guest_roles, data.role])] })
        .eq("id", existing.id);
      if (error) throw new Error("Guest role could not be saved.");
      return { ok: true, existing: true };
    }
    const { data: row, error } = await db
      .from("gmf_registrations")
      .insert({
        email,
        name: data.name,
        organization: data.organization,
        category: "guest",
        guest_roles: [data.role],
        consent: true,
      })
      .select("id")
      .single();
    if (error || !row) throw new Error("Guest could not be saved.");
    const { error: re } = await db.rpc("gmf_review_registration", {
      p_id: row.id,
      p_admin: context.userId,
      p_action: "approve",
      p_note: data.note,
      p_entitlements: data.entitlements,
    });
    if (re)
      throw new Error(safeDbError(re, COMMERCIAL_DB_MESSAGES, "Guest could not be approved."));
    return { ok: true, existing: false };
  });

export const saveActivation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      flags: z.object({
        registration_enabled: z.boolean(),
        complimentary_enabled: z.boolean(),
        payments_enabled: z.boolean(),
        ticketing_enabled: z.boolean(),
        delegate_accounts_enabled: z.boolean(),
        business_connect_enabled: z.boolean(),
        exhibitor_portal_enabled: z.boolean(),
      }),
      gst: z.union([z.literal(0), z.literal(18)]),
      merchant: z.string().trim().max(200),
      gstin: z.string().trim().max(20),
      address: z.string().trim().max(1000),
      approval: z.literal("AUTHORIZE TEST ACTIVATION"),
    }),
  )
  .handler(async ({ context, data }) => {
    const { requireAdminClient, safeDbError } = await import("./server-guards.server");
    const db = await requireAdminClient(context);
    const { error } = await db.rpc("gmf_activation_update", {
      p_admin: context.userId,
      p_flags: data.flags,
      p_gst: data.gst,
      p_merchant: data.merchant,
      p_gstin: data.gstin,
      p_address: data.address,
      p_approval: data.approval,
    });
    if (error)
      throw new Error(
        safeDbError(error, COMMERCIAL_DB_MESSAGES, "Activation settings could not be saved."),
      );
    return { ok: true };
  });

export const authorizeTestUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ user_id: z.uuid(), remove: z.boolean() }))
  .handler(async ({ context, data }) => {
    const { requireAdminClient } = await import("./server-guards.server");
    const db = await requireAdminClient(context);
    const { error } = data.remove
      ? await db.from("gmf_test_users").delete().eq("user_id", data.user_id)
      : await db
          .from("gmf_test_users")
          .upsert({ user_id: data.user_id, authorized_by: context.userId });
    if (error) throw new Error("Test user authorization could not be saved.");
    return { ok: true };
  });
