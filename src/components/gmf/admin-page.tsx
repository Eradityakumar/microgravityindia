import { useState, useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { listInterest, updateInterest } from "@/lib/interest.functions";
import { adminPlatformOverview } from "@/lib/admin-platform.functions";
import { LogOut, RefreshCw } from "lucide-react";
import { BusinessConnectAdmin } from "./business-connect-admin";
import { CommercialAdmin } from "./commercial-admin";
import { ExhibitorAdmin } from "./exhibitor-admin";
import { AdminCommercePanel, AdminContentPanel, AdminOverviewPanel } from "./admin-platform-panels";
import {
  AdminAbstractsAndB2bPanel,
  AdminFinancePanel,
  AdminPlanningPanel,
  AdminSettingsPanel,
} from "./admin-ops-panels";

type AdminTab =
  | "overview"
  | "commerce"
  | "content"
  | "abstracts"
  | "planning"
  | "finance"
  | "enquiries"
  | "settings";

const adminTabItems: Array<{ id: AdminTab; label: string }> = [
  { id: "overview", label: "Overview & Check-in" },
  { id: "commerce", label: "Tickets, Booths & Sponsors" },
  { id: "content", label: "Speakers, Partners & Programme" },
  { id: "abstracts", label: "Abstracts & B2B" },
  { id: "planning", label: "Event Planning & Vendors" },
  { id: "finance", label: "Finance & Budgets" },
  { id: "enquiries", label: "Contact Enquiries" },
  { id: "settings", label: "Settings, Email & Roles" },
];

export function AdminPage() {
  const queryClient = useQueryClient();
  const [signedIn, setSignedIn] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState("all");
  const [tab, setTab] = useState<AdminTab>("overview");
  const list = useServerFn(listInterest);
  const update = useServerFn(updateInterest);
  const loadPlatform = useServerFn(adminPlatformOverview);
  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setError(
        "Authentication is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.",
      );
      setLoading(false);
      return;
    }
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (active) {
        setSignedIn(Boolean(data.user));
        setUserId(data.user?.id ?? null);
        setLoading(false);
      }
    });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") {
        setSignedIn(Boolean(session?.user));
        setUserId(session?.user.id ?? null);
      }
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);
  const requests = useQuery({
    queryKey: ["admin-interest", userId],
    queryFn: () => list(),
    enabled: signedIn,
    retry: false,
  });
  const platform = useQuery({
    queryKey: ["admin-platform-overview", userId],
    queryFn: () => loadPlatform(),
    enabled: signedIn,
    retry: false,
  });
  async function signInWithGoogle() {
    setError("");
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/admin" },
    });
    if (err) setError(err.message);
  }
  return (
    <main className="admin-shell container">
      <div className="admin-top">
        <div>
          <p className="eyebrow">GMF INDIA · PRIVATE ADMINISTRATION</p>
          <h1>GMF India 2027 Operations Console.</h1>
        </div>
        {signedIn && (
          <div className="inline-actions">
            <Button
              variant="outline"
              onClick={() => {
                requests.refetch();
                platform.refetch();
              }}
            >
              <RefreshCw />
              Refresh
            </Button>
            <Button
              variant="outline"
              onClick={async () => {
                await supabase.auth.signOut();
                queryClient.clear();
              }}
            >
              <LogOut />
              Sign out
            </Button>
          </div>
        )}
      </div>
      {loading ? (
        <p>Checking access…</p>
      ) : !signedIn ? (
        <form
          className="admin-login"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            const data = new FormData(e.currentTarget);
            const { error: err } = await supabase.auth.signInWithPassword({
              email: String(data.get("email")),
              password: String(data.get("password")),
            });
            if (err) setError(err.message);
            setBusy(false);
          }}
        >
          <h2>Administrator sign in.</h2>
          <p>Only accounts with an approved administrator role can access requests.</p>
          <label>
            Email
            <Input type="email" name="email" required autoComplete="username" />
          </label>
          <label>
            Password
            <Input type="password" name="password" required autoComplete="current-password" />
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </Button>
          <Button type="button" variant="outline" onClick={signInWithGoogle}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
              />
            </svg>
            Continue with Google
          </Button>
        </form>
      ) : platform.isPending && requests.isPending ? (
        <p>Loading console…</p>
      ) : platform.error && requests.error ? (
        <p role="alert" className="form-error">
          {platform.error.message}
        </p>
      ) : (
        <>
          <nav className="gmf-admin-tabs" aria-label="Administration sections">
            {adminTabItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={tab === item.id ? "is-active" : undefined}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {tab === "overview" && platform.data && (
            <AdminOverviewPanel data={platform.data} onReload={() => platform.refetch()} />
          )}

          {tab === "commerce" && (
            <>
              {platform.data && (
                <AdminCommercePanel data={platform.data} onReload={() => platform.refetch()} />
              )}
              {userId && <CommercialAdmin userId={userId} />}
              {userId && <ExhibitorAdmin userId={userId} />}
            </>
          )}

          {tab === "content" && platform.data && (
            <AdminContentPanel data={platform.data} onReload={() => platform.refetch()} />
          )}

          {tab === "abstracts" && (
            <>
              {platform.data && (
                <AdminAbstractsAndB2bPanel
                  data={platform.data}
                  onReload={() => platform.refetch()}
                />
              )}
              {userId && <BusinessConnectAdmin userId={userId} />}
            </>
          )}

          {tab === "planning" && platform.data && (
            <AdminPlanningPanel data={platform.data} onReload={() => platform.refetch()} />
          )}

          {tab === "finance" && platform.data && (
            <AdminFinancePanel data={platform.data} onReload={() => platform.refetch()} />
          )}

          {tab === "settings" && platform.data && (
            <AdminSettingsPanel data={platform.data} onReload={() => platform.refetch()} />
          )}

          {tab === "enquiries" && (
            <>
              <label>
                Request status
                <select value={filter} onChange={(e) => setFilter(e.target.value)}>
                  <option value="all">All requests</option>
                  {["new", "reviewing", "contacted", "closed"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              {error && (
                <p role="alert" className="form-error">
                  {error}
                </p>
              )}
              <div className="admin-requests">
                {requests.data
                  ?.filter((r) => filter === "all" || r.status === filter)
                  .map((r) => (
                    <article key={r.id} className="admin-request">
                      <div>
                        <p className="eyebrow">
                          {r.reference} · {r.kind}
                        </p>
                        <h3>{r.name}</h3>
                        <p>
                          {r.organization}
                          <br />
                          {r.email}
                        </p>
                        <small>
                          {new Date(r.created_at).toLocaleString("en-IN", {
                            timeZone: "Asia/Kolkata",
                          })}{" "}
                          IST
                        </small>
                      </div>
                      <p>{r.message || "No additional message."}</p>
                      <label>
                        Status
                        <select
                          value={r.status}
                          onChange={async (e) => {
                            const status = e.target.value;
                            if (
                              status !== "new" &&
                              status !== "reviewing" &&
                              status !== "contacted" &&
                              status !== "closed"
                            )
                              return;
                            try {
                              await update({ data: { id: r.id, status } });
                              await requests.refetch();
                            } catch (err) {
                              setError(err instanceof Error ? err.message : "Unable to update.");
                            }
                          }}
                        >
                          {["new", "reviewing", "contacted", "closed"].map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      </label>
                    </article>
                  ))}
              </div>
              {requests.data?.length === 0 && <p>No expressions of interest received yet.</p>}
            </>
          )}
        </>
      )}
    </main>
  );
}
