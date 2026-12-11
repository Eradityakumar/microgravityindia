import gmfLogo from "@/assets/gmf-india-logo.asset.json";
import { Link, useLocation } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { Menu, X, ArrowUpRight, ArrowRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { primaryNav } from "@/lib/india-public";
import { allianceSummary } from "@/lib/gmf-content";
import { EventAction } from "./event-action";

const navGroups = [
  {
    label: "Summit",
    items: [
      { to: "/about", label: "About GMF India" },
      { to: "/partners", label: "Organising Partners" },
      { to: "/venue", label: "Venue & Travel" },
    ],
  },
  {
    label: "Programme",
    items: [
      { to: "/programme", label: "Conference Programme" },
      { to: "/speakers", label: "Speakers & Panels" },
      { to: "/call-for-abstracts", label: "Call for Abstracts" },
      { to: "/workshops", label: "Scientific Workshops" },
    ],
  },
  {
    label: "Participate",
    items: [
      { to: "/registration", label: "Registration & Passes" },
      { to: "/exhibition", label: "Exhibition & Booths" },
      { to: "/sponsorship", label: "Sponsorship" },
      { to: "/b2b", label: "B2B & Scientific Meetings" },
    ],
  },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 30);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    setOpen(false);
    setOpenGroup(null);
  }, [pathname]);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenGroup(null);
      }
    }
    function handleEsc(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenGroup(null);
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  return (
    <header className={`premium-header ${scrolled ? "is-scrolled" : ""} ${open ? "is-open" : ""}`}>
      <div className="premium-header-inner">
        <Link to="/" className="premium-brand" aria-label="Global Microgravity Forum India home">
          <span className="gmf-wordmark gmf-logo-mark">
            <img src={gmfLogo.url} alt="GMF India" width={464} height={314} />
            <span>2027</span>
          </span>
          <span className="brand-fullname">
            GLOBAL
            <br />
            MICROGRAVITY
            <br />
            FORUM
          </span>
        </Link>
        <nav ref={navRef} className="premium-desktop-nav" aria-label="Main navigation">
          <Link to="/" activeProps={{ className: "nav-active" }}>
            Home
          </Link>
          {navGroups.map((group) => {
            const isOpen = openGroup === group.label;
            return (
              <div
                key={group.label}
                className="nav-dropdown"
                onMouseEnter={() => setOpenGroup(group.label)}
                onMouseLeave={() => setOpenGroup(null)}
              >
                <button
                  type="button"
                  className="nav-dropdown-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenGroup(isOpen ? null : group.label)}
                >
                  {group.label}
                  <ChevronDown size={13} aria-hidden="true" />
                </button>
                {isOpen && (
                  <div className="nav-dropdown-panel" role="menu">
                    {group.items.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        role="menuitem"
                        activeProps={{ className: "nav-active" }}
                        onClick={() => setOpenGroup(null)}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          <Link to="/contact" activeProps={{ className: "nav-active" }}>
            Contact
          </Link>
        </nav>
        <EventAction label="Registration Soon" className="premium-register" />
        <Button
          variant="navigation"
          size="icon"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open && (
        <nav className="premium-menu container" aria-label="Expanded navigation">
          {[
            ...primaryNav,
            { to: "/organizers", label: "Organizers" },
            { to: "/floor-plan", label: "Floor plan" },
            { to: "/defence-and-dual-use", label: "Defence & dual-use" },
            { to: "/company-presentations", label: "Company presentations" },
            { to: "/b2b", label: "B2B networking" },
            { to: "/vip-lounge", label: "Executive lounge" },
            { to: "/travel", label: "Travel" },
            { to: "/media", label: "Media" },
            { to: "/faq", label: "FAQ" },
            { to: "/contact", label: "Contact" },
          ].map((n) => (
            <Link to={n.to} key={n.to}>
              {n.label}
              <ArrowUpRight />
            </Link>
          ))}
          <Link to="/registration">
            Registration Soon <ArrowRight />
          </Link>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="premium-footer">
      <div className="container">
        <div className="premium-footer-top">
          <div>
            <p className="eyebrow">GLOBAL MICROGRAVITY FORUM INDIA 2027</p>
            <h2>
              Beyond gravity.
              <br />
              Beyond borders.
            </h2>
            <p>
              15–16 February 2027 (Proposed)
              <br />
              Cambridge Institute of Technology · Bengaluru, India
            </p>
          </div>
          <div className="premium-footer-links">
            <Link to="/partners" className="footer-alliance">
              {allianceSummary}
            </Link>
            {[
              { to: "/", label: "Home" },
              { to: "/about", label: "About the forum" },
              { to: "/programme", label: "Programme" },
              { to: "/speakers", label: "Speakers" },
              { to: "/partners", label: "Partners" },
              { to: "/exhibition", label: "Exhibition" },
              { to: "/sponsorship", label: "Sponsorship" },
              { to: "/b2b", label: "B2B Meetings" },
              { to: "/call-for-abstracts", label: "Call for Abstracts" },
              { to: "/registration", label: "Registration" },
              { to: "/venue", label: "Venue" },
              { to: "/contact", label: "Contact" },
              { to: "/privacy", label: "Privacy" },
              { to: "/terms", label: "Terms" },
              { to: "/media-credits", label: "Media credits" },
              { to: "/accessibility", label: "Accessibility" },
            ].map((n) => (
              <Link key={n.to} to={n.to}>
                {n.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="premium-footer-bottom">
          <span>© 2027 Global Microgravity Forum India</span>
          <span>From Switzerland to India. From India to Switzerland.</span>
          <Link to="/admin">
            Administration <ArrowUpRight size={13} />
          </Link>
        </div>
      </div>
    </footer>
  );
}
