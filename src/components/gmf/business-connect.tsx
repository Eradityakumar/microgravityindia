import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  CalendarPlus,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Globe2,
  LayoutGrid,
  LockKeyhole,
  LogOut,
  MapPin,
  Network,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  UserRound,
  X,
} from "lucide-react";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  bcSectors,
  bcSlots,
  meetingIcs,
  profileSchema,
  slotLabel,
  type ProfileInput,
} from "@/lib/business-connect";
import {
  bcDirectory,
  bcMe,
  bcMeetings,
  bcRequestMeeting,
  bcRespond,
  bcSaveProfile,
  bcMessageThread,
  bcSendMessage,
} from "@/lib/business-connect.functions";
import lounge from "@/assets/india/networking-lounge-full.asset.json";

type Tab = "profile" | "discover" | "meetings";
type DirectoryProfile = Awaited<ReturnType<typeof bcDirectory>>[number];
const tabNames = { profile: "My profile", discover: "Discover partners", meetings: "My meetings" };
const tabIcons = { profile: UserRound, discover: Network, meetings: CalendarDays };

function Notice({ children, error = false }: { children: ReactNode; error?: boolean }) {
  return (
    <p
      className={`bcx-notice${error ? " bcx-notice-error" : ""}`}
      role={error ? "alert" : "status"}
    >
      <ShieldCheck size={18} />
      <span>{children}</span>
    </p>
  );
}
function Empty({
  icon: Icon = Network,
  title,
  children,
}: {
  icon?: typeof Network;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="bcx-empty">
      <Icon size={32} />
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  );
}
function Avatar({ name }: { name: string }) {
  return (
    <span className="bcx-avatar" aria-hidden="true">
      {name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w.charAt(0))
        .join("")
        .toUpperCase()}
    </span>
  );
}

export function BusinessConnectPage() {
  const queryClient = useQueryClient();
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }
    let alive = true;
    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (alive) {
          setUserId(data.user?.id ?? null);
          setLoading(false);
        }
      })
      .catch(() => {
        if (alive) setLoading(false);
      });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        setUserId(session?.user.id ?? null);
        setLoading(false);
      }
    });
    return () => {
      alive = false;
      data.subscription.unsubscribe();
    };
  }, []);
  return (
    <main className="bcx bcx-app">
      <header className="bcx-app-header bcx-wrap">
        <Link to="/b2b" className="bcx-product">
          <Network />
          <span>
            GMF <strong>BUSINESS CONNECT</strong>
            <small>The International Business &amp; Scientific Partnering Platform.</small>
          </span>
        </Link>
        <div className="bcx-event-mini">
          <CalendarDays size={17} />
          <span>
            15-16 February 2027<small>Bengaluru, India</small>
          </span>
        </div>
        {userId && (
          <Button
            variant="ghost"
            title="Sign out"
            aria-label="Sign out"
            onClick={async () => {
              await supabase.auth.signOut();
              queryClient.clear();
            }}
          >
            <LogOut />
          </Button>
        )}
      </header>
      {loading ? (
        <div className="bcx-wrap bcx-loading" role="status">
          Checking your access…
        </div>
      ) : userId ? (
        <Connect key={userId} userId={userId} />
      ) : (
        <SignIn />
      )}
      <div className="bcx-wrap bcx-app-footer">
        <span>
          <LockKeyhole size={14} /> Private partnering · GMF India 2027
        </span>
        <Link to="/privacy">Privacy</Link>
        <Link to="/b2b">About Business Connect</Link>
      </div>
    </main>
  );
}

