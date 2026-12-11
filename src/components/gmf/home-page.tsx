import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { media } from "@/lib/india-public";
import { indiaPhotos } from "@/lib/india-media";
import { inventoryOptions } from "@/lib/commercial-queries";
import { formatInrFromMinor } from "@/lib/registration";
import type { PublicPlatformData } from "@/lib/public-platform.functions";
import { publicPlatformOptions } from "@/lib/public-queries";
import {
  boothInventory,
  organizingInstitutions,
  participantCapacity,
  programmeCategories,
} from "@/lib/gmf-content";
import { OrganizerList, ConnectionMap } from "./editorial";
import { EventStructuredData } from "./structured-data";

const sectors = [
  "Space",
  "Microgravity",
  "Pharmaceuticals",
  "Biotechnology",
  "Advanced Manufacturing",
  "Defence",
  "Investment",
];

const homeFaqs = [
  [
    "When and where will Global Microgravity Forum India 2027 take place?",
    "GMF India 2027 is scheduled for 15–16 February 2027 at Cambridge Institute of Technology in Bengaluru, India.",
  ],
  [
    "What delegate pass categories are available?",
    "Four delegate pass categories are structured for attendees: Visitor Pass (₹500), Silver Pass (₹800), Gold Pass (₹2,500), and Platinum Pass (₹5,000), alongside complimentary participation options for eligible students, colleges, and research organisations.",
  ],
  [
    "How can my organisation participate as an exhibitor?",
    "Organisations can browse all 50 exhibition booths across Associate (2 × 2 m, ₹75,000), Silver (3 × 3 m, ₹1,50,000), Gold (4 × 3 m, ₹2,50,000), and Platinum (6 × 3 m, ₹4,00,000) categories on the Exhibition Floor Plan page and submit a booking enquiry.",
  ],
  [
    "How can speakers, researchers, and partners connect with the forum?",
    "Interested speakers, sponsors, research authors, and institutional partners can register their interest or request details through the dedicated Programme, Sponsorship, Call for Abstracts, and Contact pages.",
  ],
] as const;

