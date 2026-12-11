import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  adminCheckInParticipant,
  adminDeletePartner,
  adminDeleteSession,
  adminDeleteSpeaker,
  adminExportCsv,
  adminPlatformOverview,
  adminReviewExhibitionApp,
  adminSaveExhibitionPackage,
  adminSavePartner,
  adminSaveSession,
  adminSaveSpeaker,
  adminSaveSponsorshipTier,
  adminSaveTicketCategory,
  adminUpdateSponsorPublic,
} from "@/lib/admin-platform.functions";
import {
  partnerCategories,
  programmeCategories,
  speakerCategories,
  type PartnerCategory,
  type ProgrammeCategory,
  type SpeakerCategory,
} from "@/lib/gmf-content";
import {
  formatInrFromMinor,
  type PassTierCode,
  type SponsorshipTierCode,
} from "@/lib/registration";
import type { ExhibitionPackageCode } from "@/lib/exhibitor";

import { downloadCsvFile } from "@/lib/csv";

export type PlatformOverviewData = Awaited<ReturnType<typeof adminPlatformOverview>>;

export function AdminOverviewPanel({
  data,
  onReload,
}: {
  data: PlatformOverviewData;
  onReload: () => Promise<unknown>;
}) {
  const checkIn = useServerFn(adminCheckInParticipant);
  const exportCsv = useServerFn(adminExportCsv);
  const [scanOut, setScanOut] = useState("");
  const [busy, setBusy] = useState(false);

  const s = data.stats;
  const maxTypeCount = Math.max(1, ...Object.values(s.registrationsByType));

  return (
    <div className="gmfc-admin">
      <div className="gmfc-admin-section">
        <p className="eyebrow">REAL-TIME DATABASE METRICS</p>
        <h2>Forum Operations Overview</h2>
        <div className="gmf-kpi-grid">
          {[
            ["Total Registrations", String(s.totalRegistrations)],
            ["Confirmed Participants", String(s.confirmedParticipants)],
            ["Actual Ticket Revenue", formatInrFromMinor(s.actualTicketRevenueMinor)],
            ["Confirmed Booths", String(s.confirmedExhibitionBookings)],
            ["Available Booths", String(s.availableBooths)],
            ["Actual Sponsorship Revenue", formatInrFromMinor(s.actualSponsorshipRevenueMinor)],
            ["Pending Payments", String(s.pendingPayments)],
            ["Abstract Submissions", String(s.abstractSubmissions)],
            ["Confirmed Speakers", String(s.confirmedSpeakers)],
            ["Scheduled B2B Meetings", String(s.scheduledB2bMeetings)],
            ["Checked-in Participants", String(s.checkedInParticipants)],
            ["Contact Enquiries", String(s.contactEnquiries)],
          ].map(([label, value]) => (
            <div key={label} className="gmf-kpi-card">
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className="gmfc-admin-section">
        <h3>Registrations by Ticket / Category</h3>
        {Object.keys(s.registrationsByType).length === 0 ? (
          <p className="small-note">No registrations recorded yet.</p>
        ) : (
          <div className="gmf-bar-chart" role="img" aria-label="Registrations by pass type">
            {Object.entries(s.registrationsByType).map(([label, count]) => (
              <div key={label} className="gmf-bar-row">
                <span>{label}</span>
                <div className="gmf-bar-track">
                  <div
                    className="gmf-bar-fill"
                    style={{ width: `${Math.round((count / maxTypeCount) * 100)}%` }}
                  />
                </div>
                <strong>{count}</strong>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="gmfc-admin-section">
        <h3>QR Code Check-In Desk</h3>
        <form
          className="inline-actions"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setScanOut("");
            const f = new FormData(e.currentTarget);
            try {
              const res = await checkIn({ data: { ticket_ref: String(f.get("ticket_ref")) } });
              setScanOut(
                res.alreadyCheckedIn
                  ? `Already checked in: ${res.name} (${res.organization})`
                  : `Checked in: ${res.name} (${res.organization})`,
              );
              await onReload();
            } catch (err) {
              setScanOut(err instanceof Error ? err.message : "Check-in failed.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <Input name="ticket_ref" required placeholder="GMF-IN-…" aria-label="Ticket reference" />
          <Button type="submit" disabled={busy}>
            Check in participant
          </Button>
        </form>
        {scanOut && (
          <p role="status" className="small-note">
            {scanOut}
          </p>
        )}
      </div>

      <div className="gmfc-admin-section">
        <h3>Authorized CSV Exports</h3>
        <div className="inline-actions">
          {(["registrations", "exhibitors", "sponsorships", "abstracts", "finance"] as const).map(
            (dataset) => (
              <Button
                key={dataset}
                variant="outline"
                size="sm"
                onClick={async () => {
                  const res = await exportCsv({ data: { dataset } });
                  downloadCsvFile(res.csv, res.filename);
                }}
              >
                Export {dataset} CSV
              </Button>
            ),
          )}
        </div>
      </div>
    </div>
  );
}

export function AdminContentPanel({
  data,
  onReload,
}: {
  data: PlatformOverviewData;
  onReload: () => Promise<unknown>;
}) {
  const savePartner = useServerFn(adminSavePartner);
  const delPartner = useServerFn(adminDeletePartner);
  const saveSpeaker = useServerFn(adminSaveSpeaker);
  const delSpeaker = useServerFn(adminDeleteSpeaker);
  const saveSession = useServerFn(adminSaveSession);
  const delSession = useServerFn(adminDeleteSession);

  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function run(fn: () => Promise<unknown>, successText: string) {
    setMsg("");
    setErr("");
    try {
      await fn();
      await onReload();
      setMsg(successText);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Action failed.");
    }
  }

  return (
    <div className="gmfc-admin">
      {msg && <p role="status">{msg}</p>}
      {err && (
        <p className="form-error" role="alert">
          {err}
        </p>
      )}

      <div className="gmfc-admin-section">
        <h3>Organising Partners (Draft &amp; Confirmed)</h3>
        <form
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const name = String(f.get("name"));
            const slug = name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, "");
            const form = e.currentTarget;
            run(async () => {
              await savePartner({
                data: {
                  name,
                  slug,
                  logo_url: String(f.get("logo_url") ?? ""),
                  description: String(f.get("description") ?? ""),
                  category: String(f.get("category")) as PartnerCategory,
                  website_url: String(f.get("website_url") ?? ""),
                  confirmation_status: String(f.get("confirmation_status")) as
                    "prospective" | "pending" | "confirmed" | "declined",
                  display_order: Number(f.get("display_order") ?? 100),
                  published: f.get("published") === "on",
                },
              });
              form.reset();
            }, "Partner saved.");
          }}
        >
          <Input name="name" required placeholder="Organisation name" />
          <select name="category" defaultValue="academic_partner">
            {Object.entries(partnerCategories).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <select name="confirmation_status" defaultValue="prospective">
            <option value="prospective">Prospective</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="declined">Declined</option>
          </select>
          <Input name="website_url" type="url" placeholder="Website URL (https://…)" />
          <Input name="logo_url" placeholder="Logo path or URL" />
          <Input name="display_order" type="number" defaultValue={100} />
          <Input name="description" placeholder="Short description" />
          <label>
            <input type="checkbox" name="published" /> Publish publicly (requires Confirmed)
          </label>
          <Button type="submit">Add Partner</Button>
        </form>
        <ul className="exp-admin-list">
          {data.partners.map((p) => (
            <li key={p.id}>
              <span>
                <strong>{p.name}</strong> · {p.category} · {p.confirmation_status} ·{" "}
                {p.published ? "Published" : "Private"}
              </span>
              <div className="inline-actions">
                {!p.published && p.confirmation_status === "confirmed" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      run(
                        () =>
                          savePartner({
                            data: {
                              id: p.id,
                              name: p.name,
                              slug: p.slug,
                              logo_url: p.logo_url,
                              description: p.description,
                              category: p.category as PartnerCategory,
                              website_url: p.website_url,
                              confirmation_status: "confirmed",
                              display_order: p.display_order,
                              published: true,
                            },
                          }),
                        "Partner published.",
                      )
                    }
                  >
                    Publish
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => run(() => delPartner({ data: { id: p.id } }), "Partner deleted.")}
                >
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="gmfc-admin-section">
        <h3>Speakers &amp; Panel Members</h3>
        <form
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const form = e.currentTarget;
            run(async () => {
              await saveSpeaker({
                data: {
                  full_name: String(f.get("full_name")),
                  designation: String(f.get("designation") ?? ""),
                  organization: String(f.get("organization") ?? ""),
                  country: String(f.get("country") ?? ""),
                  bio: String(f.get("bio") ?? ""),
                  photo_url: String(f.get("photo_url") ?? ""),
                  session_title: String(f.get("session_title") ?? ""),
                  session_details: String(f.get("session_details") ?? ""),
                  category: String(f.get("category")) as SpeakerCategory,
                  confirmation_status: String(f.get("confirmation_status")) as
                    "prospective" | "invited" | "confirmed" | "declined",
                  display_order: Number(f.get("display_order") ?? 100),
                  published: f.get("published") === "on",
                },
              });
              form.reset();
            }, "Speaker profile saved.");
          }}
        >
          <Input name="full_name" required placeholder="Full name" />
          <Input name="designation" placeholder="Designation" />
          <Input name="organization" placeholder="Organisation" />
          <Input name="country" placeholder="Country" />
          <select name="category" defaultValue="keynote">
            {Object.entries(speakerCategories).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <select name="confirmation_status" defaultValue="prospective">
            <option value="prospective">Prospective invitee</option>
            <option value="invited">Invited</option>
            <option value="confirmed">Confirmed</option>
            <option value="declined">Declined</option>
          </select>
          <Input name="photo_url" placeholder="Photo URL" />
          <Input name="session_title" placeholder="Session title" />
          <Input name="display_order" type="number" defaultValue={100} />
          <Textarea name="bio" placeholder="Speaker biography" rows={2} />
          <Textarea name="session_details" placeholder="Session details" rows={2} />
          <label>
            <input type="checkbox" name="published" /> Publish publicly (requires Confirmed)
          </label>
          <Button type="submit">Add Speaker</Button>
        </form>
        <ul className="exp-admin-list">
          {data.speakers.map((s) => (
            <li key={s.id}>
              <span>
                <strong>{s.full_name}</strong> · {s.organization} · {s.category} ·{" "}
                {s.confirmation_status} · {s.published ? "Published" : "Private"}
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => run(() => delSpeaker({ data: { id: s.id } }), "Speaker removed.")}
              >
                Delete
              </Button>
            </li>
          ))}
        </ul>
      </div>

      <div className="gmfc-admin-section">
        <h3>Conference Programme Sessions (15–16 Feb 2027)</h3>
        <form
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const form = e.currentTarget;
            run(async () => {
              await saveSession({
                data: {
                  day: Number(f.get("day")) === 2 ? 2 : 1,
                  start_time: String(f.get("start_time") ?? "TBA"),
                  end_time: String(f.get("end_time") ?? "TBA"),
                  title: String(f.get("title")),
                  category: String(f.get("category")) as ProgrammeCategory,
                  description: String(f.get("description") ?? ""),
                  room: String(f.get("room") ?? "To be announced"),
                  speaker_summary: String(f.get("speaker_summary") ?? "Programme to be announced"),
                  display_order: Number(f.get("display_order") ?? 100),
                  published: f.get("published") === "on",
                },
              });
              form.reset();
            }, "Session saved.");
          }}
        >
          <select name="day" defaultValue="1">
            <option value="1">Day 1 · 15 Feb 2027</option>
            <option value="2">Day 2 · 16 Feb 2027</option>
          </select>
          <select name="category" defaultValue="keynote">
            {Object.entries(programmeCategories).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <Input name="title" required placeholder="Session title" />
          <Input name="start_time" defaultValue="10:00" placeholder="Start time" />
          <Input name="end_time" defaultValue="11:00" placeholder="End time" />
          <Input name="room" defaultValue="To be announced" placeholder="Room / venue" />
          <Input name="speaker_summary" placeholder="Confirmed speaker summary" />
          <Input name="display_order" type="number" defaultValue={100} />
          <Textarea name="description" placeholder="Session description" rows={2} />
          <label>
            <input type="checkbox" name="published" /> Publish to public programme
          </label>
          <Button type="submit">Add Session</Button>
        </form>
        <ul className="exp-admin-list">
          {data.sessions.map((sess) => (
            <li key={sess.id}>
              <span>
                Day {sess.day} · {sess.start_time}–{sess.end_time} · <strong>{sess.title}</strong> (
                {sess.published ? "Published" : "Draft"})
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => run(() => delSession({ data: { id: sess.id } }), "Session deleted.")}
              >
                Delete
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function AdminCommercePanel({
  data,
  onReload,
}: {
  data: PlatformOverviewData;
  onReload: () => Promise<unknown>;
}) {
  const saveTicket = useServerFn(adminSaveTicketCategory);
  const saveExPkg = useServerFn(adminSaveExhibitionPackage);
  const reviewExApp = useServerFn(adminReviewExhibitionApp);
  const saveTier = useServerFn(adminSaveSponsorshipTier);
  const updateSponsorPublic = useServerFn(adminUpdateSponsorPublic);

  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [search, setSearch] = useState("");

  async function run(fn: () => Promise<unknown>, text: string) {
    setMsg("");
    setErr("");
    try {
      await fn();
      await onReload();
      setMsg(text);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Save failed.");
    }
  }

  const availableBooths = data.exhibitionBooths.filter((b) => b.status === "available");

  return (
    <div className="gmfc-admin">
      {msg && <p role="status">{msg}</p>}
      {err && (
        <p className="form-error" role="alert">
          {err}
        </p>
      )}

      <div className="gmfc-admin-section">
        <h3>Ticket Categories (Editable Pricing &amp; Activation)</h3>
        {data.ticketCategories.map((t) => (
          <form
            key={t.code}
            className="inline-actions"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              run(
                () =>
                  saveTicket({
                    data: {
                      code: t.code as PassTierCode,
                      name: String(f.get("name")),
                      price_minor: Math.round(Number(f.get("price_inr")) * 100),
                      duration_label: String(f.get("duration_label")),
                      benefits: String(f.get("benefits"))
                        .split(",")
                        .map((x) => x.trim())
                        .filter(Boolean),
                      description: t.description,
                      active: f.get("active") === "on",
                    },
                  }),
                `Updated ${t.name}.`,
              );
            }}
          >
            <strong>{t.code}</strong>
            <Input name="name" defaultValue={t.name} />
            <Input name="price_inr" type="number" defaultValue={t.price_minor / 100} />
            <Input name="duration_label" defaultValue={t.duration_label} />
            <Input name="benefits" defaultValue={t.benefits.join(", ")} />
            <label>
              <input type="checkbox" name="active" defaultChecked={t.active} /> Active
            </label>
            <Button size="sm" type="submit">
              Save
            </Button>
          </form>
        ))}
      </div>

      <div className="gmfc-admin-section">
        <h3>Private Exhibition Inventory &amp; Packages</h3>
        {(() => {
          const targetCapacity = data.eventSettings?.target_booths ?? 50;
          const plannedTotal = data.exhibitionPackages.reduce(
            (sum, pkg) => sum + pkg.allocated_count,
            0,
          );
          const unallocated = Math.max(0, targetCapacity - plannedTotal);
          const liveAvailableTotal = data.exhibitionBooths.filter(
            (b) => b.status === "available",
          ).length;
          return (
            <div className="gmf-kpi-grid">
              <div className="gmf-kpi-card">
                <p className="eyebrow">TARGET CAPACITY</p>
                <strong>{targetCapacity} booths</strong>
                <small>Restricted private allocation metrics</small>
              </div>
              <div className="gmf-kpi-card">
                <p className="eyebrow">PLANNED ALLOCATION</p>
                <strong>{plannedTotal} booths</strong>
                <small>{unallocated} unallocated pending confirmation</small>
              </div>
              <div className="gmf-kpi-card">
                <p className="eyebrow">VERIFIED DB AVAILABILITY</p>
                <strong>{liveAvailableTotal} available</strong>
                <small>Out of {data.exhibitionBooths.length} seeded exhibition booths</small>
              </div>
            </div>
          );
        })()}
        {data.exhibitionPackages.map((p) => {
          const pkgBooths = data.exhibitionBooths.filter((b) => b.package_code === p.code);
          const dbAvailable = pkgBooths.filter((b) => b.status === "available").length;
          const dbBooked = pkgBooths.filter(
            (b) => b.status === "assigned" || b.status === "reserved",
          ).length;
          const approvedAppCount = data.exhibitionApplications
            .filter((a) => a.package_code === p.code && a.status === "approved")
            .reduce((sum, a) => sum + a.booth_count, 0);
          return (
            <div key={p.code} className="gmfc-admin-pkg-row">
              <p className="small-note">
                <strong>{p.name}</strong> ({p.dimensions}) · Planned allocation:{" "}
                <strong>{p.allocated_count}</strong> booths · DB booths seeded:{" "}
                <strong>{pkgBooths.length}</strong> · Assigned/Booked:{" "}
                <strong>{Math.max(dbBooked, approvedAppCount)}</strong> · Live available:{" "}
                <strong>{dbAvailable}</strong>
              </p>
              <form
                className="inline-actions"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  run(
                    () =>
                      saveExPkg({
                        data: {
                          code: p.code as ExhibitionPackageCode,
                          name: String(f.get("name")),
                          dimensions: String(f.get("dimensions")),
                          price_minor: Math.round(Number(f.get("price_inr")) * 100),
                          allocated_count: Number(f.get("allocated_count")),
                          active: f.get("active") === "on",
                        },
                      }),
                    `Updated ${p.name} booth tier.`,
                  );
                }}
              >
                <strong>{p.code}</strong>
                <Input name="name" defaultValue={p.name} aria-label="Category name" />
                <Input name="dimensions" defaultValue={p.dimensions} aria-label="Dimensions" />
                <Input
                  name="price_inr"
                  type="number"
                  defaultValue={p.price_minor / 100}
                  aria-label="Price in INR"
                />
                <Input
                  name="allocated_count"
                  type="number"
                  min={0}
                  max={50}
                  defaultValue={p.allocated_count}
                  aria-label="Allocated booth count"
                />
                <label>
                  <input type="checkbox" name="active" defaultChecked={p.active} /> Active
                </label>
                <Button size="sm" type="submit">
                  Save
                </Button>
              </form>
            </div>
          );
        })}
      </div>

      <div className="gmfc-admin-section">
        <h3>
          Exhibition Applications &amp; Booth Assignment ({data.exhibitionApplications.length})
        </h3>
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search exhibition applications by company or reference…"
        />
        {data.exhibitionApplications
          .filter(
            (a) =>
              !search ||
              a.company_name.toLowerCase().includes(search.toLowerCase()) ||
              a.reference.toLowerCase().includes(search.toLowerCase()),
          )
          .map((a) => (
            <form
              key={a.id + a.updated_at}
              className="gmfc-admin-section"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                run(
                  () =>
                    reviewExApp({
                      data: {
                        application_id: a.id,
                        booth_id: String(f.get("booth_id")) || null,
                        status: String(f.get("status")) as
                          "submitted" | "under_review" | "approved" | "rejected" | "cancelled",
                        payment_status: String(f.get("payment_status")) as
                          "unpaid" | "pending" | "verified",
                        note: String(f.get("note") ?? ""),
                      },
                    }),
                  `Saved ${a.reference}.`,
                );
              }}
            >
              <h4>
                {a.reference} · {a.company_name} ({a.package_code} × {a.booth_count})
              </h4>
              <p>
                {a.contact_name} · {a.email} · {a.phone} · {a.country}
              </p>
              <div className="form-grid">
                <select name="booth_id" defaultValue={a.assigned_booth_id ?? ""}>
                  <option value="">Select booth</option>
                  {a.assigned_booth_id && (
                    <option value={a.assigned_booth_id}>Keep currently assigned booth</option>
                  )}
                  {availableBooths.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.booth_code} ({b.package_code} · {b.dimensions})
                    </option>
                  ))}
                </select>
                <select name="status" defaultValue={a.status}>
                  {["submitted", "under_review", "approved", "rejected", "cancelled"].map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <select name="payment_status" defaultValue={a.payment_status}>
                  {["unpaid", "pending", "verified"].map((ps) => (
                    <option key={ps} value={ps}>
                      {ps}
                    </option>
                  ))}
                </select>
                <Input name="note" defaultValue={a.admin_note} placeholder="Admin note" />
              </div>
              <Button size="sm" type="submit">
                Save decision
              </Button>
            </form>
          ))}
      </div>

      <div className="gmfc-admin-section">
        <h3>Sponsorship Tiers &amp; Confirmed Sponsor Logos</h3>
        {data.sponsorshipTiers.map((t) => (
          <form
            key={t.code}
            className="inline-actions"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              run(
                () =>
                  saveTier({
                    data: {
                      code: t.code as SponsorshipTierCode,
                      name: String(f.get("name")),
                      price_minor: Math.round(Number(f.get("price_inr")) * 100),
                      benefits: String(f.get("benefits"))
                        .split(",")
                        .map((x) => x.trim())
                        .filter(Boolean),
                      brochure_url: String(f.get("brochure_url") ?? ""),
                      published: f.get("published") === "on",
                    },
                  }),
                `Saved ${t.name}.`,
              );
            }}
          >
            <strong>{t.code}</strong>
            <Input name="name" defaultValue={t.name} />
            <Input name="price_inr" type="number" defaultValue={t.price_minor / 100} />
            <Input
              name="benefits"
              defaultValue={t.benefits.join(", ")}
              placeholder="Benefits CSV"
            />
            <Input name="brochure_url" defaultValue={t.brochure_url} placeholder="Brochure URL" />
            <label>
              <input type="checkbox" name="published" defaultChecked={t.published} /> Published
            </label>
            <Button size="sm" type="submit">
              Save
            </Button>
          </form>
        ))}

        {data.sponsorshipEnquiries.map((sp) => (
          <form
            key={sp.id}
            className="inline-actions"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              run(
                () =>
                  updateSponsorPublic({
                    data: {
                      id: sp.id,
                      payment_status: String(f.get("payment_status")) as
                        "unpaid" | "pending" | "verified",
                      amount_minor: Math.round(Number(f.get("amount_inr")) * 100),
                      confirmed_logo_url: String(f.get("logo") ?? ""),
                      public_approved: f.get("public_approved") === "on",
                    },
                  }),
                `Updated sponsor ${sp.organization}.`,
              );
            }}
          >
            <span>
              <strong>{sp.organization}</strong> ({sp.status})
            </span>
            <select name="payment_status" defaultValue={sp.payment_status}>
              <option value="unpaid">unpaid</option>
              <option value="pending">pending</option>
              <option value="verified">verified</option>
            </select>
            <Input name="amount_inr" type="number" defaultValue={sp.amount_minor / 100} />
            <Input
              name="logo"
              defaultValue={sp.confirmed_logo_url}
              placeholder="Confirmed logo URL"
            />
            <label>
              <input type="checkbox" name="public_approved" defaultChecked={sp.public_approved} />{" "}
              Publish logo (Contracted only)
            </label>
            <Button size="sm" type="submit">
              Save
            </Button>
          </form>
        ))}
      </div>
    </div>
  );
}
