import { Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowRight,
  CalendarDays,
  Globe2,
  Handshake,
  LockKeyhole,
  MapPin,
  Microscope,
  Network,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import workspace from "@/assets/india/collaborative-workspace-full.asset.json";
import lounge from "@/assets/india/networking-lounge-full.asset.json";
import seminar from "@/assets/india/seminar-hall-full.asset.json";
import { allianceSummary } from "@/lib/gmf-content";

const steps = [
  [
    "Eligible registration",
    "Delegate, academic, exhibitor, and sponsor participation categories across both forum days.",
  ],
  [
    "Account activation",
    "Partnering access activates for confirmed conference participants upon programme launch.",
  ],
  [
    "Professional profile",
    "Share your organization, capabilities, collaboration interests and meeting availability.",
  ],
  [
    "Relevant connections",
    "Discover approved people and organizations with complementary interests.",
  ],
  [
    "Confirmed meetings",
    "Send a personal request. Confirm a shared time and an available meeting table.",
  ],
  ["Personal agenda", "Keep your confirmed meetings together and add them to your calendar."],
] as const;

export function BusinessConnectLanding() {
  return (
    <main className="bcx bcx-public">
      <section className="bcx-hero">
        <img
          src={workspace.url}
          alt="Collaborative tables and meeting spaces at Cambridge Institute of Technology"
          className="bcx-hero-image"
        />
        <div className="bcx-wrap bcx-hero-content">
          <p className="bcx-kicker">
            <Network size={18} /> GMF BUSINESS CONNECT
          </p>
          <h1>Your Next Global Partnership Starts Here.</h1>
          <p className="bcx-hero-subtitle">
            The International Business &amp; Scientific Partnering Platform.
          </p>
          <p className="bcx-hero-copy">
            Connect with international decision-makers, scientific institutions, technology leaders,
            investors and industrial partners through a dedicated professional networking
            experience.
          </p>
          <div className="bcx-cta-row">
            <Button asChild variant="connect" size="lg">
              <Link to="/business-connect">
                Access Business Connect <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="heroOutline" size="lg">
              <Link to="/registration">Register for GMF India</Link>
            </Button>
          </div>
          <p className="bcx-access-note">
            <LockKeyhole size={14} /> Full networking access requires an eligible confirmed ticket.
          </p>
          <div className="bcx-hero-event">
            <span>
              <CalendarDays />
              15-16 February 2027
            </span>
            <span>
              <MapPin />
              Bengaluru, India
            </span>
            <a href="#partnering">
              <ArrowDown size={16} /> Discover the experience
            </a>
          </div>
        </div>
        <span className="bcx-photo-credit">
          Cambridge Institute of Technology · Existing collaborative workspace
        </span>
      </section>
      <section id="partnering" className="bcx-wrap bcx-intro">
        <div>
          <p className="bcx-kicker">PURPOSEFUL CONNECTIONS</p>
          <h2>
            Discover. Connect.
            <br />
            <span>Collaborate.</span>
          </h2>
        </div>
        <div>
          <p className="bcx-lead">The right conversation can open a new frontier.</p>
          <p>
            Bring your scientific expertise, industrial capabilities or investment perspective into
            a focused international exchange. GMF Business Connect is exclusively dedicated to GMF
            India 2027.
          </p>
          <p className="bcx-bridge">
            <Globe2 /> From Switzerland to India.
            <br />
            From India to Switzerland.
          </p>
        </div>
      </section>
      <section className="bcx-value-band">
        <div className="bcx-wrap bcx-values">
          <article>
            <Microscope />
            <h3>Scientific collaboration</h3>
            <p>
              Explore complementary expertise across microgravity, biotechnology, pharmaceuticals
              and applied research.
            </p>
          </article>
          <article>
            <Handshake />
            <h3>Industrial partnerships</h3>
            <p>
              Find relevant capabilities across aerospace, advanced manufacturing, strategic
              technologies and investment.
            </p>
          </article>
          <article>
            <ShieldCheck />
            <h3>A considered environment</h3>
            <p>
              Organizer-activated access, private meeting requests and administrative review for
              sensitive-sector profiles.
            </p>
          </article>
        </div>
      </section>
      <section className="bcx-wrap bcx-process">
        <div className="bcx-section-heading">
          <div>
            <p className="bcx-kicker">YOUR PARTNERING JOURNEY</p>
            <h2>From introduction to opportunity.</h2>
          </div>
          <p>
            One profile. Relevant connections.
            <br />A personal agenda for two event days.
          </p>
        </div>
        <ol className="bcx-steps">
          {steps.map(([title, copy], i) => (
            <li key={title}>
              <span className="bcx-step-number">0{i + 1}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="bcx-venue-band">
        <div className="bcx-wrap">
          <div className="bcx-section-heading">
            <div>
              <p className="bcx-kicker">WHERE CONVERSATIONS HAPPEN</p>
              <h2>Meet in Bengaluru.</h2>
            </div>
            <p>
              Cambridge Institute of Technology
              <br />
              Karnataka, India
            </p>
          </div>
          <div className="bcx-venue-grid">
            <figure>
              <img
                src={lounge.url}
                alt="Existing networking lounge at Cambridge Institute of Technology"
                loading="lazy"
              />
              <figcaption>Networking lounge · Existing campus interior</figcaption>
            </figure>
            <figure>
              <img
                src={seminar.url}
                alt="Existing seminar hall at Cambridge Institute of Technology"
                loading="lazy"
              />
              <figcaption>Scientific exchange · Existing seminar hall</figcaption>
            </figure>
          </div>
          <div className="bcx-venue-footer">
            <p>
              Cambridge Institute of Technology · Bengaluru, India
              <br />
              <small>Dedicated B2B lounges, meeting tables, and scientific networking zones.</small>
            </p>
            <Button asChild variant="outline">
              <Link to="/venue">
                Explore the venue <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>
      <section className="bcx-wrap bcx-final">
        <div>
          <p className="bcx-kicker">GMF INDIA 2027</p>
          <h2>
            Your next conversation
            <br />
            starts with a connection.
          </h2>
          <p>Private participant information is never shown on this public page.</p>
        </div>
        <div>
          <Button asChild variant="connect" size="lg">
            <Link to="/business-connect">
              Access Business Connect <ArrowRight />
            </Link>
          </Button>
          <p>Eligible confirmed ticket holders only.</p>
          <Link to="/organizers" className="bcx-text-link">
            {allianceSummary} <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  );
}