function SignIn() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function signInWithGoogle() {
    setBusy(true);
    setError("");
    try {
      const { error: err } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin + "/business-connect" },
      });
      if (err) setError(err.message);
    } catch {
      setError("Sign-in could not be completed. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <section className="bcx-welcome">
        <img src={lounge.url} alt="Networking lounge at Cambridge Institute of Technology" />
        <div className="bcx-wrap">
          <p className="bcx-kicker">YOUR INTERNATIONAL PARTNERING SPACE</p>
          <h1>
            Discover. Connect.
            <br />
            <span>Collaborate.</span>
          </h1>
          <p>
            Meaningful conversations.
            <br />
            New scientific and business possibilities.
          </p>
        </div>
        <span className="bcx-photo-credit">
          Cambridge Institute of Technology · Existing networking lounge
        </span>
      </section>
      <section className="bcx-wrap bcx-signin-layout">
        <div className="bcx-signin-context">
          <p className="bcx-kicker">EXCLUSIVELY GMF INDIA 2027</p>
          <h2>
            The right people.
            <br />A shared ambition.
          </h2>
          <p>
            Connect with scientific expertise, industrial capabilities and investment perspectives
            across the GMF India community.
          </p>
          <ul>
            <li>
              <CheckCircle2 /> Discover partners with complementary interests
            </li>
            <li>
              <CheckCircle2 /> Request private one-to-one meetings
            </li>
            <li>
              <CheckCircle2 /> Build your personal event agenda
            </li>
          </ul>
          <p className="bcx-access-policy">
            <LockKeyhole />
            Public registration and Business Connect activation are disabled. Private access is
            restricted to authorized test users.
          </p>
          <Button asChild variant="outline">
            <Link to="/registration">
              GMF India registration <ArrowRight />
            </Link>
          </Button>
        </div>
        <form
          className="bcx-signin"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            const d = new FormData(e.currentTarget);
            try {
              const { error: err } = await supabase.auth.signInWithPassword({
                email: String(d.get("email")),
                password: String(d.get("password")),
              });
              if (err) setError(err.message);
            } catch {
              setError("Sign-in could not be completed. Please try again.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <p className="bcx-kicker">
            <ShieldCheck size={16} /> PARTICIPANT ACCESS
          </p>
          <h2>Welcome to Business Connect.</h2>
          <p>Authorized test users may sign in with their approved email.</p>
          <div className="bcx-social">
            <Button type="button" variant="outline" disabled={busy} onClick={signInWithGoogle}>
              <Globe2 /> Continue with Google
            </Button>
          </div>
          <div className="bcx-divider">
            <span>or with your existing account</span>
          </div>
          <label>
            Email address
            <Input
              type="email"
              name="email"
              required
              autoComplete="username"
              placeholder="you@organization.com"
            />
          </label>
          <label>
            Password
            <Input
              type="password"
              name="password"
              required
              autoComplete="current-password"
              placeholder="Your password"
            />
          </label>
          {error && <Notice error>{error}</Notice>}
          <Button type="submit" variant="connect" size="lg" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
            <ArrowRight />
          </Button>
          <p className="bcx-signin-note">
            <LockKeyhole size={14} /> Your contact details are not shown in the directory.
          </p>
        </form>
      </section>
    </>
  );
}

function Connect({ userId }: { userId: string }) {
  const me = useServerFn(bcMe);
  const list = useServerFn(bcMeetings);
  const meQ = useQuery({ queryKey: ["bc-me", userId], queryFn: () => me(), retry: false });
  const meetings = useQuery({
    queryKey: ["bc-meetings", userId],
    queryFn: () => list(),
    enabled: meQ.data?.eligible === true,
    retry: false,
  });
  const [tab, setTab] = useState<Tab>("profile");
  if (meQ.isPending)
    return (
      <div className="bcx-wrap bcx-loading" role="status">
        Preparing your partnering space…
      </div>
    );
  if (meQ.error)
    return (
      <div className="bcx-wrap">
        <Notice error>{meQ.error.message}</Notice>
        <Button variant="outline" onClick={() => meQ.refetch()}>
          Try again
        </Button>
      </div>
    );
  if (!meQ.data.eligible)
    return (
      <div className="bcx-wrap bcx-access-state">
        <LockKeyhole size={36} />
        <p className="bcx-kicker">ACCESS NOT YET ACTIVATED</p>
        <h1>Your partnering space awaits.</h1>
        <p>{meQ.data.reason}</p>
        <p>
          If you hold a confirmed ticket, ask the organizers to activate access for the email you
          used to sign in.
        </p>
        <div className="bcx-cta-row">
          <Button asChild variant="connect">
            <a href="mailto:contact@ssip-pl.ch">
              Contact the organizers <ArrowRight />
            </a>
          </Button>
          <Button asChild variant="outline">
            <Link to="/registration">Registration details</Link>
          </Button>
        </div>
      </div>
    );
  const p = meQ.data.profile;
  const confirmed = meetings.data?.filter((m) => m.status === "accepted").length ?? 0;
  const incoming = meetings.data?.filter((m) => m.incoming && m.status === "pending").length ?? 0;
  return (
    <div className="bcx-wrap bcx-workspace">
      <aside className="bcx-sidebar">
        <div className="bcx-account">
          <Avatar name={p?.display_name ?? "GMF"} />
          <strong>{p?.display_name ?? "Your professional profile"}</strong>
          <small>{p?.organization ?? "GMF India participant"}</small>
          <span className="bcx-verified">
            <ShieldCheck size={14} /> Eligible participant
          </span>
        </div>
        <nav aria-label="Business Connect">
          {(["profile", "discover", "meetings"] as const).map((t) => {
            const Icon = tabIcons[t];
            return (
              <Button
                key={t}
                variant="ghost"
                aria-current={tab === t ? "page" : undefined}
                onClick={() => setTab(t)}
                disabled={t !== "profile" && !p}
              >
                <Icon />
                {tabNames[t]}
                {t === "meetings" && incoming > 0 && <span className="bcx-count">{incoming}</span>}
                <ChevronRight className="bcx-nav-chevron" />
              </Button>
            );
          })}
        </nav>
        <div className="bcx-sidebar-event">
          <CalendarDays />
          <strong>GMF India 2027</strong>
          <span>15-16 February</span>
          <small>
            Cambridge Institute of Technology
            <br />
            Bengaluru, Karnataka
          </small>
        </div>
        <p className="bcx-confidential">
          <LockKeyhole size={16} /> Do not share classified information or controlled technical
          documentation.
        </p>
      </aside>
      <div className="bcx-main">
        <div className="bcx-workspace-heading">
          <div>
            <p className="bcx-kicker">YOUR PARTNERING SPACE</p>
            <h1>{tabNames[tab]}</h1>
            <p>
              {tab === "profile"
                ? "Your expertise. Your interests. Your next collaboration."
                : tab === "discover"
                  ? "People and organizations with complementary ambitions."
                  : "Your requests and confirmed conversations, in one place."}
            </p>
          </div>
          <span className="bcx-private-label">
            <LockKeyhole size={14} /> PRIVATE
          </span>
        </div>
        <div className="bcx-summary">
          <div>
            <UserRound />
            <span>
              Profile status
              <strong>
                {!p
                  ? "Not created"
                  : p.review_status === "approved"
                    ? "Approved"
                    : p.review_status === "pending"
                      ? "Under review"
                      : "Not approved"}
              </strong>
            </span>
          </div>
          <div>
            <CalendarDays />
            <span>
              Confirmed meetings<strong>{meetings.isPending ? "…" : confirmed}</strong>
            </span>
          </div>
          <div>
            <Send />
            <span>
              Incoming requests<strong>{meetings.isPending ? "…" : incoming}</strong>
            </span>
          </div>
        </div>
        {p?.review_status === "pending" && (
          <Notice>
            Your sensitive-sector profile is under administrative review and stays hidden until
            approved.
          </Notice>
        )}
        {p?.review_status === "rejected" && (
          <Notice error>
            Your profile was not approved for the directory. Contact the organizers for guidance.
          </Notice>
        )}
        {tab === "profile" && <ProfileForm userId={userId} initial={p} />}
        {tab === "discover" && p && (
          <Discover userId={userId} approved={p.review_status === "approved"} />
        )}
        {tab === "meetings" && p && <Meetings userId={userId} />}
      </div>
    </div>
  );
}

function ProfileForm({
  userId,
  initial,
}: {
  userId: string;
  initial:
    | (Omit<Partial<ProfileInput>, "sectors" | "interests"> & {
        sectors?: string[];
        interests?: string[];
      })
    | null;
}) {
  const qc = useQueryClient();
  const save = useServerFn(bcSaveProfile);
  const [f, setF] = useState<ProfileInput>({
    display_name: initial?.display_name ?? "",
    organization: initial?.organization ?? "",
    job_title: initial?.job_title ?? "",
    country: initial?.country ?? "",
    bio: initial?.bio ?? "",
    sectors: (initial?.sectors ?? []) as ProfileInput["sectors"],
    interests: (initial?.interests ?? []) as ProfileInput["interests"],
    availability: initial?.availability ?? [],
    invitation_only: initial?.invitation_only ?? false,
  });
  const [validation, setValidation] = useState("");
  const m = useMutation({
    mutationFn: () => save({ data: f }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["bc-me", userId] }),
  });
  const toggleSector = (k: "sectors" | "interests", v: ProfileInput["sectors"][number]) =>
    setF((s) => ({ ...s, [k]: s[k].includes(v) ? s[k].filter((x) => x !== v) : [...s[k], v] }));
  const toggleSlot = (v: string) =>
    setF((s) => ({
      ...s,
      availability: s.availability.includes(v)
        ? s.availability.filter((x) => x !== v)
        : [...s.availability, v],
    }));
  return (
    <form
      className="bcx-profile"
      onSubmit={(e) => {
        e.preventDefault();
        const result = profileSchema.safeParse(f);
        if (!result.success) {
          setValidation(
            result.error.issues
              .map((x) => `${x.path.join(" ").replaceAll("_", " ")}: ${x.message}`)
              .join(". "),
          );
          return;
        }
        setValidation("");
        m.mutate();
      }}
    >
      <section className="bcx-form-section">
        <div className="bcx-form-heading">
          <span>01</span>
          <div>
            <h2>Professional identity</h2>
            <p>The person and organization behind the conversation.</p>
          </div>
        </div>
        <div className="bcx-fields">
          {(["display_name", "organization", "job_title", "country"] as const).map((k) => (
            <label key={k}>
              {
                {
                  display_name: "Full name",
                  organization: "Organization",
                  job_title: "Role / job title",
                  country: "Country",
                }[k]
              }
              {(k === "display_name" || k === "organization") && (
                <span className="bcx-required">Required</span>
              )}
              <Input
                value={f[k]}
                required={k === "display_name" || k === "organization"}
                maxLength={
                  k === "display_name"
                    ? 100
                    : k === "organization"
                      ? 160
                      : k === "country"
                        ? 80
                        : 120
                }
                onChange={(e) => setF({ ...f, [k]: e.target.value })}
              />
            </label>
          ))}
        </div>
        <label>
          Capabilities &amp; collaboration goals
          <textarea
            value={f.bio}
            maxLength={1200}
            placeholder="Describe your expertise and the partnerships you are looking for. No restricted technical details."
            onChange={(e) => setF({ ...f, bio: e.target.value })}
          />
          <span className="bcx-field-note">{f.bio.length}/1,200 characters</span>
        </label>
      </section>
      <section className="bcx-form-section">
        <div className="bcx-form-heading">
          <span>02</span>
          <div>
            <h2>Collaboration focus</h2>
            <p>Choose up to eight sectors in each group.</p>
          </div>
        </div>
        {(["sectors", "interests"] as const).map((k) => (
          <fieldset key={k}>
            <legend>
              {k === "sectors" ? "What we offer" : "What we seek"}
              <small>{f[k].length}/8 selected</small>
            </legend>
            <div className="bcx-options">
              {bcSectors.map((s) => (
                <Button
                  type="button"
                  key={s}
                  variant="outline"
                  aria-pressed={f[k].includes(s)}
                  disabled={!f[k].includes(s) && f[k].length >= 8}
                  onClick={() => toggleSector(k, s)}
                >
                  {f[k].includes(s) && <Check />}
                  {s}
                </Button>
              ))}
            </div>
          </fieldset>
        ))}
      </section>
      <section className="bcx-form-section">
        <div className="bcx-form-heading">
          <span>03</span>
          <div>
            <h2>Meeting availability</h2>
            <p>30-minute meetings · India Standard Time (IST)</p>
          </div>
        </div>
        <div className="bcx-availability">
          {["2027-02-15", "2027-02-16"].map((day) => {
            const slots = bcSlots.filter((s) => s.startsWith(day));
            const all = slots.every((s) => f.availability.includes(s));
            return (
              <fieldset key={day}>
                <legend>
                  {day.endsWith("15") ? "Monday, 15 February" : "Tuesday, 16 February"}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setF((s) => ({
                        ...s,
                        availability: all
                          ? s.availability.filter((v) => !slots.includes(v))
                          : [...new Set([...s.availability, ...slots])],
                      }))
                    }
                  >
                    {all ? "Clear day" : "Select day"}
                  </Button>
                </legend>
                <div className="bcx-time-grid">
                  {slots.map((s) => (
                    <Button
                      type="button"
                      key={s}
                      variant="outline"
                      aria-pressed={f.availability.includes(s)}
                      aria-label={slotLabel(s)}
                      onClick={() => toggleSlot(s)}
                    >
                      {s.split("T")[1]}
                    </Button>
                  ))}
                </div>
              </fieldset>
            );
          })}
        </div>
        <p className="bcx-field-note">
          {f.availability.length} available slots selected. Meeting hours and table arrangements are
          provisional.
        </p>
      </section>
      <section className="bcx-form-section">
        <div className="bcx-form-heading">
          <span>04</span>
          <div>
            <h2>Directory privacy</h2>
            <p>You decide how you participate.</p>
          </div>
        </div>
        <label className="bcx-checkbox">
          <input
            type="checkbox"
            checked={f.invitation_only}
            onChange={(e) => setF({ ...f, invitation_only: e.target.checked })}
          />
          <span>
            <strong>Invitation-only profile</strong>
            <small>
              Hide my profile from the directory. I will discover partners and send requests myself.
            </small>
          </span>
        </label>
      </section>
      {(validation || m.error) && <Notice error>{validation || m.error?.message}</Notice>}
      {m.isSuccess && (
        <Notice>
          Profile saved
          {m.data.review_status === "pending" ? " and sent for administrative review." : "."}
        </Notice>
      )}
      <div className="bcx-save-bar">
        <span>
          <LockKeyhole size={15} /> Contact details are never shown.
        </span>
        <Button variant="connect" type="submit" disabled={m.isPending}>
          {m.isPending ? "Saving…" : "Save profile"}
          <Check />
        </Button>
      </div>
    </form>
  );
}

