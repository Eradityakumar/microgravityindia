import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Clock3, MapPin, SlidersHorizontal, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { programmeCategories, type ProgrammeCategory } from "@/lib/gmf-content";
import { publicPlatformOptions } from "@/lib/public-queries";

export function ProgrammeAgenda() {
  const { data } = useQuery(publicPlatformOptions);
  const sessions = data?.sessions ?? [];
  const [day, setDay] = useState<1 | 2>(1);
  const [category, setCategory] = useState<ProgrammeCategory | "all">("all");

  const daySessions = sessions.filter((s) => {
    if (s.day !== day) return false;
    if (category !== "all" && s.category !== category) return false;
    return true;
  });

  const dateLabel = day === 1 ? "15 February 2027" : "16 February 2027";

  return (
    <div className="agenda">
      <div className="agenda-tabs" role="tablist" aria-label="Programme date">
        {(
          [
            [1, "Day 1 · 15 February 2027"],
            [2, "Day 2 · 16 February 2027"],
          ] as const
        ).map(([d, label]) => (
          <Button
            key={d}
            role="tab"
            aria-selected={day === d}
            variant={day === d ? "default" : "outline"}
            onClick={() => setDay(d)}
          >
            <CalendarDays />
            {label}
          </Button>
        ))}
      </div>
      <div className="agenda-filters">
        <SlidersHorizontal />
        <label>
          Session category
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ProgrammeCategory | "all")}
          >
            <option value="all">All categories</option>
            {(Object.entries(programmeCategories) as [ProgrammeCategory, string][]).map(
              ([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ),
            )}
          </select>
        </label>
      </div>

      {daySessions.length === 0 ? (
        <div className="agenda-empty" aria-live="polite">
          <p className="eyebrow">{dateLabel.toUpperCase()} · ASIA/KOLKATA (PROPOSED)</p>
          <h3>Programme to be announced.</h3>
          <p>
            {category === "all"
              ? "Confirmed session timings, speaker allocations, and room details will be published here once approved by the organizing committee."
              : `No confirmed ${programmeCategories[category].toLowerCase()} are published for Day ${day} yet.`}
          </p>
          {category !== "all" && (
            <Button variant="outline" onClick={() => setCategory("all")}>
              Show all categories
            </Button>
          )}
        </div>
      ) : (
        <div className="agenda-sessions" aria-live="polite">
          {daySessions.map((session) => (
            <article key={session.id} className="agenda-session-card">
              <div className="agenda-session-meta">
                <span>
                  <Clock3 size={14} aria-hidden="true" /> {session.start_time} – {session.end_time}{" "}
                  IST
                </span>
                <span>
                  {programmeCategories[session.category as ProgrammeCategory] ?? session.category}
                </span>
                <span>
                  <MapPin size={14} aria-hidden="true" /> {session.room || "To be announced"}
                </span>
              </div>
              <h3>{session.title}</h3>
              {session.description && <p>{session.description}</p>}
              <p className="agenda-session-speaker">
                <User size={14} aria-hidden="true" />{" "}
                {session.speaker_summary || "Programme to be announced"}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
