import type React from "react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import {
  organizers,
  coOrganizers,
  organizingInstitutions,
  institutionId,
  partnerCategories,
  type PartnerCategory,
} from "@/lib/gmf-content";
import { organizerLogos } from "@/lib/organizer-logos";
import { landPath } from "@/lib/gmf-map";
import { publicPlatformOptions } from "@/lib/public-queries";
import { Button } from "@/components/ui/button";
import { PublicPage } from "./public-page";
import { publicPages, type PublicPageKey } from "@/lib/india-public";
export function OrganizerList({ details = false }: { details?: boolean }) {
  const { data } = useQuery(publicPlatformOptions);
  const confirmedPartners = data?.partners ?? [];
  const [filter, setFilter] = useState<PartnerCategory | "all">("all");
  const filteredExtra =
    filter === "all" ? confirmedPartners : confirmedPartners.filter((p) => p.category === filter);

  return (
    <div className="institution-alliance">
      {(
        [
          ["Organizers", organizers, "principal"],
          ["Co-Organizers", coOrganizers, "co"],
        ] as const
      ).map(([label, institutions, category]) => (
        <section
          className={`alliance-group alliance-group-${category}`}
          key={category}
          aria-label={label}
        >
          <h3 className="alliance-category">
            <span>{label.toUpperCase()}</span>
          </h3>
          <div className="alliance-logo-wall">
            {institutions.map(([name]) => (
              <InstitutionLogo
                key={name}
                name={name}
                role={category === "principal" ? "organizer" : "co-organizer"}
              />
            ))}
          </div>
        </section>
      ))}
      {details && confirmedPartners.length > 0 && (
        <section className="gmf-partners-extra" aria-label="Confirmed organising partners">
          <p className="eyebrow">APPROVED PARTNER DIRECTORY</p>
          <div className="gmf-filter-pills">
            <Button
              type="button"
              size="sm"
              variant={filter === "all" ? "default" : "outline"}
              onClick={() => setFilter("all")}
            >
              All confirmed partners
            </Button>
            {(Object.entries(partnerCategories) as [PartnerCategory, string][]).map(
              ([key, label]) => (
                <Button
                  key={key}
                  type="button"
                  size="sm"
                  variant={filter === key ? "default" : "outline"}
                  onClick={() => setFilter(key)}
                >
                  {label}
                </Button>
              ),
            )}
          </div>
          <div className="gx-partner-cards">
            {filteredExtra.map((p) => (
              <article key={p.id} className="gx-partner-card">
                {p.logo_url && <img src={p.logo_url} alt={`${p.name} logo`} loading="lazy" />}
                <p className="eyebrow">
                  {partnerCategories[p.category as PartnerCategory] ?? p.category} · CONFIRMED
                </p>
                <h3>{p.name}</h3>
                {p.description && <p>{p.description}</p>}
                {p.website_url && (
                  <a
                    href={p.website_url}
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
        </section>
      )}
      {details && (
        <div className="alliance-details">
          <p className="eyebrow">INSTITUTION INFORMATION</p>
          <dl>
            {organizingInstitutions.map(([name, country], i) => (
              <div key={name} id={institutionId(name)}>
                <dt>{name}</dt>
                <dd>
                  {i < organizers.length ? "Organizer" : "Co-Organizer"}
                  {country ? ` · ${country}` : ""}
                </dd>
                {name === "Cellestia Space" && (
                  <dd>Cellestia Space Private Limited · Bengaluru, India</dd>
                )}
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}
function InstitutionLogo({
  name,
  role,
}: {
  name: keyof typeof organizerLogos;
  role: "organizer" | "co-organizer";
}) {
  const logo = organizerLogos[name];
  const p = logo.presentation;
  const LogoArea = logo.href ? "a" : "div";
  const scale = p.scale ?? 1;
  const style = {
    "--logo-w": `${p.maxWidth * scale}px`,
    "--logo-h": `${p.maxHeight * scale}px`,
    "--logo-x": `${p.x ?? 0}px`,
    "--logo-y": `${p.y ?? 0}px`,
  } as React.CSSProperties;
  return (
    <LogoArea
      {...(logo.href ? { href: logo.href, target: "_blank", rel: "noopener noreferrer" } : {})}
      className="alliance-logo-link"
      data-institution={institutionId(name)}
      aria-label={`${name}, ${role}${logo.href ? " (opens in a new tab)" : ""}`}
      style={style}
    >
      <span className="alliance-logo-zone">
        <img
          src={logo.src}
          width={logo.width}
          height={logo.height}
          alt={`${name} logo`}
          loading="lazy"
          decoding="async"
        />
      </span>
      {p.showCaption !== false && (
        <span className="alliance-caption" aria-hidden="true">
          {p.caption}
        </span>
      )}
    </LogoArea>
  );
}
export function ConnectionMap() {
  return (
    <div className="connection-map">
      <svg
        viewBox="0 0 700 260"
        role="img"
        aria-label="Geographically accurate bidirectional collaboration between Lucerne, Switzerland and Bengaluru, India"
      >
        <path
          className="map-grid"
          d="M0 65H700M0 130H700M0 195H700M140 0V260M280 0V260M420 0V260M560 0V260"
        />
        <path className="map-land" d={landPath} />
        <path className="map-connection" d="M152.44 71.8Q380 25 525.48 208.12" />
        <circle className="map-point-swiss" cx="152.44" cy="71.8" r="5" />
        <circle className="map-point-india" cx="525.48" cy="208.12" r="5" />
        <text x="80" y="110">
          LUCERNE
        </text>
        <text x="550" y="230">
          BENGALURU
        </text>
        <path className="map-arrow" d="M343 89l12 1-6 10M376 108l-12-1 6-10" />
      </svg>
      <div>
        SWITZERLAND <span>↔</span> INDIA
      </div>
    </div>
  );
}
export function EditorialPage({ page }: { page: string }) {
  if (!(page in publicPages)) return null;
  return <PublicPage page={page as PublicPageKey} />;
}
