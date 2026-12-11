import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
const policies = {
  privacy: {
    title: "Privacy notice",
    text: "Expressions of interest, sponsorship enquiries, and exhibitor requests collect only your submitted contact and organisational details with explicit consent. Details are stored securely in an access-controlled database and accessible only to authorised organisers or the verified participant for their own records.",
  },
  accessibility: {
    title: "Accessibility",
    text: "The website is designed for keyboard navigation, visible focus, readable text and reduced-motion preferences. WCAG 2.2 AA is a target, not a certified compliance claim. Confirmed venue access arrangements will be announced after technical review.",
  },
  "media-credits": {
    title: "Media credits",
    text: "Orbital horizon: NASA, ISS Expedition 71, iss071e581260_alt. Protein crystal research: NASA, 9804098. Additive manufacturing: NASA, iss047e152500. Orbital robotics: NASA, iss006e21378. Earth composite: NASA/JPL-Caltech, Blue Marble, PIA18033. Source: NASA Images archive. This scientific composite is used as an Earth visualization, not as a live satellite view. NASA imagery is generally available for informational use; no NASA endorsement is implied. India campus photographs and the seminar-hall video were supplied for the India edition. They show existing facilities, not installed GMF event layouts. Ownership and final publication rights remain subject to confirmation. Original organizer logos are still pending.",
  },
  terms: {
    title: "Website terms",
    text: "Approved website terms will be published following legal review. Event planning descriptions do not constitute ticket sales, confirmed bookings or guarantees of research or commercial outcomes.",
  },
  "cookie-policy": {
    title: "Cookie information",
    text: "No optional advertising or analytics integrations have been added. Consent arrangements will be established before optional tracking is enabled.",
  },
  "registration-terms": {
    title: "Registration terms",
    text: "Delegate participation categories include Visitor Pass, Silver Pass, Gold Pass, and Platinum Pass, along with complimentary access pathways for verified students, colleges, and research institutions. Public ticket sales and online payment collection remain disabled until officially launched by the organising committee.",
  },
  "cancellation-policy": {
    title: "Cancellation policy",
    text: "The India cancellation and refund policy will be published before paid registration opens. No refund terms or booking commitments are offered at this stage.",
  },
} as const;
export type PolicyKey = keyof typeof policies;
export function LegalPage({ page }: { page: PolicyKey }) {
  const p = policies[page];
  return (
    <main>
      <section className="page-heading">
        <div className="container">
          <p className="eyebrow">GLOBAL MICROGRAVITY FORUM INDIA 2027</p>
          <h1>{p.title}</h1>
          <p>Public information and publication status.</p>
        </div>
      </section>
      <section className="section container editorial-body">
        <p>{p.text}</p>
        {page === "media-credits" && (
          <a
            className="text-link"
            href="https://images.nasa.gov/details/PIA18033"
            target="_blank"
            rel="noreferrer"
          >
            View the original NASA image
          </a>
        )}
        <p className="small-note">
          Legal and venue arrangements remain subject to approval. These status notices are not a
          substitute for finalized event policies.
        </p>
        <Button variant="outline" asChild>
          <Link to="/">
            Return to GMF India <ArrowRight />
          </Link>
        </Button>
      </section>
    </main>
  );
}
