import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Search, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { speakerCategories, type SpeakerCategory } from "@/lib/gmf-content";
import { publicPlatformOptions } from "@/lib/public-queries";

export function SpeakersDirectory() {
  const { data } = useQuery(publicPlatformOptions);
  const speakers = data?.speakers ?? [];
  const [category, setCategory] = useState<SpeakerCategory | "all">("all");
  const [query, setQuery] = useState("");

  const needle = query.trim().toLowerCase();
  const filtered = speakers.filter((s) => {
    if (category !== "all" && s.category !== category) return false;
    if (!needle) return true;
    return [s.full_name, s.designation, s.organization, s.country, s.session_title, s.bio].some(
      (f) => f.toLowerCase().includes(needle),
    );
  });

  return (
    <div className="gmf-directory">
      <div className="gmf-directory-controls">
        <div className="gmf-filter-pills" role="tablist" aria-label="Speaker category">
          <Button
            type="button"
            variant={category === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setCategory("all")}
          >
            All categories
          </Button>
          {(Object.entries(speakerCategories) as [SpeakerCategory, string][]).map(
            ([key, label]) => (
              <Button
                key={key}
                type="button"
                variant={category === key ? "default" : "outline"}
                size="sm"
                onClick={() => setCategory(key)}
              >
                {label}
              </Button>
            ),
          )}
        </div>
        <label className="gmf-search-field">
          <Search size={16} aria-hidden="true" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search confirmed speakers, organisations, countries…"
            aria-label="Search confirmed speakers"
          />
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="announcement-editorial">
          <span>
            <Users size={24} />
          </span>
          <div>
            <p className="eyebrow">CONFIRMED SPEAKERS · AWAITING PUBLICATION</p>
            <h2>
              {speakers.length === 0
                ? "Confirmed speakers to be announced."
                : "No confirmed speakers match your filters."}
            </h2>
            <p>
              Only confirmed and committee-approved speakers and panel members are published here.
              Prospective invitees remain private in administration.
            </p>
            <div className="inline-actions">
              {query || category !== "all" ? (
                <Button
                  variant="outline"
                  onClick={() => {
                    setCategory("all");
                    setQuery("");
                  }}
                >
                  Reset filters
                </Button>
              ) : null}
              <Button asChild>
                <Link to="/call-for-abstracts">
                  Call for Abstracts & Speakers <ArrowUpRight />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="gmf-speaker-cards">
          {filtered.map((s) => (
            <article key={s.id} className="gmf-speaker-card">
              <div className="gmf-speaker-head">
                {s.photo_url ? (
                  <img src={s.photo_url} alt={s.full_name} loading="lazy" />
                ) : (
                  <div className="gmf-speaker-initials" aria-hidden="true">
                    {s.full_name
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((w) => w.charAt(0))
                      .join("")
                      .toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="eyebrow">
                    {speakerCategories[s.category as SpeakerCategory] ?? s.category} · CONFIRMED
                  </p>
                  <h3>{s.full_name}</h3>
                  <p className="gmf-speaker-meta">
                    {[s.designation, s.organization, s.country].filter(Boolean).join(" · ")}
                  </p>
                </div>
              </div>
              {s.bio && <p className="gmf-speaker-bio">{s.bio}</p>}
              {(s.session_title || s.session_details) && (
                <div className="gmf-speaker-session">
                  <strong>{s.session_title || "Confirmed session"}</strong>
                  {s.session_details && <p>{s.session_details}</p>}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