export function HomePage() {
  const { data: platform } = useSuspenseQuery(publicPlatformOptions);
  const { eventSettings, partners, ticketCategories, sponsorshipTiers } = platform;

  return (
    <main className="flagship-home gx-home">
      <EventStructuredData edition="india" />
      <Hero settings={eventSettings} />
      <Alliance extraPartners={partners} />
      <Scale settings={eventSettings} />
      <AboutAndFocus settings={eventSettings} />
      <Bridge />
      <Program />
      <Exhibition />
      <BusinessConnect />
      <Venue settings={eventSettings} />
      <Vip />
      <Sponsorship tiers={sponsorshipTiers} />
      <Registration tiers={ticketCategories} />
      <HomeFaq />
      <section className="gx-closing">
        <img src={media.orbit} alt="" aria-hidden="true" loading="lazy" decoding="async" />
        <div className="container gx-closing-inner">
          <p className="gx-kicker">GMF INDIA 2027</p>
          <h2>Where science, industry and diplomacy meet at the next frontier.</h2>
          <p>
            Join international researchers, aerospace pioneers, investors, and institutional
            delegations in Bengaluru.
          </p>
          <div className="gx-actions">
            <Button variant="hero" size="lg" className="gx-cta-primary" asChild>
              <Link to="/registration">
                Register Your Interest <ArrowUpRight />
              </Link>
            </Button>
            <Button variant="heroOutline" size="lg" asChild>
              <Link to="/exhibition">
                Become an Exhibitor <ArrowUpRight />
              </Link>
            </Button>
            <Button variant="heroOutline" size="lg" asChild>
              <Link to="/sponsorship">
                Become a Sponsor <ArrowUpRight />
              </Link>
            </Button>
            <Button variant="heroOutline" size="lg" asChild>
              <Link to="/contact">
                Contact Our Team <ArrowUpRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}

function CountdownTimer({ targetIso }: { targetIso: string }) {
  const [parts, setParts] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);

  useEffect(() => {
    function compute() {
      const diff = Math.max(0, Date.parse(targetIso) - Date.now());
      const days = Math.floor(diff / 86_400_000);
      const hours = Math.floor((diff % 86_400_000) / 3_600_000);
      const minutes = Math.floor((diff % 3_600_000) / 60_000);
      const seconds = Math.floor((diff % 60_000) / 1_000);
      setParts({ days, hours, minutes, seconds });
    }
    compute();
    const id = setInterval(compute, 1000);
    return () => clearInterval(id);
  }, [targetIso]);

  return (
    <div className="gx-countdown" aria-label="Countdown to GMF India 2027">
      {[
        ["Days", parts ? String(parts.days).padStart(2, "0") : "--"],
        ["Hours", parts ? String(parts.hours).padStart(2, "0") : "--"],
        ["Mins", parts ? String(parts.minutes).padStart(2, "0") : "--"],
        ["Secs", parts ? String(parts.seconds).padStart(2, "0") : "--"],
      ].map(([label, value]) => (
        <div key={label} className="gx-countdown-cell">
          <strong>{value}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}

function Hero({ settings }: { settings: PublicPlatformData["eventSettings"] }) {
  return (
    <section className="gx-hero">
      <img
        className="gx-hero-image"
        src={media.orbit}
        alt="Earth's atmosphere and ocean horizon photographed from the International Space Station"
        fetchPriority="high"
        decoding="async"
      />
      <div className="gx-hero-shade" />
      <div className="container gx-hero-inner">
        <p className="gx-descriptor">
          INTERNATIONAL CONFERENCE · TECHNOLOGY EXHIBITION · BUSINESS SUMMIT
        </p>
        <h1>
          <span className="gx-brand">Global Microgravity Forum</span>
          <span className="gx-edition">India 2027</span>
        </h1>
        <p className="gx-strapline">{settings.theme}</p>
        <p className="gx-signature">
          <strong>BENGALURU ↔ LUCERNE</strong>
          <span>India · Switzerland</span>
        </p>
        <div className="gx-hero-facts">
          <div>
            <strong>{settings.proposed_dates}</strong>
            <span>Two Event Days · International Summit</span>
          </div>
          <div>
            <strong>{settings.venue_name}</strong>
            <span>{settings.venue_city}</span>
          </div>
        </div>
        <CountdownTimer targetIso={settings.start_iso} />
        <div className="gx-hero-foot">
          <div className="gx-actions gx-hero-actions">
            <Button variant="hero" size="lg" className="gx-cta-primary" asChild>
              <Link to="/registration">
                Register Your Interest <ArrowUpRight />
              </Link>
            </Button>
            <Button variant="heroOutline" size="lg" asChild>
              <Link to="/sponsorship">
                Become a Sponsor <ArrowUpRight />
              </Link>
            </Button>
            <Button variant="heroOutline" size="lg" asChild>
              <Link to="/exhibition">
                Become an Exhibitor <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <p className="gx-sectors">{sectors.join(" · ")}</p>
        </div>
      </div>
    </section>
  );
}

function Scale({ settings }: { settings: PublicPlatformData["eventSettings"] }) {
  return (
    <section className="gx-scale" aria-label="Planned forum scale">
      <div className="container">
        <dl>
          {[
            ["Target Participants", participantCapacity.toLocaleString("en-US")],
            ["Maximum Exhibition Booths", String(boothInventory.maximum)],
            ["International Organizing Institutions", String(organizingInstitutions.length)],
            ["Days of Science, Industry & Business", String(settings.duration_days)],
          ].map(([label, metric]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{metric}</dd>
            </div>
          ))}
        </dl>
        <p>Planned capacity and inventory limits, not confirmed attendance.</p>
      </div>
    </section>
  );
}

function AboutAndFocus({ settings }: { settings: PublicPlatformData["eventSettings"] }) {
  return (
    <section className="gx-about-focus">
      <div className="container gx-split">
        <div>
          <p className="gx-kicker">ABOUT {settings.short_name.toUpperCase()}</p>
          <h2>Connecting Microgravity Science with Global Industry.</h2>
          <p>
            {settings.event_name} convenes researchers, aerospace engineers, biotechnology pioneers,
            investors, and institutional delegations for two days of scientific exchange, technology
            exhibition, and structured partnering in Bengaluru.
          </p>
          <Link to="/about" className="gx-link">
            Request More Information <ArrowUpRight />
          </Link>
        </div>
        <div>
          <p className="gx-kicker">KEY FOCUS AREAS &amp; HIGHLIGHTS</p>
          <ul className="gx-focus-list">
            {settings.focus_areas.map((area) => (
              <li key={area}>
                <Check size={16} aria-hidden="true" />
                <span>{area}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Alliance({ extraPartners }: { extraPartners: PublicPlatformData["partners"] }) {
  return (
    <section className="gx-alliance">
      <div className="container">
        <div className="gx-head">
          <p className="gx-kicker">ORGANISING PARTNERS &amp; COLLABORATION</p>
          <h2>Built Through International Institutional Cooperation.</h2>
          <p>
            An international alliance connecting Swiss and Indian aerospace, research,
            biotechnology, and deep-tech ecosystems.
          </p>
        </div>
        <OrganizerList />
        {extraPartners.length > 0 && (
          <div className="gx-partner-extra">
            <p className="gx-kicker">CONFIRMED ORGANISING PARTNERS</p>
            <div className="gx-partner-cards">
              {extraPartners.slice(0, 6).map((p) => (
                <div key={p.id} className="gx-partner-card">
                  {p.logo_url && <img src={p.logo_url} alt={p.name} loading="lazy" />}
                  <strong>{p.name}</strong>
                  <span>{p.category}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        <Link to="/partners" className="gx-link">
          View Organising Partners <ArrowUpRight />
        </Link>
      </div>
    </section>
  );
}

const bridgePillars = [
  "Research collaboration",
  "Technology transfer",
  "Industrial partnerships",
  "Scientific exchange",
  "International commercialisation",
  "Deep-tech innovation",
] as const;

function Bridge() {
  return (
    <section className="gx-bridge">
      <div className="container gx-bridge-grid">
        <div>
          <p className="gx-kicker">BENGALURU ↔ LUCERNE</p>
          <h2>Two Innovation Ecosystems. One International Platform.</h2>
          <p>
            From Bengaluru&apos;s technology and industrial ecosystem to Lucerne&apos;s applied
            research and precision engineering capabilities, GMF India creates a meeting point for
            international scientific and industrial exchange.
          </p>
          <ul className="gx-bridge-list">
            {bridgePillars.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <Link to="/swiss-india-collaboration" className="gx-link">
            Discover the collaboration <ArrowUpRight />
          </Link>
        </div>
        <ConnectionMap />
      </div>
    </section>
  );
}

function Program() {
  const pillars = [
    {
      kicker: "LIFE SCIENCES",
      title: "Pharmaceuticals, Biopharmaceuticals & Biotechnology",
      img: media.crystals,
      to: "/science-and-technology" as const,
      wide: true,
    },
    {
      kicker: "INDUSTRY",
      title: "Advanced Manufacturing & Materials",
      img: media.manufacturing,
      to: "/science-and-technology" as const,
      wide: false,
    },
    {
      kicker: "ORBITAL ECONOMY",
      title: "Microgravity, Space & Robotics",
      img: media.robotics,
      to: "/science-and-technology" as const,
      wide: false,
    },
  ];
  return (
    <section className="gx-sectors-chapter">
      <div className="container">
        <div className="gx-head gx-head-row">
          <div>
            <p className="gx-kicker">PROGRAMME OVERVIEW</p>
            <h2>Two Days of Science, Industry &amp; Global Strategy.</h2>
          </div>
          <Link to="/programme" className="gx-link">
            Explore Two-Day Programme <ArrowUpRight />
          </Link>
        </div>
        <div className="gx-programme-chips" aria-label="Programme categories">
          {Object.values(programmeCategories).map((c) => (
            <span key={c} className="gx-programme-chip">
              {c}
            </span>
          ))}
        </div>
        <div className="gx-pillars">
          {pillars.map((p) => (
            <Link key={p.title} to={p.to} className={`gx-pillar${p.wide ? " gx-pillar-wide" : ""}`}>
              <img src={p.img} alt={p.title} loading="lazy" decoding="async" />
              <div>
                <span>{p.kicker}</span>
                <h3>{p.title}</h3>
              </div>
            </Link>
          ))}
          <Link to="/defence-and-dual-use" className="gx-pillar gx-pillar-defence">
            <ArrowUpRight aria-hidden="true" />
            <div>
              <span>STRATEGIC PILLAR</span>
              <h3>Defence, Security &amp; Dual-Use Technologies</h3>
              <p>
                Public scientific knowledge, industrial capability, infrastructure resilience and
                responsible innovation.
              </p>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}

function Exhibition() {
  const photo = indiaPhotos[6];
  return (
    <section className="gx-exhibition">
      <div className="container gx-split">
        <div>
          <p className="gx-kicker">INTERNATIONAL TECHNOLOGY EXHIBITION</p>
          <h2>Showcase Your Capabilities. Build International Connections.</h2>
          <ul className="gx-facts">
            <li>
              <strong>{boothInventory.maximum}</strong> Maximum exhibition booths
            </li>
            <li>
              <strong>2</strong> Full exhibition days
            </li>
            <li>
              <strong>4</strong> Complimentary delegate passes per booth
            </li>
            <li>
              <strong>1</strong> VIP Lounge entitlement per exhibiting company
            </li>
          </ul>
          <p className="gx-quiet">
            GMF Business Connect eligibility · International professional networking · Digital
            exhibitor directory
          </p>
          <div className="gx-actions">
            <Button variant="hero" className="gx-cta-primary" asChild>
              <Link to="/floor-plan">
                Explore Exhibition Opportunities <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <Link to="/exhibition" className="gx-link">
            View Exhibition Information <ArrowUpRight />
          </Link>
        </div>
        {photo && (
          <figure className="gx-figure">
            <img
              src={photo.full}
              alt="Existing campus space at Cambridge Institute of Technology"
              loading="lazy"
              decoding="async"
            />
            <figcaption>Existing campus space · Proposed exhibition configuration</figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}

function BusinessConnect() {
  const { data } = useSuspenseQuery(inventoryOptions);
  const flags = data.activation as Record<string, unknown> | null;
  const open = flags?.["business_connect_enabled"] === true;
  return (
    <section className="gx-connect">
      <div className="container gx-split">
        <div>
          <p className="gx-kicker">GMF BUSINESS CONNECT</p>
          <h2>Meaningful Connections. Strategic Opportunities.</h2>
          <p>
            Discover relevant companies, research institutions and industry professionals, and
            prepare your meeting agenda before arriving in Bengaluru.
          </p>
          <p className="gx-status gx-status-dark">
            <span aria-hidden="true" />
            {open ? "Available to registered participants" : "Opening Soon"}
          </p>
          <Link to="/b2b" className="gx-link gx-link-light">
            Explore B2B &amp; Scientific Meetings <ArrowUpRight />
          </Link>
        </div>
        <ol className="gx-connect-steps">
          {[
            ["Participant discovery", "Find organizations by sector and capability."],
            ["Company and institution profiles", "Present what you offer and what you seek."],
            ["Business and research matchmaking", "Opt-in suggestions based on shared interests."],
            ["Meeting requests", "Contact details shared only with permission."],
            ["B2B scheduling", "Reserve meeting slots across both event days."],
            ["Personal event agenda", "Sessions and meetings in one plan."],
          ].map(([t, d]) => (
            <li key={t}>
              <strong>{t}</strong>
              <span>{d}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Venue({ settings }: { settings: PublicPlatformData["eventSettings"] }) {
  const spaces = [
    { photo: media.auditorium, title: "Main Auditorium", to: "/programme" as const },
    { photo: media.seminar, title: "Panels, presentations & workshops", to: "/panels" as const },
    { photo: media.campus, title: settings.venue_name, to: "/venue" as const },
  ];
  return (
    <section className="gx-venue">
      <div className="container">
        <div className="gx-head gx-head-row">
          <div>
            <p className="gx-kicker">CONFERENCE &amp; VENUE</p>
            <h2>A campus built for dialogue.</h2>
          </div>
          <p>
            Main auditorium, seminar halls, exhibition hall, lawn area, VIP lounge, and hospitality
            zones at {settings.venue_name}, {settings.venue_city}.
          </p>
        </div>
        <div className="gx-venue-grid">
          {spaces.map((s) => (
            <Link to={s.to} key={s.title}>
              <img
                src={s.photo}
                alt={`${s.title}, existing facility`}
                loading="lazy"
                decoding="async"
              />
              <span>
                {s.title} <ArrowUpRight />
              </span>
            </Link>
          ))}
        </div>
        <p className="gx-venue-links">
          <Link to="/workshops">Workshops</Link>
          <Link to="/company-presentations">Company presentations</Link>
          <Link to="/speakers">Speakers</Link>
          <Link to="/food-truck-village">Hospitality &amp; Dining</Link>
          <Link to="/travel">Travel Guide</Link>
        </p>
      </div>
    </section>
  );
}

function Vip() {
  return (
    <section className="gx-vip">
      <div className="container gx-split">
        <figure className="gx-figure">
          <img
            src={media.lounge}
            alt="CHOSS lounge, Cambridge Institute of Technology"
            loading="lazy"
            decoding="async"
          />
          <figcaption>CHOSS, Cambridge Institute of Technology</figcaption>
        </figure>
        <div>
          <p className="gx-kicker">VIP &amp; EXECUTIVE LOUNGE</p>
          <h2>An Exclusive Setting for Executive Dialogue.</h2>
          <p>
            Curated executive hospitality designed for government delegations, speakers,
            institutional leaders, sponsors, and exhibiting leadership.
          </p>
          <ul className="gx-access">
            <li>Government representatives</li>
            <li>Official speakers</li>
            <li>Organizers and co-organizers</li>
            <li>Official sponsors</li>
            <li>Designated exhibiting company leadership</li>
          </ul>
          <Link to="/vip-lounge" className="gx-link">
            About the VIP Lounge <ArrowUpRight />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Sponsorship({ tiers }: { tiers: PublicPlatformData["sponsorshipTiers"] }) {
  return (
    <section className="gx-sponsor">
      <div className="container gx-sponsor-grid">
        <div>
          <p className="gx-kicker">STRATEGIC SPONSORSHIP</p>
          <h2>Position Your Organization at the Next Frontier.</h2>
          <p className="gx-sponsor-status">
            Align your brand with international space science, aerospace innovation, and global
            industry delegations.
          </p>
          <div className="gx-tier-mini-grid">
            {tiers.map((t) => (
              <div key={t.code} className={`gx-booth-mini gx-booth-mini--${t.code}`}>
                <strong>{t.name}</strong>
                <span>
                  {formatInrFromMinor(t.price_minor)} · {t.slot_count}{" "}
                  {t.slot_count === 1 ? "Opportunity" : "Opportunities"}
                </span>
              </div>
            ))}
          </div>
          <div className="gx-actions">
            <Button variant="hero" size="lg" className="gx-cta-primary" asChild>
              <Link to="/sponsorship" hash="proposal">
                Become a Sponsor <ArrowUpRight />
              </Link>
            </Button>
            <Button variant="heroOutline" size="lg" asChild>
              <Link to="/sponsorship">
                Request Sponsorship Details <ArrowUpRight />
              </Link>
            </Button>
          </div>
        </div>
        <div className="gx-sponsor-count" aria-hidden="true">
          <strong>07</strong>
          <span>Total Sponsorship Opportunities</span>
        </div>
      </div>
    </section>
  );
}

function Registration({ tiers }: { tiers: PublicPlatformData["ticketCategories"] }) {
  return (
    <section className="gx-registration">
      <div className="container">
        <div className="gx-head gx-head-row">
          <div>
            <p className="gx-kicker">DELEGATE PASS CATEGORIES</p>
            <h2>Open to science and industry.</h2>
          </div>
          <p>
            Delegate, student, academic, and research participation categories across both
            conference days.
          </p>
        </div>
        <dl className="gx-fees">
          {tiers.map((t) => (
            <div key={t.code}>
              <dt>{t.name}</dt>
              <dd>
                {formatInrFromMinor(t.price_minor)} · {t.duration_label} · {t.benefits.join(", ")}
              </dd>
            </div>
          ))}
        </dl>
        <div className="gx-registration-foot">
          <p className="gx-status">
            <span aria-hidden="true" />
            Complimentary options available for eligible students, colleges &amp; research
            organisations
          </p>
          <Button variant="hero" className="gx-cta-primary" asChild>
            <Link to="/registration">
              Register Your Interest <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

function HomeFaq() {
  return (
    <section className="gx-faq-band">
      <div className="container">
        <div className="gx-head gx-head-row">
          <div>
            <p className="gx-kicker">FREQUENTLY ASKED QUESTIONS</p>
            <h2>Key participation details.</h2>
          </div>
          <Link to="/faq" className="gx-link">
            All FAQs <ArrowUpRight />
          </Link>
        </div>
        <div className="faq-list">
          {homeFaqs.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
