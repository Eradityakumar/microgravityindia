import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { publicPages, media, type PublicPageKey } from "@/lib/india-public";
import { themes, allianceSummary, coOrganizers } from "@/lib/gmf-content";
import { OrganizerList, ConnectionMap } from "./editorial";
import { InterestForm } from "./interest-form";
import { VenueGallery } from "./venue-gallery";
import { ProgrammeAgenda } from "./programme-agenda";
import { FloorPlan } from "./floor-plan";
import { SpeakersDirectory } from "./speakers-directory";
import { ExhibitionBookingSection } from "./exhibition-booking";
import { indiaPhotos } from "@/lib/india-media";
const workshopThemes = [
  "Introduction to Microgravity Research",
  "Scientific Experiment Design",
  "From Laboratory to Orbit",
  "Advanced Additive Manufacturing",
  "Orbital Research Infrastructure",
  "Scientific Payload Access",
  "RF and Connectivity",
  "International Commercialisation and Soft-Landing",
];
const strategicAreas = [
  "Space security and infrastructure resilience",
  "Aerospace and defence innovation",
  "Civil and defence dual-use technologies",
  "Secure satellite communications",
  "Cybersecurity",
  "Space situational awareness",
  "Advanced materials",
  "Additive manufacturing",
  "Robotics and autonomous systems",
  "Electronics, photonics and semiconductors",
  "Artificial intelligence and data technologies",
  "Industrial resilience and supply-chain security",
  "International research and industrial cooperation",
];
const strategicSessions = [
  "The Future of Space Security and Strategic Resilience",
  "Defence Innovation and Dual-Use Technologies",
  "Secure Space Infrastructure and Communications",
  "Advanced Manufacturing for Aerospace and Defence",
  "International Industrial Cooperation",
  "Strategic Technology Investment",
  "Cybersecurity and Critical Infrastructure Protection",
  "Responsible Innovation and Technology Governance",
];
function StrategicSessions() {
  return (
    <>
      <p className="eyebrow">STRATEGIC TECHNOLOGY SESSIONS · PROPOSED</p>
      <div className="editorial-list">
        {strategicSessions.map((t, i) => (
          <div key={t}>
            <span>{String(i + 1).padStart(2, "0")}</span>
            <h3>{t}</h3>
            <span>Proposed session</span>
          </div>
        ))}
      </div>
      <p className="small-note">
        Proposed topics only. No speakers, organizations or government participation are confirmed.
      </p>
    </>
  );
}
const zones = [
  "Global Microgravity Main Stage",
  "International Panel Discussion Room",
  "Company Presentation Room",
  "Scientific and Technical Workshop Room",
  "International Exhibition",
  "VIP & Executive Lounge",
  "B2B & Scientific Networking Centre",
  "Government & Investor Meeting Rooms",
  "International Food Truck Village",
  "Media & Interview Centre",
  "Registration & Accreditation",
  "Scientific Poster Area",
];
const questions = [
  [
    "When and where is GMF India?",
    "Global Microgravity Forum India 2027 is planned for 15–16 February 2027 at Cambridge Institute of Technology, Bengaluru, Karnataka, India.",
  ],
  [
    "How do delegate passes and registration work?",
    "Delegate categories include Visitor Pass, Silver Pass, Gold Pass, and Platinum Pass, along with complimentary access pathways for verified students, colleges, and research institutions. Register your interest on the Registration page to receive updates when public ticketing launches.",
  ],
  [
    "How can my organisation exhibit at GMF India 2027?",
    "Explore Associate (2 × 2 m), Silver (3 × 3 m), Gold (4 × 3 m), and Platinum (6 × 3 m) exhibition booth options on the Exhibition page and submit an enquiry with your preferred category.",
  ],
  [
    "What is included with an exhibitor booth?",
    "Confirmed exhibitor packages include complimentary team delegate credentials, dedicated exhibition access across both days, GMF Business Connect partnering access, and executive networking privileges.",
  ],
  [
    "Are speakers and programme sessions confirmed?",
    "Confirmed speakers and approved conference sessions are published on the Speakers and Programme pages as they are announced. Additional updates appear as To Be Announced.",
  ],
  [
    "Who can access the VIP & Executive Lounge?",
    "Access is designed for government representatives, official speakers, organising partners, confirmed sponsors, and designated exhibitor leadership with individual credential verification.",
  ],
  [
    "Are travel and accommodation arranged separately?",
    "Delegates manage their own flights, visas, and hotel reservations. Campus connectivity and Bengaluru travel notes are available on the Venue and Travel pages.",
  ],
];
export function PublicPage({ page }: { page: PublicPageKey }) {
  const data = publicPages[page];
  return (
    <main className={`public-editorial${page === "organizers" ? " alliance-editorial" : ""}`}>
      <section className="editorial-cover">
        <img
          src={data.image}
          alt={
            page === "venue" || page === "travel" || page === "organizers"
              ? "Cambridge Institute of Technology campus"
              : page === "programme" ||
                  page === "speakers" ||
                  page === "call-for-speakers" ||
                  page === "archive"
                ? "Existing Cambridge Institute of Technology auditorium"
                : page === "vip-lounge"
                  ? "Existing campus lounge"
                  : page === "exhibition"
                    ? "International Space Station robotic infrastructure"
                    : page === "defence-and-dual-use"
                      ? "Earth's horizon seen from orbit"
                      : page === "science-and-technology"
                        ? "NASA laboratory investigation of microgravity protein crystal research"
                        : "Scientific or existing venue photography for GMF India"
          }
          fetchPriority="high"
        />
        <div className="editorial-cover-shade" />
        <div className="container">
          <Link to="/" className="breadcrumb">
            GMF INDIA 2027 <ArrowRight size={12} /> {data.label}
          </Link>
          <p className="eyebrow">{data.label.toUpperCase()}</p>
          <h1>{data.title}</h1>
          <p>{data.intro}</p>
        </div>
      </section>
      <section className="public-content container">
        {page === "about" && (
          <div className="editorial-two-columns">
            <h2>
              Science without borders.
              <br />
              Innovation beyond gravity.
            </h2>
            <div>
              <p>
                GMF India brings international research institutions, industry, entrepreneurs and
                investors into a shared conversation about microgravity research and the emerging
                orbital economy.
              </p>
              <p>
                Switzerland is part of the initiative’s international origins and collaboration
                narrative. Bengaluru is the destination for the only event promoted on this website.
              </p>
              <p>
                GMF is independent. It is not a space agency, launch provider or orbital operator,
                and does not guarantee access to space, commercial outcomes or government support.
              </p>
              <p>
                {allianceSummary}. Galactic 3D, Cambridge Institute of Technology and Space Systems
                Innovation Platform (SSIP) organize the forum with {coOrganizers.length}
                international co-organizers.
              </p>
              <Link to="/organizers" className="text-link">
                The organizing alliance <ArrowUpRight />
              </Link>
              <Link to="/swiss-india-collaboration" className="text-link">
                The international collaboration <ArrowUpRight />
              </Link>
            </div>
          </div>
        )}
        {page === "organizers" && (
          <>
            <p className="eyebrow alliance-page-kicker">INTERNATIONAL ORGANIZING ALLIANCE</p>
            <OrganizerList details />
            <p className="small-note">
              Original institutional logos are presented as supplied. Institutional profiles and
              final publication permissions remain subject to review.
            </p>
          </>
        )}
        {page === "programme" && (
          <>
            <ProgrammeAgenda />
            <StrategicSessions />
          </>
        )}
        {page === "defence-and-dual-use" && (
          <>
            <div className="editorial-two-columns">
              <h2>
                Strategic resilience.
                <br />
                Scientific excellence.
              </h2>
              <div>
                <p>
                  Defence, security and dual-use technologies stand alongside space, microgravity,
                  pharmaceuticals, biotechnology, advanced manufacturing and investment as a
                  strategic pillar of GMF India. The forum keeps its scientific identity and is not
                  an exclusively defence event.
                </p>
                <p>
                  The focus is institutional collaboration, technological capability, research,
                  industrial partnerships and responsible innovation.
                </p>
              </div>
            </div>
            <p className="eyebrow">STRATEGIC AREAS</p>
            <div className="editorial-list">
              {strategicAreas.map((a, i) => (
                <div key={a}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <h3>{a}</h3>
                  <ArrowUpRight />
                </div>
              ))}
            </div>
            <StrategicSessions />
            <div className="editorial-two-columns">
              <h2>Confidentiality first.</h2>
              <div>
                <p>
                  No sensitive technical information or restricted operational specifications are
                  published. Do not submit classified information or controlled technical
                  documentation through any form on this website.
                </p>
                <p>
                  Submissions in this area receive administrative review, and export-control,
                  technology-transfer, data-protection and confidentiality requirements apply. No
                  government, military or institutional endorsement is implied without formal
                  authorization.
                </p>
                <div className="inline-actions">
                  <Button variant="outline" asChild>
                    <Link to="/exhibition">
                      Strategic technology exhibition <ArrowUpRight />
                    </Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/b2b">
                      Institutional meetings <ArrowUpRight />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
            <InterestForm kind="b2b" />
          </>
        )}
        {page === "floor-plan" && <FloorPlan />}
        {page === "venue" && (
          <>
            <VenueGallery />
            <h2>Proposed event facilities & spaces.</h2>
            <div className="editorial-list">
              {[
                [
                  "Main Auditorium",
                  "Proposed venue for opening keynote, plenary panels, and international sessions",
                ],
                [
                  "Seminar Halls",
                  "Dedicated rooms for scientific workshops, technical sessions, and industry briefings",
                ],
                [
                  "Exhibition Area",
                  "Proposed exhibition hall dedicated to aerospace, microgravity, biotechnology, and advanced manufacturing showcases",
                ],
                ["Lawn Area", "Proposed outdoor hospitality and Food-Truck Village space"],
                ["VIP Lounge", "Proposed restricted executive dialogue setting (CHOSS lounge)"],
                [
                  "Food-Truck Village",
                  "Proposed outdoor dining and informal networking area (vendors unconfirmed)",
                ],
              ].map(([facility, desc], i) => (
                <div key={facility}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{facility}</h3>
                    <p>{desc}</p>
                  </div>
                  <span>Proposed · subject to approval</span>
                </div>
              ))}
            </div>
            <div className="gmf-venue-map-block">
              <p className="eyebrow">PROPOSED VENUE LOCATION · BENGALURU, INDIA</p>
              <h3>Cambridge Institute of Technology, K.R. Puram, Bengaluru</h3>
              <div className="gmf-map-frame">
                <iframe
                  title="Map of Cambridge Institute of Technology, Bengaluru"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=77.690%2C13.005%2C77.720%2C13.025&layer=mapnik&marker=13.0145%2C77.7042"
                  loading="lazy"
                />
              </div>
              <p className="small-note">
                Photographs show existing facilities, not installed GMF branding or an approved
                event configuration. Room allocations and certified capacities require technical
                review.
              </p>
              <div className="inline-actions">
                <Button variant="outline" asChild>
                  <a
                    href="https://engg.cambridge.edu.in/infrastructure/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Official campus infrastructure <ArrowUpRight />
                  </a>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/travel">
                    Airport, transport & travel guide <ArrowUpRight />
                  </Link>
                </Button>
              </div>
            </div>
          </>
        )}
        {page === "science-and-technology" && (
          <>
            <div className="editorial-list">
              {themes.map(([title, text], i) => (
                <div key={title}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                  <ArrowUpRight />
                </div>
              ))}
            </div>
            <p className="small-note">
              Microgravity research does not automatically produce superior products or medical
              benefits. Results depend on experimental design and terrestrial validation.
            </p>
          </>
        )}
        {page === "swiss-india-collaboration" && (
          <>
            <div className="collaboration-detail">
              <ConnectionMap />
            </div>
            <div className="editorial-two-columns">
              <h2>Knowledge in both directions.</h2>
              <div>
                <p>
                  Switzerland contributes precision engineering, pharmaceutical and biotechnology
                  ecosystems, applied research and international innovation networks. India
                  contributes engineering capability, scientific talent, biotechnology,
                  entrepreneurship and commercial space innovation.
                </p>
                <p>
                  GMF India creates a setting to explore joint research, industrial partnerships,
                  talent exchange, technology transfer and investment. India is not a subsidiary of
                  Switzerland. No official government initiative or endorsement is implied.
                </p>
              </div>
            </div>
          </>
        )}
        {page === "exhibition" && (
          <>
            <div className="editorial-two-columns">
              <h2>
                Scientific capability.
                <br />
                Industrial possibility.
              </h2>
              <div>
                <p>
                  The proposed exhibition covers space technology, scientific payloads,
                  pharmaceuticals, biotechnology, advanced materials, additive manufacturing,
                  orbital infrastructure, robotics and telecommunications.
                </p>
                <p>
                  A dedicated strategic technology category within the same exhibition welcomes
                  aerospace, defence, security and dual-use companies.
                </p>
                <p>
                  Exhibition packages span Associate (2 × 2 m), Silver (3 × 3 m), Gold (4 × 3 m),
                  and Platinum (6 × 3 m) booths tailored for startups, research organisations, and
                  global aerospace leaders.
                </p>
                <div className="inline-actions">
                  <Button variant="outline" asChild>
                    <Link to="/exhibitors">
                      Exhibitor directory <ArrowUpRight />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
            <ExhibitorBenefits />
            <ExhibitionBookingSection />
          </>
        )}
        {page === "sponsorship" && (
          <p>
            <Link to="/sponsorship">Become a Sponsor</Link> or request sponsorship partnership
            details tailored to your organisation.
          </p>
        )}
        {page === "workshops" && (
          <>
            <div className="editorial-list">
              {workshopThemes.map((w, i) => (
                <div key={w}>
                  <span>0{i + 1}</span>
                  <h3>{w}</h3>
                  <span>Proposed theme</span>
                </div>
              ))}
            </div>
            <p className="small-note">
              Instructors, schedule, rooms, eligibility and capacities await approval. No workshop
              places are reserved through this expression of interest.
            </p>
            <InterestForm kind="workshop" />
          </>
        )}
        {page === "speakers" && <SpeakersDirectory />}
        {page === "call-for-speakers" && <InterestForm kind="speaker" />}
        {page === "company-presentations" && (
          <>
            <div className="editorial-two-columns">
              <h2>
                Technology showcases.
                <br />
                Industrial partnership.
              </h2>
              <p>
                Introduce your technology, research capabilities and collaboration opportunities.
                Eligibility, presentation length, selection criteria and approved schedules will be
                announced before programme confirmation.
              </p>
            </div>
            <InterestForm kind="company" />
          </>
        )}
        {page === "panels" && (
          <>
            <div className="editorial-list">
              {[
                "The Global Microgravity Economy",
                "Space Biotechnology",
                "Pharmaceutical Innovation",
                "Orbital Infrastructure",
                "Advanced Manufacturing",
                "Investment",
                "International Industrial Cooperation",
                "Space Security and Strategic Resilience",
                "Defence Innovation and Dual-Use Technologies",
              ].map((t, i) => (
                <div key={t}>
                  <span>0{i + 1}</span>
                  <h3>{t}</h3>
                  <span>Proposed discussion</span>
                </div>
              ))}
            </div>
            <Button asChild>
              <Link to="/call-for-speakers">
                Contribute a perspective <ArrowUpRight />
              </Link>
            </Button>
          </>
        )}
        {(page === "investment" || page === "b2b") && (
          <>
            <div className="editorial-two-columns">
              <h2>
                Meaningful connections.
                <br />
                Shared possibilities.
              </h2>
              <div>
                <p>
                  Explore scientific partnerships, industrial cooperation, investment discussions
                  and project development across space, aerospace, defence, security and dual-use
                  technologies, including government and institutional meetings. Meeting
                  participation is opt-in, and private contact details are never published.
                </p>
                <p>
                  Scheduling, invitation criteria and participant access await review. A request
                  does not guarantee an investment, meeting or confirmed attendance.
                </p>
              </div>
            </div>
            <Button variant="outline" asChild>
              <Link to="/business-connect">
                GMF Business Connect for confirmed participants <ArrowUpRight />
              </Link>
            </Button>
            <InterestForm kind={page === "b2b" ? "b2b" : "investment"} />
          </>
        )}
        {page === "vip-lounge" && <VipLounge />}
        {page === "food-truck-village" && (
          <div className="editorial-two-columns">
            <h2>Innovation meets culture.</h2>
            <div>
              <p>
                A proposed outdoor space for Indian and international cuisine, informal
                conversations and shared hospitality. No vendors, menu offerings or included meals
                are confirmed.
              </p>
              <p>
                The existing campus photograph is not an installed food village or concept
                rendering.
              </p>
              <Link to="/contact" className="text-link">
                Hospitality enquiries <ArrowUpRight />
              </Link>
            </div>
          </div>
        )}
        {page === "travel" && (
          <>
            <div className="editorial-two-columns">
              <h2>
                Your destination.
                <br />
                Bengaluru.
              </h2>
              <div>
                <p>
                  <strong>Proposed Venue:</strong> Cambridge Institute of Technology, K.R. Puram,
                  Bengaluru, Karnataka, India.
                </p>
                <p>
                  <strong>Airport Connectivity:</strong> Kempegowda International Airport (BLR)
                  serves domestic and international arrivals approximately 30–35 km from K.R. Puram
                  via Outer Ring Road / Old Madras Road depending on traffic conditions.
                </p>
                <p>
                  <strong>Local Transport:</strong> Namma Metro Purple Line (Krishnarajapura /
                  Baiyappanahalli corridor), Bengaluru suburban rail at Krishnarajapuram (KJM), and
                  app-based cabs serve the eastern Bengaluru corridor. Event shuttle schedules are
                  not yet confirmed.
                </p>
                <p>
                  <strong>Accommodation Notice:</strong> No official hotel blocks, negotiated room
                  rates, or travel packages are finalized. Do not book non-refundable travel on the
                  basis of unconfirmed invitations.
                </p>
                <p>
                  No visa guarantees are offered. GMF is independent of Aero India; no scheduling or
                  official partnership claim is made.
                </p>
                <Button variant="outline" asChild>
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Cambridge+Institute+of+Technology+Bengaluru"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Search campus on Google Maps <ArrowUpRight />
                  </a>
                </Button>
              </div>
            </div>
            <div className="faq-list">
              {[
                [
                  "Are official hotel partnerships or airport shuttles confirmed?",
                  "No. Hotel recommendations and shuttle schedules remain subject to committee confirmation and will be published only when approved.",
                ],
                [
                  "Which airport should international delegates fly into?",
                  "Kempegowda International Airport (BLR), Bengaluru.",
                ],
                [
                  "Does GMF India issue visa invitation letters automatically?",
                  "No. Invitation letters for visa support are only considered for confirmed, verified participants after registration approval.",
                ],
              ].map(([q, a]) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </>
        )}
        {page === "registration" && (
          <p>
            Explore Visitor, Silver, Gold, and Platinum pass categories or complimentary options for
            students and research institutions.{" "}
            <Link to="/registration">Register Your Interest</Link>.
          </p>
        )}
        {page === "contact" && <InterestForm kind="contact" />}
        {page === "media" && (
          <>
            <div className="editorial-two-columns">
              <h2>
                Approved information.
                <br />
                Authentic imagery.
              </h2>
              <p>
                Press releases, approved logos, fact sheets and media accreditation arrangements
                await organizer review. Supplied venue photographs remain subject to final
                publication-rights confirmation.
              </p>
            </div>
            <InterestForm kind="media" />
          </>
        )}
        {(page === "news" || page === "exhibitors" || page === "archive") && (
          <div className="announcement-editorial">
            <span>→</span>
            <div>
              <p className="eyebrow">ANNOUNCEMENTS PENDING</p>
              <h2>
                {page === "news"
                  ? "Official updates, when they are ready."
                  : page === "exhibitors"
                    ? "Confirmed exhibitors, after approval."
                    : "Verified outcomes, after the event."}
              </h2>
              <p>No unapproved announcements, exhibitors or results are published.</p>
              <Link to={page === "exhibitors" ? "/exhibition" : "/contact"} className="text-link">
                {page === "exhibitors" ? "Express exhibitor interest" : "Contact the organizers"}{" "}
                <ArrowUpRight />
              </Link>
            </div>
          </div>
        )}
        {page === "faq" && (
          <div className="faq-list">
            {questions.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        )}
      </section>
      <section className="public-page-closing">
        <div className="container">
          <span>15-16 FEBRUARY 2027 · BENGALURU</span>
          <Link to="/registration">
            Beyond gravity. Beyond borders. <ArrowUpRight />
          </Link>
        </div>
      </section>
    </main>
  );
}

function ExhibitorBenefits() {
  return (
    <section className="booth-includes" aria-labelledby="booth-includes-title">
      <p className="eyebrow">EXHIBITOR EXPERIENCE</p>
      <h2 id="booth-includes-title">Every booth includes</h2>
      <dl className="booth-includes-grid">
        <div className="booth-includes-lead">
          <dt>4</dt>
          <dd>
            <strong>Complimentary Delegate Passes</strong>
            Individually registered, full two-day credentials for your team.
          </dd>
        </div>
        <div className="booth-includes-lead">
          <dt>1</dt>
          <dd>
            <strong>Exclusive VIP Lounge Access</strong>
            One designated representative per exhibiting company.
          </dd>
        </div>
        <div>
          <dt>2 days</dt>
          <dd>
            <strong>Full Exhibition Access</strong>
            Conference, panels, company presentations and the international exhibition.
          </dd>
        </div>
        <div>
          <dt>B2B</dt>
          <dd>
            <strong>GMF Business Connect</strong>
            Matchmaking and meeting scheduling with international participants.
          </dd>
        </div>
        <div>
          <dt>Global</dt>
          <dd>
            <strong>International Professional Networking</strong>
            Scientific, industrial and institutional delegations from Switzerland, India and beyond.
          </dd>
        </div>
      </dl>
      <p className="booth-includes-note">
        Applies across Associate (2 × 2 m), Silver (3 × 3 m), Gold (4 × 3 m) and Platinum (6 × 3 m)
        exhibition categories. Workshops are subject to schedule availability.
      </p>
    </section>
  );
}
const loungeExperiences = [
  "Government and institutional networking",
  "Executive-level discussions",
  "International scientific collaboration",
  "Strategic industrial partnerships",
  "Sponsor hospitality",
  "Private business conversations",
];
const loungeAccess = [
  "Government representatives",
  "Official speakers",
  "Organizers",
  "Co-organizers",
  "Official sponsors",
  "One designated representative per confirmed exhibiting company",
];
function VipLounge() {
  return (
    <>
      <div className="vip-photos">
        {[indiaPhotos[4], indiaPhotos[5], indiaPhotos[6]].map((p) => (
          <figure key={p.full}>
            <img
              src={p.full}
              alt={`CHOSS lounge, Cambridge Institute of Technology: ${p.title.toLowerCase()}`}
              loading="lazy"
            />
            <figcaption>{p.title} · CHOSS, Cambridge Institute of Technology</figcaption>
          </figure>
        ))}
      </div>
      <div className="editorial-two-columns">
        <div>
          <p className="eyebrow">THE EXPERIENCE</p>
          <ul className="vip-list">
            {loungeExperiences.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow">RESTRICTED ACCESS</p>
          <ul className="vip-list">
            {loungeAccess.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p>
            VIP access is not sold and cannot be added at checkout. It is not included with
            delegate, student or R&D institution registrations. Each entitlement is individually
            assigned to an existing confirmed credential, is non-transferable, and is verified by QR
            code at the lounge entrance. Photographs show existing campus facilities; final lounge
            arrangements require approval.
          </p>
        </div>
      </div>
    </>
  );
}
