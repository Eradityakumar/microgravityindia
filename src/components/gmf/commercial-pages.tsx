import { ExhibitorPortal } from "./exhibitor-portal";
import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, Check, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { media } from "@/lib/india-public";
import { inventoryOptions } from "@/lib/commercial-queries";
import { publicPlatformOptions } from "@/lib/public-queries";
import {
  accessBenefits,
  sponsorshipBenefits,
  extendedSponsorshipSchema,
  sponsorshipTierCodes,
  passTierCodes,
  formatInrFromMinor,
  type PassTierCode,
  type SponsorshipTierCode,
} from "@/lib/registration";
import { submitSponsorship } from "@/lib/commercial.functions";
import { submitInterest } from "@/lib/interest.functions";
import { interestSchema } from "@/lib/interest-schema";
import { DelegateAccount } from "./delegate-account";

export function RegistrationSummary() {
  return (
    <section className="gmfc-registration-band">
      <div className="container gmfc-registration-intro">
        <div>
          <p className="eyebrow">PARTICIPATE IN GMF INDIA 2027</p>
          <h2>
            One shared frontier.
            <br />
            Two event days.
          </h2>
          <p>
            Join international delegates, researchers, aerospace executives, investors, and
            institutional delegations across two days of conference sessions and technology
            exhibition in Bengaluru.
          </p>
          <Button asChild variant="outline">
            <Link to="/registration">
              Register Your Interest <ArrowUpRight />
            </Link>
          </Button>
        </div>
        <div className="gmfc-price">
          <span>PASS CATEGORIES</span>
          <strong>Visitor · Silver · Gold · Platinum</strong>
          <p>15–16 February 2027 · Bengaluru</p>
          <small>
            Complimentary access pathways available for eligible students, colleges, and research
            organisations.
          </small>
        </div>
      </div>
    </section>
  );
}

export function SponsorshipSummary({ home = false }: { home?: boolean }) {
  return (
    <section className={`gmfc-sponsorship-band${home ? " gmfc-sponsorship-home" : ""}`}>
      <div className="container gmfc-sponsorship-layout">
        <div>
          <p className="eyebrow">STRATEGIC SPONSORSHIP</p>
          <h2>Become Part of the Next Frontier.</h2>
          <h3>Institutional visibility across global microgravity science and space industry.</h3>
          <p>
            Position your organization at the intersection of science, space, biotechnology,
            pharmaceuticals, advanced manufacturing, defence, security, dual-use technologies and
            international investment.
          </p>
          <div className="inline-actions">
            <Button asChild variant="hero">
              <Link to="/sponsorship" hash="proposal">
                Become a Sponsor <ArrowUpRight />
              </Link>
            </Button>
            <Button asChild variant="heroOutline">
              <Link to="/sponsorship" hash="discussion">
                Request Sponsorship Details <ArrowUpRight />
              </Link>
            </Button>
          </div>
        </div>
        <div className="gmfc-sponsor-count">
          <strong>07</strong>
          <span>TOTAL SPONSORSHIP OPPORTUNITIES</span>
          <p>1 Platinum · 2 Gold · 2 Silver · 2 Associate Sponsorship slots.</p>
        </div>
      </div>
    </section>
  );
}

function Cover({ title, intro, label }: { title: string; intro: string; label: string }) {
  return (
    <section className="editorial-cover gmfc-cover">
      <img
        src={media.orbit}
        alt="Earth's atmosphere seen from the International Space Station"
        fetchPriority="high"
      />
      <div className="editorial-cover-shade" />
      <div className="container">
        <Link to="/" className="breadcrumb">
          GMF INDIA 2027 <ArrowUpRight size={12} /> {label}
        </Link>
        <p className="eyebrow">{label.toUpperCase()}</p>
        <h1>{title}</h1>
        <p>{intro}</p>
      </div>
    </section>
  );
}

