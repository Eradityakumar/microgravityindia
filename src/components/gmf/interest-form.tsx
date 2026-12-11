import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { interestKinds, interestSchema } from "@/lib/interest-schema";
import { submitInterest } from "@/lib/interest.functions";
export function InterestForm({ kind = "delegate" }: { kind?: (typeof interestKinds)[number] }) {
  const submit = useServerFn(submitInterest);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  if (kind === "delegate")
    return (
      <div className="gmfc-opening">
        <h2>Registration Opening Soon</h2>
        <p>Delegate registrations and complimentary applications are disabled.</p>
        <Button asChild variant="outline">
          <Link to="/registration">
            Official registration prices <ArrowUpRight />
          </Link>
        </Button>
      </div>
    );
  return (
    <div className="interest-panel">
      {reference ? (
        <div role="status" className="interest-confirmation">
          <Check />
          <p className="eyebrow">REQUEST RECEIVED</p>
          <h2>Thank you for your interest.</h2>
          <p>Your request has been saved for the GMF India team.</p>
          <strong>{reference}</strong>
          <p>This is not a confirmed registration, booth reservation or speaking invitation.</p>
          <Button variant="outline" onClick={() => setReference("")}>
            Submit another enquiry
          </Button>
        </div>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setError("");
            const form = new FormData(e.currentTarget);
            const parsed = interestSchema.safeParse({
              name: form.get("name"),
              email: form.get("email"),
              organization: form.get("organization"),
              kind: form.get("kind"),
              message: form.get("message"),
              consent: form.get("consent") === "on",
              website: form.get("website"),
            });
            if (!parsed.success) {
              setError("Please complete all required fields and agree to the contact consent.");
              return;
            }
            setPending(true);
            try {
              const result = await submit({ data: parsed.data });
              setReference(result.reference);
            } catch (err) {
              setError(
                err instanceof Error
                  ? err.message
                  : "Unable to save your request. Please try again.",
              );
            } finally {
              setPending(false);
            }
          }}
        >
          <p className="eyebrow">GMF INDIA 2027 · EXPRESSION OF INTEREST</p>
          <h2>Start your conversation.</h2>
          <div className="form-grid">
            <label>
              Full name
              <Input name="name" required minLength={2} maxLength={100} autoComplete="name" />
            </label>
            <label>
              Email address
              <Input name="email" type="email" required maxLength={254} autoComplete="email" />
            </label>
            <label>
              Organization / institution
              <Input
                name="organization"
                required
                minLength={2}
                maxLength={160}
                autoComplete="organization"
              />
            </label>
            <label>
              Your interest
              <select name="kind" defaultValue={kind}>
                {interestKinds.map((k) => (
                  <option key={k} value={k}>
                    {k === "company"
                      ? "Company presentation"
                      : k === "b2b"
                        ? "B2B networking"
                        : k[0]?.toUpperCase() + k.slice(1)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Message / proposed contribution
            <Textarea name="message" maxLength={3000} rows={4} />
          </label>
          <label className="honeypot" aria-hidden="true">
            Website
            <Input name="website" tabIndex={-1} autoComplete="off" />
          </label>
          <label className="consent-row">
            <input name="consent" type="checkbox" required />
            <span>
              I agree that the GMF India team may store these details and contact me about this
              request. <Link to="/privacy">Privacy information</Link>.
            </span>
          </label>
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
          <Button size="lg" disabled={pending} type="submit">
            {pending ? (
              <>
                <Loader2 className="animate-spin" />
                Saving your request
              </>
            ) : (
              <>
                Submit your interest <ArrowUpRight />
              </>
            )}
          </Button>
          <p className="small-note">
            No payment is collected. Your details are not displayed publicly.
          </p>
        </form>
      )}
    </div>
  );
}
