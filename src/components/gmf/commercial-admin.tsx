import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  commercialAdmin,
  reviewRegistration,
  updateAccessPackage,
  updateSponsorshipEnquiry,
  allocateSponsorship,
  saveActivation,
  authorizeTestUser,
  addInstitutionalGuest,
} from "@/lib/commercial.functions";
import {
  accessBenefits,
  defaultEntitlements,
  entitlementKeys,
  sponsorshipBenefits,
  sponsorshipStatuses,
  gstBreakdown,
} from "@/lib/registration";
type Overview = Awaited<ReturnType<typeof commercialAdmin>>;
const activationLabels = {
  registration_enabled: "Registration applications",
  complimentary_enabled: "Complimentary applications",
  payments_enabled: "Test payment processing",
  ticketing_enabled: "Test ticket issuance",
  delegate_accounts_enabled: "Test delegate accounts",
  business_connect_enabled: "Test Business Connect",
  exhibitor_portal_enabled: "Test exhibitor portal",
} as const;
export function CommercialAdmin({ userId }: { userId: string }) {
  const load = useServerFn(commercialAdmin);
  const review = useServerFn(reviewRegistration);
  const packageSave = useServerFn(updateAccessPackage);
  const enquirySave = useServerFn(updateSponsorshipEnquiry);
  const allocate = useServerFn(allocateSponsorship);
  const activate = useServerFn(saveActivation);
  const testUser = useServerFn(authorizeTestUser);
  const guest = useServerFn(addInstitutionalGuest);
  const q = useQuery({
    queryKey: ["gmf-commercial-admin", userId],
    queryFn: () => load(),
    retry: false,
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  async function act(fn: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      await fn();
      await q.refetch();
      setSuccess("Saved securely.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save.");
    } finally {
      setBusy(false);
    }
  }
  if (q.isPending) return <p>Loading registration administration…</p>;
  if (q.error) return <p role="alert">{q.error.message}</p>;
  const d = q.data;
  return (
    <section className="gmfc-admin">
      <p className="eyebrow">REGISTRATION & SPONSORSHIP CONTROL</p>
      <h2>Prepared. Not activated.</h2>
      <p>
        All commercial services are inactive by default. This release supports authorized test users
        only. Publishing never activates these switches. Real emails and live payments cannot be
        enabled here.
      </p>
      <div className="gmfc-admin-stats">
        <strong>{d.inventory?.confirmed_count ?? 0} / 1,000 confirmed</strong>
        <strong>{d.inventory?.sponsorship_remaining ?? 0} / 2 sponsorships available</strong>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {success && <p role="status">{success}</p>}
      {d.activation && (
        <form
          className="gmfc-admin-section"
          key={d.activation.updated_at}
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const flags = Object.fromEntries(
              Object.keys(activationLabels).map((k) => [k, f.get(k) === "on"]),
            ) as { [K in keyof typeof activationLabels]: boolean };
            const approval = f.get("approval");
            if (approval !== "AUTHORIZE TEST ACTIVATION") {
              setError("Enter AUTHORIZE TEST ACTIVATION to save the test settings.");
              return;
            }
            act(() =>
              activate({
                data: {
                  flags,
                  gst: f.get("gst") === "18" ? 18 : 0,
                  merchant: String(f.get("merchant")),
                  gstin: String(f.get("gstin")),
                  address: String(f.get("address")),
                  approval,
                },
              }),
            );
          }}
        >
          <h3>Independent activation controls · Test Mode only</h3>
          <div className="gmfc-check-grid">
            {Object.entries(activationLabels).map(([k, label]) => (
              <label key={k}>
                <input
                  name={k}
                  type="checkbox"
                  defaultChecked={Boolean(d.activation?.[k as keyof typeof activationLabels])}
                />
                {label}
              </label>
            ))}
          </div>
          <div className="form-grid">
            <label>
              GST treatment
              <select name="gst" defaultValue={d.activation.gst_rate}>
                <option value="0">No GST applied</option>
                <option value="18">18% GST included in INR 1,000</option>
              </select>
            </label>
            <label>
              Legal merchant name
              <Input name="merchant" defaultValue={d.activation.merchant_name} maxLength={200} />
            </label>
            <label>
              Merchant GSTIN
              <Input name="gstin" defaultValue={d.activation.merchant_gstin} maxLength={20} />
            </label>
          </div>
          <label>
            Merchant address
            <Textarea
              name="address"
              defaultValue={d.activation.merchant_address}
              maxLength={1000}
            />
          </label>
          <p>
            18% inclusive breakdown: INR {(gstBreakdown(18).base / 100).toFixed(2)} base + INR{" "}
            {(gstBreakdown(18).gst / 100).toFixed(2)} GST = INR 1,000.00.
          </p>
          <p>
            Razorpay is not connected. Payments cannot be processed. Emails stay held; merchant and
            tax details must be legally reviewed.
          </p>
          <label>
            Explicit authorization
            <Input name="approval" required placeholder="AUTHORIZE TEST ACTIVATION" />
          </label>
          <Button type="submit" disabled={busy}>
            Save test activation settings
          </Button>
        </form>
      )}
      <form
        className="gmfc-admin-section inline-actions"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          act(() => testUser({ data: { user_id: String(f.get("user")), remove: false } }));
        }}
      >
        <h3>Authorized test users</h3>
        <Input
          name="user"
          required
          aria-label="Test user ID"
          placeholder="Verified test user UUID"
        />
        <Button disabled={busy}>Authorize test user</Button>
      </form>
      <ul>
        {d.testUsers.map((t) => (
          <li key={t.user_id}>
            {t.user_id}{" "}
            <Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => act(() => testUser({ data: { user_id: t.user_id, remove: true } }))}
            >
              Remove
            </Button>
          </li>
        ))}
      </ul>
      <h3>Category access packages</h3>
      <p>
        These defaults are applied only when administrators approve a registration. Workshops remain
        subject to availability and advance booking.
      </p>
      {d.packages.map((p) => (
        <form
          className="gmfc-admin-section"
          key={p.category + JSON.stringify(p.entitlements)}
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const category = p.category;
            if (
              ![
                "professional",
                "student",
                "research",
                "association",
                "guest",
                "sponsorship",
              ].includes(category)
            )
              return;
            act(() =>
              packageSave({
                data: {
                  category: category as
                    | "professional"
                    | "student"
                    | "research"
                    | "association"
                    | "guest"
                    | "sponsorship",
                  entitlements: entitlementKeys.filter((k) => f.get(k) === "on"),
                },
              }),
            );
          }}
        >
          <h4>{p.category}</h4>
          <Entitlements selected={p.entitlements} />
          <Button size="sm" variant="outline" disabled={busy}>
            Save access package
          </Button>
        </form>
      ))}
      <h3>Central registration inventory and waiting list</h3>
      <p>
        One record per verified email. Multiple guest roles and VIP entitlements do not create
        another participant. Pending records do not count as confirmed tickets.
      </p>
      {d.registrations.length === 0 && <p>No registration applications.</p>}
      {d.registrations.map((r) => (
        <form
          key={r.id + r.updated_at}
          className="gmfc-admin-section"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const action = f.get("action");
            if (
              action !== "approve" &&
              action !== "reject" &&
              action !== "cancel" &&
              action !== "waitlist" &&
              action !== "entitlements"
            )
              return;
            act(() =>
              review({
                data: {
                  id: r.id,
                  action,
                  note: String(f.get("note")),
                  entitlements: entitlementKeys.filter((k) => f.get(k) === "on"),
                },
              }),
            );
          }}
        >
          <h4>
            {r.name} · {r.category} · {r.status}
          </h4>
          <p>
            {r.organization} · {r.role} · {r.email}
          </p>
          <p>
            Payment: {r.payment_status} · Ticket: {r.ticket_ref ?? "Not issued"}
          </p>
          <label>
            Affiliation verification / review note
            <Textarea name="note" defaultValue={r.verification_note} maxLength={2000} />
          </label>
          <Entitlements
            selected={
              r.status === "confirmed"
                ? r.entitlements
                : (d.packages.find((p) => p.category === r.category)?.entitlements ??
                  defaultEntitlements)
            }
          />
          <label>
            Review action
            <select name="action">
              <option value="approve">Approve after verification</option>
              <option value="entitlements">Update confirmed entitlements</option>
              <option value="waitlist">Move to waiting list</option>
              <option value="reject">Reject</option>
              <option value="cancel">Cancel</option>
            </select>
          </label>
          <Button disabled={busy}>Save registration review</Button>
        </form>
      ))}
      <form
        className="gmfc-admin-section"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const role = f.get("role");
          if (
            role !== "speaker" &&
            role !== "organizer" &&
            role !== "co-organizer" &&
            role !== "exhibitor" &&
            role !== "sponsor" &&
            role !== "vip" &&
            role !== "institutional guest"
          )
            return;
          act(() =>
            guest({
              data: {
                name: String(f.get("name")),
                email: String(f.get("email")),
                organization: String(f.get("organization")),
                role,
                note: String(f.get("note")),
                entitlements: entitlementKeys.filter((k) => f.get(k) === "on"),
              },
            }),
          );
        }}
      >
        <h3>Record an authorized institutional guest</h3>
        <p>
          Use only verified, consented guest details. Confirmation is blocked while ticket issuance
          is disabled.
        </p>
        <div className="form-grid">
          <label>
            Name
            <Input name="name" required />
          </label>
          <label>
            Email
            <Input name="email" type="email" required />
          </label>
          <label>
            Institution
            <Input name="organization" required />
          </label>
          <label>
            Guest role
            <select name="role">
              {[
                "speaker",
                "organizer",
                "co-organizer",
                "exhibitor",
                "sponsor",
                "vip",
                "institutional guest",
              ].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Verification and consent note
          <Textarea name="note" required minLength={5} />
        </label>
        <Entitlements selected={defaultEntitlements} />
        <Button disabled={busy}>Record verified guest</Button>
      </form>
      <h3>Two exclusive sponsorship opportunities</h3>
      {d.slots.map((s) => (
        <SponsorSlot
          key={s.slot + JSON.stringify(s)}
          slot={s}
          enquiries={d.enquiries}
          busy={busy}
          save={(v) => act(() => allocate({ data: v }))}
        />
      ))}
      <h3>Private sponsorship pipeline</h3>
      {d.enquiries.length === 0 && <p>No sponsorship enquiries.</p>}
      {d.enquiries.map((e) => (
        <article className="gmfc-admin-section" key={e.id}>
          <p className="eyebrow">{e.reference}</p>
          <h4>
            {e.organization} · {e.country} · {e.sector}
          </h4>
          <p>
            {e.contact_name} · {e.position}
            <br />
            {e.email} · {e.phone}
          </p>
          <p>{e.website}</p>
          <p>{e.objectives}</p>
          <p>{e.requirements}</p>
          <label>
            Pipeline status
            <select
              aria-label={`Pipeline status for ${e.organization}`}
              value={e.status}
              disabled={busy}
              onChange={(v) => {
                const status = sponsorshipStatuses.find((s) => s === v.target.value);
                if (status) act(() => enquirySave({ data: { id: e.id, status } }));
              }}
            >
              {sponsorshipStatuses.map((s) => (
                <option key={s} value={s}>
                  {s.replaceAll("_", " ")}
                </option>
              ))}
            </select>
          </label>
        </article>
      ))}
    </section>
  );
}
function Entitlements({ selected }: { selected: string[] }) {
  return (
    <div className="gmfc-check-grid">
      {entitlementKeys.map((k) => (
        <label key={k}>
          <input name={k} type="checkbox" defaultChecked={selected.includes(k)} />
          {accessBenefits[k]}
        </label>
      ))}
    </div>
  );
}
function SponsorSlot({
  slot,
  enquiries,
  busy,
  save,
}: {
  slot: Overview["slots"][number];
  enquiries: Overview["enquiries"];
  busy: boolean;
  save: (v: Parameters<typeof allocateSponsorship>[0]["data"]) => void;
}) {
  return (
    <form
      className="gmfc-admin-section"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const status = f.get("status");
        if (
          status !== "available" &&
          status !== "reserved" &&
          status !== "contracted" &&
          status !== "closed"
        )
          return;
        save({
          slot: slot.slot,
          enquiry: String(f.get("enquiry")) || null,
          status,
          note: String(f.get("note")),
          benefits: sponsorshipBenefits.filter((_, i) => f.get(`benefit-${i}`) === "on"),
          booths: Number(f.get("booths")),
        });
      }}
    >
      <h4>
        Opportunity {slot.slot} · {slot.status}
      </h4>
      <div className="form-grid">
        <label>
          Enquiry
          <select name="enquiry" defaultValue={slot.enquiry_id ?? ""}>
            <option value="">Choose an enquiry</option>
            {enquiries.map((e) => (
              <option key={e.id} value={e.id}>
                {e.organization} · {e.reference}
              </option>
            ))}
          </select>
        </label>
        <label>
          Allocation status
          <select name="status" defaultValue={slot.status}>
            {["available", "reserved", "contracted", "closed"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Included booths
          <Input type="number" name="booths" min={0} max={7} defaultValue={slot.booth_count} />
        </label>
      </div>
      <label>
        Approved reservation / agreement note
        <Textarea name="note" defaultValue={slot.agreement_note} maxLength={2000} />
      </label>
      <div className="gmfc-check-grid">
        {sponsorshipBenefits.map((b, i) => (
          <label key={b}>
            <input
              type="checkbox"
              name={`benefit-${i}`}
              defaultChecked={slot.benefits.includes(b)}
            />
            {b}
          </label>
        ))}
      </div>
      <Button disabled={busy}>Save opportunity</Button>
      <p className="small-note">
        Both slots share the existing seven-booth sponsorship allocation within the event's 50-booth
        maximum. Releasing a slot requires selecting available.
      </p>
    </form>
  );
}