export function RegistrationPage() {
  const { data } = useSuspenseQuery(inventoryOptions);
  const { data: platform } = useSuspenseQuery(publicPlatformOptions);
  const passes = platform.ticketCategories;
  const [selectedPass, setSelectedPass] = useState<PassTierCode>("silver");
  const nameInputRef = useRef<HTMLInputElement>(null);

  const activation = data.activation as { registration_enabled?: boolean } | null | undefined;
  const registrationOpen = activation?.registration_enabled === true;

  function choosePassForInterest(code: PassTierCode) {
    setSelectedPass(code);
    const el = document.getElementById("register-interest");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => nameInputRef.current?.focus({ preventScroll: true }), 250);
  }

  return (
    <main className="gmfc">
      <Cover
        label="Registration"
        title="Your Gateway to the Global Microgravity Economy."
        intro="Join an international gathering of scientists, researchers, industry leaders, defence and aerospace professionals, technology innovators and investors in Bengaluru."
      />
      <section className="container gmfc-registration-editorial">
        <div className="gmfc-registration-intro">
          <div>
            <p className="eyebrow">15–16 FEBRUARY 2027 · BENGALURU</p>
            <h2>
              Delegate pass categories &amp;
              <br />
              academic participation.
            </h2>
            <p>
              Choose the delegate pass category aligned with your participation goals and register
              your interest to receive official updates when public ticketing opens. Complimentary
              pathways are available for verified students, colleges, and research organisations.
            </p>
          </div>
          <div className="gmfc-price">
            <span>DELEGATE ACCESS</span>
            <strong>Four Pass Tiers</strong>
            <p>Visitor · Silver · Gold · Platinum</p>
            <small>
              Online payment collection remains disabled until official registration launches.
            </small>
          </div>
        </div>

        <div className="gmf-pass-ticker" aria-label="Delegate pass pricing ticker">
          <div className="gmf-pass-ticker-track">
            {[0, 1].map((loop) => (
              <div key={loop} className="gmf-pass-ticker-group" aria-hidden={loop === 1}>
                {passes.map((t) => (
                  <span key={`${loop}-${t.code}`} className="gmf-pass-ticker-item">
                    <span>{t.name}</span>
                    <strong>{formatInrFromMinor(t.price_minor)}</strong>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="gmf-pass-cards" aria-label="Delegate pass categories">
          {passes.map((t) => {
            const isSelected = selectedPass === t.code;
            const formattedPrice = formatInrFromMinor(t.price_minor);
            return (
              <article
                key={t.code}
                className={`gmf-pass-card gmf-pass-card--${t.code}${isSelected ? " is-selected" : ""}`}
              >
                <div className="gmf-pass-card-bar" aria-hidden="true" />
                <p className="eyebrow">{t.duration_label.toUpperCase()}</p>
                <h3>{t.name}</h3>
                <p className="gmf-pass-price">
                  <strong>{formattedPrice}</strong>
                </p>
                <p className="gmf-pass-desc">{t.description}</p>
                <ul className="gmf-pass-benefits">
                  {t.benefits.map((b) => (
                    <li key={b}>
                      <Check size={15} aria-hidden="true" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  type="button"
                  variant={isSelected ? "default" : "outline"}
                  onClick={() => choosePassForInterest(t.code)}
                >
                  Register Your Interest <ArrowUpRight />
                </Button>
              </article>
            );
          })}
        </div>

        <div className="gmfc-benefits">
          <div>
            <p className="eyebrow">DELEGATE EXPERIENCE</p>
            <h2>
              Science. Industry.
              <br />
              Meaningful connections.
            </h2>
          </div>
          <div>
            <ul>
              {Object.entries(accessBenefits)
                .filter(([k]) => k !== "vip")
                .map(([k, v]) => (
                  <li key={k}>
                    <Check size={17} />
                    {v}
                  </li>
                ))}
            </ul>
            <p className="small-note">
              Eligible students, colleges, and research institutions may request complimentary
              participation credentials subject to affiliation verification.
            </p>
          </div>
        </div>

        <div className="gmfc-availability">
          <ShieldCheck />
          <span>
            {registrationOpen
              ? "Delegate registration is open for approved credentials."
              : "Registration Interest Open — online ticket payments are not yet active."}
          </span>
        </div>

        <section id="register-interest" className="gmfc-application">
          <RegistrationInterestForm
            passes={passes}
            selectedPass={selectedPass}
            onSelectPass={setSelectedPass}
            nameInputRef={nameInputRef}
          />
        </section>

        {registrationOpen && (
          <section id="application" className="gmfc-application">
            <DelegateAccount />
          </section>
        )}
      </section>
    </main>
  );
}

function RegistrationInterestForm({
  passes,
  selectedPass,
  onSelectPass,
  nameInputRef,
}: {
  passes: { code: PassTierCode; name: string; price_minor: number }[];
  selectedPass: PassTierCode;
  onSelectPass: (code: PassTierCode) => void;
  nameInputRef: React.RefObject<HTMLInputElement | null>;
}) {
  const submit = useServerFn(submitInterest);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [participantGroup, setParticipantGroup] = useState("Industry / Corporate Delegate");

  if (reference) {
    return (
      <div role="status" className="gmfc-enquiry-confirmation">
        <Check />
        <h2>Registration interest recorded.</h2>
        <strong>{reference}</strong>
        <p>
          Thank you for registering your interest in Global Microgravity Forum India 2027. Our team
          will notify you directly when public ticketing and delegate confirmation open. No payment
          has been charged.
        </p>
        <Button variant="outline" onClick={() => setReference("")}>
          Submit another enquiry
        </Button>
      </div>
    );
  }

  return (
    <form
      className="gmfc-sponsor-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setError("");
        const f = new FormData(e.currentTarget);
        const passLabel = passes.find((p) => p.code === selectedPass)?.name ?? selectedPass;
        const notes = String(f.get("notes") ?? "").trim();
        const message = [
          `Pass category of interest: ${passLabel}`,
          `Participant category: ${participantGroup}`,
          `Designation / Role: ${String(f.get("role") ?? "").trim() || "Not specified"}`,
          `Country: ${String(f.get("country") ?? "").trim() || "Not specified"}`,
          notes ? `Notes: ${notes}` : "",
        ]
          .filter(Boolean)
          .join(" | ");

        const parsed = interestSchema.safeParse({
          name: String(f.get("name") ?? ""),
          email: String(f.get("email") ?? ""),
          organization: String(f.get("organization") ?? ""),
          kind: "delegate",
          message,
          consent: f.get("consent") === "on",
          website: String(f.get("website") ?? ""),
        });
        if (!parsed.success) {
          setError(parsed.error.issues.map((i) => i.message).join(" "));
          return;
        }
        setBusy(true);
        try {
          const r = await submit({ data: parsed.data });
          setReference(r.reference);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Enquiry could not be saved.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <p className="eyebrow">REGISTRATION ENQUIRY</p>
      <h2>Register Your Interest</h2>
      <p className="small-note">
        Submit your delegate details below to express interest in attending GMF India 2027. No
        online payment is collected at this stage.
      </p>
      <div className="form-grid">
        <label>
          Full name
          <Input ref={nameInputRef} name="name" required minLength={2} maxLength={100} />
        </label>
        <label>
          Email address
          <Input name="email" type="email" required maxLength={254} />
        </label>
        <label>
          Organisation or institution
          <Input name="organization" required minLength={2} maxLength={160} />
        </label>
        <label>
          Designation / Role
          <Input name="role" maxLength={120} placeholder="e.g. Principal Scientist, Founder" />
        </label>
        <label>
          Country
          <Input name="country" maxLength={80} placeholder="e.g. India, Switzerland" />
        </label>
        <label>
          Participant category
          <select value={participantGroup} onChange={(e) => setParticipantGroup(e.target.value)}>
            <option value="Industry / Corporate Delegate">Industry / Corporate Delegate</option>
            <option value="Academic / Research Institution">Academic / Research Institution</option>
            <option value="Student / Doctoral Researcher">Student / Doctoral Researcher</option>
            <option value="Association / Government / Institutional">
              Association / Government / Institutional
            </option>
          </select>
        </label>
        <label className="form-span-full">
          Preferred pass category
          <select
            value={selectedPass}
            onChange={(e) => {
              const code = passTierCodes.find((k) => k === e.target.value);
              if (code) onSelectPass(code);
            }}
          >
            {passes.map((p) => (
              <option key={p.code} value={p.code}>
                {`${p.name} — ${formatInrFromMinor(p.price_minor)}`}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Areas of interest or questions (optional)
        <Textarea name="notes" maxLength={1500} rows={3} />
      </label>
      <label className="honeypot" aria-hidden="true">
        Website
        <Input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <label className="consent-row">
        <input name="consent" type="checkbox" required />
        <span>
          I consent to GMF India 2027 storing my details to respond regarding conference
          registration. <Link to="/privacy">Privacy notice</Link>.
        </span>
      </label>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" disabled={busy}>
        {busy ? "Submitting…" : "Register Your Interest"} <ArrowUpRight />
      </Button>
    </form>
  );
}

export function SponsorshipPage() {
  const { data: platform } = useSuspenseQuery(publicPlatformOptions);
  const tiers = platform.sponsorshipTiers;
  const confirmedSponsors = platform.confirmedSponsors;
  const brochureTier = tiers.find((t) => Boolean(t.brochure_url));
  const [selectedTier, setSelectedTier] = useState<SponsorshipTierCode | "">("");

  return (
    <main className="gmfc">
      <Cover
        label="Sponsorship"
        title="Become Part of the Next Frontier."
        intro="Strategic sponsorship opportunities connecting your organisation with international researchers, aerospace pioneers, investors, and institutional leaders."
      />
      <SponsorshipSummary />
      <section className="container gmfc-sponsor-editorial">
        <div className="gmf-tier-section">
          <p className="eyebrow">SPONSORSHIP OPPORTUNITIES · 7 TOTAL SLOTS</p>
          <h2>Sponsorship Partnership Categories</h2>
          <div className="gmf-pass-ticker" aria-label="Sponsorship pricing ticker">
            <div className="gmf-pass-ticker-track">
              {[0, 1].map((loop) => (
                <div key={loop} className="gmf-pass-ticker-group" aria-hidden={loop === 1}>
                  {tiers.map((t) => (
                    <span key={`${loop}-${t.code}`} className="gmf-pass-ticker-item">
                      <span>{`${t.name} (${t.slot_count} ${t.slot_count === 1 ? "slot" : "slots"})`}</span>
                      <strong>{formatInrFromMinor(t.price_minor)}</strong>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="gmf-booth-cards" aria-label="Sponsorship categories">
            {tiers.map((t) => (
              <article key={t.code} className={`gmf-booth-card gmf-booth-card--${t.code}`}>
                <div className="gmf-booth-card-accent" aria-hidden="true" />
                <div className="gmf-booth-card-top">
                  <span className="gmf-booth-tier-tag">
                    {`${t.code.toUpperCase()} · ${t.slot_count} ${t.slot_count === 1 ? "OPPORTUNITY" : "OPPORTUNITIES"}`}
                  </span>
                  <h3>{t.name}</h3>
                </div>
                <p className="gmf-pass-price">
                  <strong>{formatInrFromMinor(t.price_minor)}</strong>
                </p>
                <ul className="gmf-pass-benefits">
                  {t.benefits.map((b) => (
                    <li key={b}>
                      <Check size={15} aria-hidden="true" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  type="button"
                  variant="outline"
                  className="gmf-booth-enquire-btn"
                  onClick={() => {
                    if (sponsorshipTierCodes.includes(t.code as SponsorshipTierCode)) {
                      setSelectedTier(t.code as SponsorshipTierCode);
                    }
                    document.getElementById("proposal")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  Become a Sponsor <ArrowUpRight />
                </Button>
              </article>
            ))}
          </div>
          {brochureTier && (
            <div className="inline-actions" style={{ marginTop: "20px" }}>
              <Button variant="outline" asChild>
                <a href={brochureTier.brochure_url} target="_blank" rel="noopener noreferrer">
                  Download Sponsorship Brochure <ArrowUpRight />
                </a>
              </Button>
            </div>
          )}
        </div>

        {confirmedSponsors.length > 0 && (
          <div className="gmf-confirmed-sponsors">
            <p className="eyebrow">CONFIRMED SPONSORS</p>
            <h2>Approved Forum Sponsors</h2>
            <div className="gx-partner-cards">
              {confirmedSponsors.map((sp) => (
                <article key={sp.organization} className="gx-partner-card">
                  {sp.confirmed_logo_url && (
                    <img
                      src={sp.confirmed_logo_url}
                      alt={`${sp.organization} logo`}
                      loading="lazy"
                    />
                  )}
                  <p className="eyebrow">{sp.interested_tier || "CONFIRMED SPONSOR"}</p>
                  <h3>{sp.organization}</h3>
                  {sp.website && (
                    <a
                      href={sp.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-link"
                    >
                      Official website <ArrowUpRight />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </div>
        )}

        <div className="gmfc-benefits">
          <div>
            <p className="eyebrow">A CONSIDERED INSTITUTIONAL PARTNERSHIP</p>
            <h2>
              Visibility with purpose.
              <br />
              Connections with substance.
            </h2>
            <p>
              Our team works closely with international partners to craft sponsorship visibility
              aligned with scientific, industrial, and strategic outreach goals.
            </p>
          </div>
          <div>
            <ul>
              {sponsorshipBenefits.map((b) => (
                <li key={b}>
                  <Check size={17} />
                  {b}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <section id="discussion" className="gmfc-discussion">
          <p className="eyebrow">PARTNERSHIP DISCUSSION</p>
          <h2>A conversation tailored to your organization.</h2>
          <p>
            Tell us your objectives below and our sponsorship team will follow up with customised
            partnership details and available engagement formats.
          </p>
        </section>
        <section id="proposal">
          <SponsorshipForm selectedTier={selectedTier} />
        </section>
      </section>
    </main>
  );
}

function SponsorshipForm({ selectedTier }: { selectedTier: SponsorshipTierCode | "" }) {
  const submit = useServerFn(submitSponsorship);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  if (reference)
    return (
      <div role="status" className="gmfc-enquiry-confirmation">
        <Check />
        <h2>Sponsorship enquiry received.</h2>
        <strong>{reference}</strong>
        <p>
          Thank you for your interest in partnering with GMF India 2027. Our partnerships team has
          received your enquiry and will respond with tailored sponsorship information.
        </p>
        <Button variant="outline" onClick={() => setReference("")}>
          Submit another enquiry
        </Button>
      </div>
    );
  return (
    <form
      key={selectedTier}
      className="gmfc-sponsor-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setError("");
        const f = new FormData(e.currentTarget);
        const parsed = extendedSponsorshipSchema.safeParse({
          ...Object.fromEntries(f),
          consent: f.get("consent") === "on",
        });
        if (!parsed.success) {
          setError(parsed.error.issues.map((i) => `${i.path.join(" ")}: ${i.message}`).join(". "));
          return;
        }
        setBusy(true);
        try {
          const r = await submit({ data: parsed.data });
          setReference(r.reference);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Enquiry could not be saved.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <p className="eyebrow">REQUEST SPONSORSHIP DETAILS</p>
      <h2>Become a Sponsor</h2>
      <div className="form-grid">
        {(
          [
            ["organization", "Company / organization name"],
            ["country", "Country"],
            ["sector", "Industry sector"],
            ["contact_name", "Contact representative"],
            ["position", "Professional position"],
            ["email", "Corporate email"],
            ["phone", "Telephone number"],
            ["website", "Website (optional)"],
          ] as const
        ).map(([name, label]) => (
          <label key={name}>
            {label}
            <Input
              name={name}
              type={
                name === "email"
                  ? "email"
                  : name === "website"
                    ? "url"
                    : name === "phone"
                      ? "tel"
                      : "text"
              }
              required={name !== "website"}
              maxLength={name === "website" ? 500 : name === "email" ? 254 : 160}
            />
          </label>
        ))}
        <label className="form-span-full">
          Interested sponsorship category
          <select name="interested_tier" defaultValue={selectedTier}>
            <option value="">Select a sponsorship category</option>
            <option value="platinum">Platinum Sponsorship — ₹10,00,000 (1 Opportunity)</option>
            <option value="gold">Gold Sponsorship — ₹7,00,000 (2 Opportunities)</option>
            <option value="silver">Silver Sponsorship — ₹5,00,000 (2 Opportunities)</option>
            <option value="associate">Associate Sponsorship — ₹2,00,000 (2 Opportunities)</option>
          </select>
        </label>
      </div>
      <label>
        Sponsorship objectives
        <Textarea name="objectives" required minLength={5} maxLength={2000} rows={4} />
      </label>
      <label>
        Additional requirements / preferred discussion times
        <Textarea name="requirements" maxLength={2000} rows={3} />
      </label>
      <label className="honeypot" aria-hidden="true">
        Leave empty
        <Input name="trap" tabIndex={-1} autoComplete="off" />
      </label>
      <label className="consent-row">
        <input name="consent" type="checkbox" required />
        <span>
          I agree that the GMF India team may store these details and contact me regarding
          sponsorship opportunities. <Link to="/privacy">Privacy notice</Link>.
        </span>
      </label>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" disabled={busy}>
        {busy ? "Sending…" : "Request Sponsorship Details"}
        <ArrowUpRight />
      </Button>
    </form>
  );
}

export function DelegatePage() {
  return (
    <main className="gmfc">
      <Cover
        label="Delegate account"
        title="Your GMF India Registration."
        intro="Your application, approved credentials and two-day digital event ticket."
      />
      <section className="container gmfc-registration-editorial">
        <DelegateAccount dashboard />
      </section>
    </main>
  );
}

export function ExhibitorPortalPage() {
  return (
    <main className="gmfc">
      <Cover
        label="Exhibitor portal"
        title="Your Exhibitor Delegation."
        intro="Manage your registered exhibitor passes and designated VIP Lounge representative."
      />
      <section className="container gmfc-registration-editorial">
        <ExhibitorPortal />
      </section>
    </main>
  );
}
