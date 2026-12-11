import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, Check, Globe2, LogOut, Printer, ShieldCheck } from "lucide-react";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import { inventoryOptions } from "@/lib/commercial-queries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  applyRegistration,
  createRegistrationOrder,
  myRegistration,
  testDelegateAccess,
  verifyRegistrationPayment,
} from "@/lib/commercial.functions";
import { myTicketDocuments } from "@/lib/ticket-documents.functions";
import {
  registrationCategories,
  categoryNames,
  registrationSchema,
  accessBenefits,
  canAccessBusinessConnect,
  passTierCodes,
  type RegistrationCategory,
  type PassTierCode,
} from "@/lib/registration";

const passLabelByCode: Record<PassTierCode, string> = {
  visitor: "Visitor Pass (One-day access)",
  silver: "Silver Pass (Two-day access)",
  gold: "Gold Pass (Two-day access + workshops & panels)",
  platinum: "Platinum Pass (Two-day executive + VIP access)",
  complimentary: "Complimentary (Students, Colleges & R&D)",
};

export function DelegateAccount({
  initialCategory = "professional",
  dashboard = false,
}: {
  initialCategory?: RegistrationCategory;
  dashboard?: boolean;
}) {
  const [userId, setUserId] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const checkAccess = useServerFn(testDelegateAccess);
  const inventory = useQuery(inventoryOptions);
  const access = useQuery({
    queryKey: ["gmf-test-delegate-access", userId],
    queryFn: () => checkAccess(),
    enabled: Boolean(userId),
    retry: false,
  });
  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setChecking(false);
      return;
    }
    let alive = true;
    supabase.auth.getUser().then(({ data }) => {
      if (alive) {
        setUserId(data.user?.id ?? null);
        setChecking(false);
      }
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
    });
    return () => {
      alive = false;
      data.subscription.unsubscribe();
    };
  }, []);
  const activation = inventory.data?.activation as
    { delegate_accounts_enabled?: boolean } | null | undefined;
  if (checking || (userId && access.isPending)) return <p role="status">Checking your account…</p>;
  if (!userId) {
    if (activation?.delegate_accounts_enabled) return <DelegateSignIn />;
    return (
      <div className="gmfc-opening">
        <h2>Registration Opening Soon</h2>
        <p>
          Registration applications, ticket purchases and public delegate accounts remain disabled
          until explicit organizer authorization.
        </p>
        <Button disabled>Registration Opening Soon</Button>
      </div>
    );
  }
  if (!access.data?.allowed)
    return (
      <div className="gmfc-opening">
        <h2>Registration Opening Soon</h2>
        <p>
          Registration applications, ticket purchases and public delegate accounts remain disabled
          until explicit organizer authorization.
        </p>
        <Button disabled>Registration Opening Soon</Button>
      </div>
    );
  return (
    <RegistrationAccount
      key={userId}
      userId={userId}
      initialCategory={initialCategory}
      dashboard={dashboard}
    />
  );
}
function DelegateSignIn() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function signInWithGoogle() {
    setBusy(true);
    setError("");
    try {
      const { error: err } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin + "/registration" },
      });
      if (err) setError(err.message);
    } catch {
      setError("Sign in could not be completed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="gmfc-signin">
      <p className="eyebrow">
        <ShieldCheck size={16} /> VERIFIED PARTICIPANT ACCOUNT
      </p>
      <h2>Your registration starts here.</h2>
      <p>
        Sign in to submit an application and follow its approval. Signing in does not confirm
        attendance or activate private networking.
      </p>
      <div className="inline-actions">
        <Button disabled={busy} onClick={signInWithGoogle} variant="outline">
          <Globe2 /> Continue with Google
        </Button>
      </div>
      <details>
        <summary>Sign in with an existing email account</summary>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            const f = new FormData(e.currentTarget);
            const { error: err } = await supabase.auth.signInWithPassword({
              email: String(f.get("email")),
              password: String(f.get("password")),
            });
            if (err) setError(err.message);
            setBusy(false);
          }}
        >
          <label>
            Email
            <Input type="email" name="email" required autoComplete="username" />
          </label>
          <label>
            Password
            <Input type="password" name="password" required autoComplete="current-password" />
          </label>
          <Button disabled={busy} type="submit">
            Sign in
          </Button>
        </form>
      </details>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
    </div>
  );
}
function RegistrationAccount({
  userId,
  initialCategory,
  dashboard,
}: {
  userId: string;
  initialCategory: RegistrationCategory;
  dashboard: boolean;
}) {
  const load = useServerFn(myRegistration);
  const submit = useServerFn(applyRegistration);
  const initOrder = useServerFn(createRegistrationOrder);
  const verifyPay = useServerFn(verifyRegistrationPayment);
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["gmf-my-registration", userId],
    queryFn: () => load(),
    retry: false,
  });
  const [category, setCategory] = useState<RegistrationCategory>(initialCategory);
  const [passCode, setPassCode] = useState<PassTierCode>("silver");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => setCategory(initialCategory), [initialCategory]);
  if (q.isPending) return <p role="status">Loading your registration…</p>;
  if (q.error)
    return (
      <p className="form-error" role="alert">
        {q.error.message}
      </p>
    );
  const r = q.data;
  return (
    <div className="gmfc-account">
      <div className="gmfc-account-heading">
        <p className="eyebrow">YOUR DELEGATE ACCOUNT</p>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Sign out"
          title="Sign out"
          onClick={async () => {
            await supabase.auth.signOut();
            qc.clear();
          }}
        >
          <LogOut />
        </Button>
      </div>
      {r ? (
        <>
          <h2>
            {r.status === "confirmed"
              ? "Your place is confirmed."
              : r.status === "waitlisted"
                ? "You are on the waiting list."
                : r.status === "payment_pending"
                  ? "Awaiting approved checkout."
                  : r.status === "pending"
                    ? "Your affiliation is under review."
                    : r.status === "rejected"
                      ? "Your application was not approved."
                      : "Your registration is cancelled."}
          </h2>
          <p>
            {r.name} · {r.organization}
          </p>
          <p>
            {r.category in categoryNames
              ? categoryNames[r.category as RegistrationCategory]
              : r.category === "exhibitor"
                ? "Exhibitor Representative"
                : "Institutional guest"}{" "}
            · {r.status.replaceAll("_", " ")}
          </p>
          {r.status === "pending" && (
            <p>
              Complimentary access will be granted only after the team verifies your affiliation.
              You may be asked for appropriate supporting proof; do not submit sensitive documents
              here.
            </p>
          )}
          {r.status === "payment_pending" && (
            <div className="gmfc-order-box">
              <p>
                Approved registration awaiting payment activation. Online checkout activates once
                public ticketing opens.
              </p>
              <Button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  setError("");
                  try {
                    const order = await initOrder({ data: { registration_id: r.id } });
                    const rzpCtor = (
                      window as unknown as {
                        Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
                      }
                    ).Razorpay;
                    if (!rzpCtor) {
                      setError(
                        `Order ${order.id} initialized, but Razorpay Checkout JS is not loaded on this page.`,
                      );
                      return;
                    }
                    const rzp = new rzpCtor({
                      key: order.keyId,
                      amount: order.amount,
                      currency: order.currency,
                      order_id: order.id,
                      name: "Global Microgravity Forum India 2027",
                      handler: async (resp: {
                        razorpay_order_id: string;
                        razorpay_payment_id: string;
                        razorpay_signature: string;
                      }) => {
                        await verifyPay({
                          data: {
                            registration_id: r.id,
                            razorpay_order_id: resp.razorpay_order_id,
                            razorpay_payment_id: resp.razorpay_payment_id,
                            razorpay_signature: resp.razorpay_signature,
                          },
                        });
                        await qc.invalidateQueries({ queryKey: ["gmf-my-registration", userId] });
                      },
                    });
                    rzp.open();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : "Payment could not be started.");
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                Proceed to Razorpay Checkout
              </Button>
            </div>
          )}
          {r.status === "waitlisted" && (
            <p>
              Your registration is currently on the waiting list. The team will notify you should a
              confirmed conference place open.
            </p>
          )}
          {r.status === "confirmed" && (
            <section className="gmfc-ticket" aria-label="Digital event ticket">
              <p className="eyebrow">GLOBAL MICROGRAVITY FORUM INDIA 2027</p>
              <h3>Digital Event Ticket</h3>
              <strong>{r.ticket_ref}</strong>
              <TicketDocument registrationId={r.id} userId={userId} />
              <p>
                {r.name}
                <br />
                15-16 February 2027
                <br />
                Cambridge Institute of Technology, Bengaluru
              </p>
              <ul>
                {r.entitlements.map((k) => (
                  <li key={k}>{accessBenefits[k as keyof typeof accessBenefits] ?? k}</li>
                ))}
              </ul>
              <p className="small-note">
                Workshops require availability and advance booking. Food and beverages are purchased
                separately. VIP access applies only if listed above.
              </p>
              <Button variant="outline" onClick={() => window.print()}>
                <Printer /> Print ticket
              </Button>
            </section>
          )}
          {canAccessBusinessConnect(r) && (
            <Button asChild>
              <Link to="/business-connect">
                Open GMF Business Connect <ArrowUpRight />
              </Link>
            </Button>
          )}
          <Button variant="outline" onClick={() => q.refetch()}>
            Refresh status
          </Button>
          {!dashboard && (
            <Link to="/delegate" className="text-link">
              My delegate dashboard <ArrowUpRight />
            </Link>
          )}
        </>
      ) : dashboard ? (
        <>
          <h2>No registration submitted yet.</h2>
          <Button asChild>
            <Link to="/registration">
              Apply for GMF India <ArrowUpRight />
            </Link>
          </Button>
        </>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setError("");
            const f = new FormData(e.currentTarget);
            const parsed = registrationSchema.safeParse({
              name: f.get("name"),
              organization: f.get("organization"),
              role: f.get("role"),
              category,
              consent: f.get("consent") === "on",
            });
            if (!parsed.success) {
              setError(parsed.error.issues.map((i) => i.message).join(" "));
              return;
            }
            const phone = String(f.get("phone") ?? "").trim();
            const country = String(f.get("country") ?? "").trim();
            setBusy(true);
            try {
              await submit({
                data: {
                  ...parsed.data,
                  phone,
                  country,
                  pass_code:
                    category === "student" || category === "research" ? "complimentary" : passCode,
                },
              });
              await qc.invalidateQueries({ queryKey: ["gmf-my-registration", userId] });
            } catch (e) {
              setError(e instanceof Error ? e.message : "Application could not be saved.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <h2>Apply for your registration.</h2>
          <div className="form-grid">
            <label>
              Participant category
              <select
                value={category}
                onChange={(e) => {
                  const v = registrationCategories.find((k) => k === e.target.value);
                  if (v) setCategory(v);
                }}
              >
                {registrationCategories.map((k) => (
                  <option key={k} value={k}>
                    {categoryNames[k]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Selected pass
              <select
                value={
                  category === "student" || category === "research" ? "complimentary" : passCode
                }
                disabled={category === "student" || category === "research"}
                onChange={(e) => {
                  const p = passTierCodes.find((k) => k === e.target.value);
                  if (p) setPassCode(p);
                }}
              >
                {passTierCodes
                  .filter((code) => code !== "complimentary")
                  .map((code) => (
                    <option key={code} value={code}>
                      {passLabelByCode[code]}
                    </option>
                  ))}
              </select>
            </label>
          </div>
          <div className="form-grid">
            <label>
              Full name
              <Input name="name" required minLength={2} maxLength={100} autoComplete="name" />
            </label>
            <label>
              Phone number
              <Input
                name="phone"
                type="tel"
                required
                minLength={5}
                maxLength={40}
                autoComplete="tel"
              />
            </label>
            <label>
              Country
              <Input
                name="country"
                required
                minLength={2}
                maxLength={80}
                autoComplete="country-name"
              />
            </label>
            <label>
              {category === "student"
                ? "Academic institution"
                : category === "association"
                  ? "Association name"
                  : category === "research"
                    ? "Research institution"
                    : "Organization"}
              <Input
                name="organization"
                required
                minLength={2}
                maxLength={160}
                autoComplete="organization"
              />
            </label>
            <label>
              {category === "association"
                ? "Official role / authorization"
                : category === "student"
                  ? "Course / student role (optional)"
                  : "Designation"}
              <Input
                name="role"
                required={category === "research" || category === "association"}
                maxLength={120}
              />
            </label>
          </div>
          <p className="gmfc-order-summary">
            <strong>Selected category:</strong>{" "}
            {category === "student" || category === "research"
              ? "Complimentary institutional pathway (affiliation verification required)."
              : passLabelByCode[passCode]}
          </p>
          <label className="consent-row">
            <input name="consent" type="checkbox" required />
            <span>
              I consent to the team storing these details for eligibility verification and event
              registration. <Link to="/privacy">Privacy notice</Link>.
            </span>
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" disabled={busy}>
            {busy ? "Submitting…" : "Submit registration application"}
            <Check />
          </Button>
          <p className="small-note">
            An application alone does not grant a ticket or private participant access.
          </p>
        </form>
      )}
    </div>
  );
}

function TicketDocument({ registrationId, userId }: { registrationId: string; userId: string }) {
  const get = useServerFn(myTicketDocuments);
  const q = useQuery({
    queryKey: ["gmf-ticket-documents", userId, registrationId],
    queryFn: () => get({ data: { registration_id: registrationId } }),
    retry: false,
  });
  if (q.isPending) return <p>Preparing approved ticket documents…</p>;
  if (q.error) return <p role="alert">{q.error.message}</p>;
  return (
    <div>
      <img src={q.data.qr} alt="Unique QR code for this event ticket" width={240} height={240} />
      {q.data.invoice && (
        <section>
          <h3>Test invoice and receipt</h3>
          <p>{q.data.invoice.label}</p>
          <strong>{q.data.invoice.invoiceReference}</strong>
          <p>
            {q.data.invoice.merchant.name}
            <br />
            {q.data.invoice.merchant.address}
            <br />
            GSTIN: {q.data.invoice.merchant.gstin || "Not applicable"}
          </p>
          <p>
            Base: INR {(q.data.invoice.baseMinor / 100).toFixed(2)}
            <br />
            GST: INR {(q.data.invoice.gstMinor / 100).toFixed(2)}
            <br />
            Total paid: INR {(q.data.invoice.totalMinor / 100).toFixed(2)}
          </p>
          <p>Payment: {q.data.invoice.paymentReference}</p>
        </section>
      )}
    </div>
  );
}