function Discover({ userId, approved }: { userId: string; approved: boolean }) {
  const qc = useQueryClient();
  const list = useServerFn(bcDirectory);
  const request = useServerFn(bcRequestMeeting);
  const q = useQuery({ queryKey: ["bc-dir", userId], queryFn: () => list() });
  const [sector, setSector] = useState("");
  const [country, setCountry] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("match");
  const [selected, setSelected] = useState<DirectoryProfile | null>(null);
  const [message, setMessage] = useState("");
  const [confidential, setConfidential] = useState(false);
  const m = useMutation({
    mutationFn: (v: { recipient: string; confidential: boolean; message: string }) =>
      request({ data: v }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["bc-meetings", userId] });
      setSelected(null);
    },
  });
  const countries = [...new Set(q.data?.map((p) => p.country).filter(Boolean) ?? [])].sort();
  const term = search.trim().toLowerCase();
  const rows = (q.data ?? [])
    .filter(
      (p) =>
        (!sector || p.sectors.includes(sector)) &&
        (!country || p.country === country) &&
        (!term ||
          [p.display_name, p.organization, p.job_title, p.bio, ...p.sectors, ...p.interests]
            .join(" ")
            .toLowerCase()
            .includes(term)),
    )
    .sort((a, b) =>
      sort === "name" ? a.display_name.localeCompare(b.display_name) : b.score - a.score,
    );
  return (
    <>
      <div className="bcx-directory-tools">
        <label className="bcx-search">
          <Search size={18} />
          <Input
            aria-label="Search partners"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name, organization or expertise"
          />
        </label>
        <label>
          <span className="bcx-field-note">Sector</span>
          <select
            aria-label="Filter by sector"
            value={sector}
            onChange={(e) => setSector(e.target.value)}
          >
            <option value="">All sectors</option>
            {bcSectors.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="bcx-field-note">Country</span>
          <select
            aria-label="Filter by country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          >
            <option value="">All countries</option>
            {countries.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="bcx-results-heading">
        <p>
          <LayoutGrid size={16} />
          {q.isPending
            ? "Finding relevant partners…"
            : `${rows.length} ${rows.length === 1 ? "partner" : "partners"}`}
        </p>
        <label>
          <SlidersHorizontal size={15} />
          <select aria-label="Sort partners" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="match">Best match</option>
            <option value="name">Name A-Z</option>
          </select>
        </label>
      </div>
      {q.error && <Notice error>{q.error.message}</Notice>}
      {m.isSuccess && (
        <Notice>Meeting request sent. You can follow its status in My meetings.</Notice>
      )}
      {q.isPending ? (
        <div className="bcx-loading" role="status">
          Loading the partner directory…
        </div>
      ) : rows.length === 0 ? (
        <Empty
          title={
            search || sector || country ? "No matching partners" : "The community is taking shape"
          }
        >
          {search || sector || country
            ? "Try another name, sector or country."
            : "Approved, opt-in participant profiles will appear here as they join."}
        </Empty>
      ) : (
        <div className="bcx-partner-grid">
          {rows.map((p) => (
            <article className="bcx-partner" key={p.user_id}>
              <div className="bcx-partner-top">
                <Avatar name={p.display_name} />
                <span className="bcx-match">{p.score}% match</span>
              </div>
              <h2>{p.display_name}</h2>
              <p className="bcx-role">{p.job_title || "GMF India participant"}</p>
              <p className="bcx-organization">
                <Building2 size={15} />
                {p.organization}
              </p>
              {p.country && (
                <p className="bcx-country">
                  <MapPin size={14} />
                  {p.country}
                </p>
              )}
              <p className="bcx-bio-preview">{p.bio || "Collaboration interests listed below."}</p>
              <div className="bcx-sector-tags">
                {p.sectors.slice(0, 3).map((s) => (
                  <span key={s}>{s}</span>
                ))}
                {p.sectors.length > 3 && <span>+{p.sectors.length - 3}</span>}
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  setSelected(p);
                  setMessage("");
                  setConfidential(false);
                  m.reset();
                }}
              >
                View profile <ArrowRight />
              </Button>
            </article>
          ))}
        </div>
      )}
      <Dialog.Root
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open && !m.isPending) setSelected(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="bcx-modal-overlay" />
          <Dialog.Content className="bcx bcx-modal">
            <Dialog.Close asChild>
              <Button
                variant="ghost"
                size="icon"
                className="bcx-modal-close"
                aria-label="Close profile"
                disabled={m.isPending}
              >
                <X />
              </Button>
            </Dialog.Close>
            {selected && (
              <>
                <Avatar name={selected.display_name} />
                <p className="bcx-kicker">{selected.score}% COMPLEMENTARY MATCH</p>
                <Dialog.Title>{selected.display_name}</Dialog.Title>
                <Dialog.Description>
                  {selected.job_title}
                  {selected.job_title && " · "}
                  {selected.organization}
                  {selected.country && ` · ${selected.country}`}
                </Dialog.Description>
                <p>{selected.bio}</p>
                <h3>Offers</h3>
                <div className="bcx-sector-tags">
                  {selected.sectors.map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </div>
                <h3>Seeks</h3>
                <div className="bcx-sector-tags">
                  {selected.interests.map((s) => (
                    <span key={s}>{s}</span>
                  ))}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    m.mutate({ recipient: selected.user_id, message, confidential });
                  }}
                >
                  <label>
                    Purpose of the meeting
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      maxLength={600}
                      placeholder="A short introduction and your collaboration goal"
                    />
                  </label>
                  <label className="bcx-checkbox">
                    <input
                      type="checkbox"
                      checked={confidential}
                      onChange={(e) => setConfidential(e.target.checked)}
                    />
                    <span>Mark this request as confidential</span>
                  </label>
                  {!approved && (
                    <Notice>Your profile must be approved before requesting meetings.</Notice>
                  )}
                  {m.error && <Notice error>{m.error.message}</Notice>}
                  <Button type="submit" variant="connect" disabled={m.isPending || !approved}>
                    {m.isPending ? "Sending…" : "Request meeting"}
                    <Send />
                  </Button>
                </form>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

function Meetings({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const list = useServerFn(bcMeetings);
  const respond = useServerFn(bcRespond);
  const q = useQuery({ queryKey: ["bc-meetings", userId], queryFn: () => list() });
  const [filter, setFilter] = useState("all");
  const m = useMutation({
    mutationFn: (v: {
      id: string;
      action: "accept" | "decline" | "cancel" | "reschedule";
      slot?: string;
    }) => respond({ data: v }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["bc-meetings", userId] }),
  });
  function exportIcs(x: {
    id: string;
    slot: string | null;
    table_no: number | null;
    with: { name: string } | null;
  }) {
    if (!x.slot || x.table_no === null) return;
    const blob = new Blob(
      [
        meetingIcs({
          id: x.id,
          slot: x.slot,
          table: x.table_no,
          title: `GMF Business Connect: ${x.with?.name ?? "meeting"}`,
        }),
      ],
      { type: "text/calendar" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "gmf-meeting.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const rows = (q.data ?? [])
    .filter(
      (x) =>
        filter === "all" ||
        (filter === "incoming"
          ? x.incoming && x.status === "pending"
          : filter === "sent"
            ? !x.incoming && x.status === "pending"
            : filter === "accepted"
              ? x.status === "accepted"
              : ["declined", "cancelled"].includes(x.status)),
    )
    .sort((a, b) => (filter === "accepted" ? (a.slot ?? "").localeCompare(b.slot ?? "") : 0));
  return (
    <>
      <div className="bcx-meeting-filters" role="group" aria-label="Filter meetings">
        {[
          ["all", "All meetings"],
          ["incoming", "Incoming"],
          ["sent", "Sent requests"],
          ["accepted", "Confirmed agenda"],
          ["past", "Closed"],
        ].map(([value, label]) => (
          <Button
            key={value}
            variant="ghost"
            aria-pressed={filter === value}
            onClick={() => setFilter(value ?? "all")}
          >
            {label}
          </Button>
        ))}
      </div>
      {m.error && <Notice error>{m.error.message}</Notice>}
      {m.isSuccess && <Notice>Meeting updated.</Notice>}
      {q.error && <Notice error>{q.error.message}</Notice>}
      {q.isPending ? (
        <div className="bcx-loading" role="status">
          Loading your meetings…
        </div>
      ) : rows.length === 0 ? (
        <Empty icon={CalendarDays} title="No meetings in this view">
          Discover relevant partners and start a conversation. Confirmed meetings will appear in
          your personal agenda.
        </Empty>
      ) : (
        <div className="bcx-meeting-list">
          {rows.map((x) => (
            <article key={x.id} className="bcx-meeting">
              <div className="bcx-meeting-person">
                <Avatar name={x.with?.name ?? "GMF"} />
                <div>
                  <div className="bcx-meeting-meta">
                    <span className="bcx-status">
                      {x.status === "accepted" ? "Confirmed" : x.status}
                    </span>
                    <span>{x.incoming ? "Incoming" : "Sent"}</span>
                    {x.confidential && (
                      <span>
                        <LockKeyhole size={12} /> Confidential
                      </span>
                    )}
                  </div>
                  <h2>{x.with?.name ?? "Participant"}</h2>
                  <p>
                    {x.with?.job_title}
                    {x.with?.job_title && " · "}
                    {x.with?.organization}
                  </p>
                </div>
              </div>
              <p>{x.message || "No introductory message."}</p>
              <MeetingConversation
                meetingId={x.id}
                userId={userId}
                open={["pending", "accepted"].includes(x.status)}
              />
              {x.status === "accepted" && x.slot && (
                <div className="bcx-confirmed-slot">
                  <Clock3 size={18} />
                  <strong>{slotLabel(x.slot)}</strong>
                  <span>30 minutes · Table {x.table_no}</span>
                </div>
              )}
              <div className="bcx-meeting-actions">
                {x.incoming && x.status === "pending" && (
                  <>
                    <Button
                      size="sm"
                      variant="connect"
                      disabled={m.isPending}
                      onClick={() => m.mutate({ id: x.id, action: "accept" })}
                    >
                      <Check />
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={m.isPending}
                      onClick={() => m.mutate({ id: x.id, action: "decline" })}
                    >
                      Decline
                    </Button>
                  </>
                )}
                {x.status === "accepted" && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!x.slot || x.table_no === null}
                      onClick={() => exportIcs(x)}
                    >
                      <CalendarPlus />
                      Add to calendar
                    </Button>
                    <select
                      aria-label={`Reschedule meeting with ${x.with?.name ?? "participant"}`}
                      value=""
                      disabled={m.isPending}
                      onChange={(e) => {
                        if (e.target.value)
                          m.mutate({ id: x.id, action: "reschedule", slot: e.target.value });
                      }}
                    >
                      <option value="">Reschedule…</option>
                      {bcSlots.map((s) => (
                        <option key={s} value={s}>
                          {slotLabel(s)}
                        </option>
                      ))}
                    </select>
                  </>
                )}
                {(x.status === "pending" || x.status === "accepted") && (
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={m.isPending}
                    onClick={() => {
                      if (window.confirm("Cancel this meeting request or confirmed meeting?"))
                        m.mutate({ id: x.id, action: "cancel" });
                    }}
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

function MeetingConversation({
  meetingId,
  userId,
  open,
}: {
  meetingId: string;
  userId: string;
  open: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const [body, setBody] = useState("");
  const load = useServerFn(bcMessageThread);
  const send = useServerFn(bcSendMessage);
  const qc = useQueryClient();
  const key = ["bc-message-thread", userId, meetingId];
  const q = useQuery({
    queryKey: key,
    queryFn: () => load({ data: { meeting_id: meetingId } }),
    enabled: expanded,
    retry: false,
  });
  const m = useMutation({
    mutationFn: () => send({ data: { meeting_id: meetingId, body } }),
    onSuccess: () => {
      setBody("");
      qc.invalidateQueries({ queryKey: key });
    },
  });
  return (
    <div className="bcx-conversation">
      <Button variant="ghost" size="sm" onClick={() => setExpanded(!expanded)}>
        <Send size={15} />
        {expanded ? "Close messages" : "Private messages"}
      </Button>
      {expanded && (
        <div>
          <h3>Private conversation</h3>
          {q.error && <Notice error>{q.error.message}</Notice>}
          {q.isPending ? (
            <p>Loading messages…</p>
          ) : (
            <ul>
              {q.data?.map((x) => (
                <li key={x.id}>
                  <strong>{x.mine ? "You" : "Participant"}</strong>
                  <p>{x.body}</p>
                  <small>
                    {new Date(x.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}{" "}
                    IST
                  </small>
                </li>
              ))}
            </ul>
          )}
          {q.data?.length === 0 && <p>No messages yet.</p>}
          {open && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                m.mutate();
              }}
            >
              <label>
                Message
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  required
                  maxLength={2000}
                />
              </label>
              {m.error && <Notice error>{m.error.message}</Notice>}
              <Button type="submit" variant="connect" disabled={m.isPending || !body.trim()}>
                Send message <Send />
              </Button>
            </form>
          )}
          <Button size="sm" variant="outline" onClick={() => q.refetch()}>
            Refresh messages
          </Button>
        </div>
      )}
    </div>
  );
}
