import { useEffect, useRef, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, Check } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { publicPlatformOptions } from "@/lib/public-queries";
import { formatInrFromMinor } from "@/lib/registration";
import {
  exhibitionPackageCodes,
  exhibitionApplicationSchema,
  type ExhibitionPackageCode,
} from "@/lib/exhibitor";
import { submitExhibitionApplication } from "@/lib/exhibition-booking.functions";
import { FloorPlan } from "./floor-plan";

export function ExhibitionBookingSection() {
  const { data: platform } = useSuspenseQuery(publicPlatformOptions);
  const packages = platform.exhibitionPackages;
  const publishedBooths = platform.floorPlanBooths;

  const submitApp = useServerFn(submitExhibitionApplication);

  const [selectedPkg, setSelectedPkg] = useState<ExhibitionPackageCode>("silver");
  const [requirementsNote, setRequirementsNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const companyInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get("category");
    const booth = params.get("booth");
    const matched = exhibitionPackageCodes.find((c) => c === cat);
    if (matched) setSelectedPkg(matched);
    if (booth) {
      setRequirementsNote((prev) =>
        prev.includes(booth) ? prev : `Preferred booth position: ${booth}`,
      );
    }
  }, []);

  function selectPackageForEnquiry(code: ExhibitionPackageCode, boothId?: string) {
    setSelectedPkg(code);
    setReference("");
    if (boothId) {
      setRequirementsNote(`Preferred booth position: ${boothId}`);
    }
    const el = document.getElementById("book-booth");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setTimeout(() => companyInputRef.current?.focus({ preventScroll: true }), 250);
  }

  return (
    <div className="gmf-exhibition-booking">
      <section className="gmf-tier-section" aria-labelledby="exhibition-opportunities-heading">
        <p className="eyebrow">INTERNATIONAL TECHNOLOGY EXHIBITION</p>
        <h2 id="exhibition-opportunities-heading">Exhibition Opportunities</h2>
        <p className="gmf-exhibition-lead">
          Showcase your innovations, connect with global industry leaders, and explore new
          opportunities in microgravity, space technology, aerospace and advanced manufacturing at
          Global Microgravity Forum India 2027.
        </p>
      </section>

      {publishedBooths.length > 0 ? (
        <section className="gmf-floor-published" aria-label="Approved exhibition floor plan">
          <p className="eyebrow">APPROVED VENUE LAYOUT</p>
          <h3>Interactive Exhibition Floor Plan</h3>
          <div className="booth-grid">
            {publishedBooths.map((b) => (
              <div key={b.id} className={`booth-tile booth-${b.package_code}`}>
                <strong>{b.booth_code}</strong>
                <span>{b.status}</span>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <FloorPlan onEnquire={(cat, boothId) => selectPackageForEnquiry(cat, boothId)} />
      )}

      <section id="book-booth" className="gmf-exhibition-form-wrap">
        {reference ? (
          <div role="status" className="gmfc-enquiry-confirmation">
            <Check />
            <h2>Exhibition enquiry received.</h2>
            <strong>{reference}</strong>
            <p>
              Thank you for your interest in exhibiting at Global Microgravity Forum India 2027. Our
              exhibition team has received your enquiry and will contact you with package details
              and next steps.
            </p>
            <Button variant="outline" onClick={() => setReference("")}>
              Submit another enquiry
            </Button>
          </div>
        ) : (
          <form
            id="exhibition-enquiry"
            className="gmfc-sponsor-form"
            onSubmit={async (e) => {
              e.preventDefault();
              setError("");
              const f = new FormData(e.currentTarget);
              const parsed = exhibitionApplicationSchema.safeParse({
                company_name: f.get("company_name"),
                contact_name: f.get("contact_name"),
                email: f.get("email"),
                phone: f.get("phone"),
                country: f.get("country"),
                website: f.get("website") ?? "",
                package_code: selectedPkg,
                booth_count: 1,
                company_profile: "",
                requirements: f.get("requirements") ?? "",
                consent: f.get("consent") === "on",
                trap: f.get("trap") ?? "",
              });
              if (!parsed.success) {
                setError(parsed.error.issues.map((i) => i.message).join(" "));
                return;
              }
              setBusy(true);
              try {
                const res = await submitApp({ data: parsed.data });
                setReference(res.reference);
              } catch (err) {
                setError(
                  err instanceof Error ? err.message : "Exhibition enquiry could not be saved.",
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            <p className="eyebrow">EXHIBITION ENQUIRY</p>
            <h2>Become an Exhibitor</h2>
            <p className="small-note">
              Share your organisation details and preferred booth category below, and our team will
              get in touch with exhibitor information and onboarding steps.
            </p>
            <div className="form-grid">
              <label>
                Company or organisation name
                <Input
                  ref={companyInputRef}
                  name="company_name"
                  required
                  minLength={2}
                  maxLength={160}
                />
              </label>
              <label>
                Contact person
                <Input name="contact_name" required minLength={2} maxLength={100} />
              </label>
              <label>
                Email address
                <Input name="email" type="email" required maxLength={254} />
              </label>
              <label>
                Phone number
                <Input name="phone" type="tel" required minLength={5} maxLength={40} />
              </label>
              <label>
                Country
                <Input name="country" required minLength={2} maxLength={80} />
              </label>
              <label>
                Company website (optional)
                <Input name="website" type="url" maxLength={500} placeholder="https://" />
              </label>
              <label className="form-span-full">
                Selected booth category
                <select
                  name="package_code"
                  value={selectedPkg}
                  onChange={(e) => {
                    const code = exhibitionPackageCodes.find((c) => c === e.target.value);
                    if (code) setSelectedPkg(code);
                  }}
                >
                  {packages.map((p) => (
                    <option key={p.code} value={p.code}>
                      {`${p.name} Booth (${p.dimensions} · ${p.area_sqm} m² · ${formatInrFromMinor(p.price_minor)})`}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Additional requirements
              <Textarea
                name="requirements"
                value={requirementsNote}
                onChange={(e) => setRequirementsNote(e.target.value)}
                maxLength={2000}
                rows={3}
                placeholder="Preferred booth slot, power supply, equipment dimensions, freight logistics, or demonstration notes (optional)"
              />
            </label>
            <label className="honeypot" aria-hidden="true">
              Leave empty
              <Input name="trap" tabIndex={-1} autoComplete="off" />
            </label>
            <label className="consent-row">
              <input name="consent" type="checkbox" required />
              <span>
                I consent to Global Microgravity Forum India 2027 storing this exhibition enquiry
                and contacting me regarding exhibitor participation.{" "}
                <Link to="/privacy">Privacy notice</Link>.
              </span>
            </label>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <Button type="submit" size="lg" disabled={busy}>
              {busy ? "Submitting Enquiry…" : "Submit Exhibition Enquiry"} <ArrowUpRight />
            </Button>
          </form>
        )}
      </section>
    </div>
  );
}
