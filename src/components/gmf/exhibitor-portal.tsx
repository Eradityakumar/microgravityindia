import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Crown } from "lucide-react";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { assignExhibitorPass, designateExhibitorVip, myExhibitor } from "@/lib/exhibitor.functions";
import { boothTypes, complimentaryPasses, type BoothType } from "@/lib/exhibitor";

export function ExhibitorPortal() {
  const [userId, setUserId] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setChecking(false);
      return;
    }
    let alive = true;
    supabase.auth.getUser().then(({ data }) => {
      if (alive) {
        setUserId(data.user?.id ?? null);
        setChecking(false);
      }
    });
    const { data } = supabase.auth.onAuthStateChange((_e, session) =>
      setUserId(session?.user.id ?? null),
    );
    return () => {
      alive = false;
      data.subscription.unsubscribe();
    };
  }, []);
  if (checking) return <p role="status">Checking your account…</p>;
  if (!userId) return <PortalClosed />;
  return <PortalBody key={userId} userId={userId} />;
}

function PortalClosed() {
  return (
    <div className="gmfc-opening">
      <h2>Exhibitor Portal Opening Soon</h2>
      <p>
        Confirmed exhibitors will assign their four complimentary delegate passes and designate
        their VIP Lounge representative here. Booth purchases, pass issuance and the portal remain
        inactive until organizer authorization.
      </p>
      <Button disabled>Exhibitor Portal Opening Soon</Button>
    </div>
  );
}

function PortalBody({ userId }: { userId: string }) {
  const load = useServerFn(myExhibitor);
  const assign = useServerFn(assignExhibitorPass);
  const designate = useServerFn(designateExhibitorVip);
  const q = useQuery({
    queryKey: ["gmf-exhibitor-portal", userId],
    queryFn: () => load(),
    retry: false,
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function act(fn: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await fn();
      await q.refetch();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save.");
    } finally {
      setBusy(false);
    }
  }
  if (q.isPending) return <p role="status">Loading your exhibitor allocation…</p>;
  if (q.error || !q.data?.allowed) return <PortalClosed />;
  const d = q.data;
  if (!d.exhibitor)
    return (
      <div className="gmfc-opening">
        <h2>No confirmed exhibitor allocation.</h2>
        <p>This account is not linked to a confirmed exhibiting company.</p>
      </div>
    );
  const ex = d.exhibitor;
  const total = complimentaryPasses(ex.booth_count);
  const passes = d.passes ?? [];
  return (
    <section className="exp-portal">
      <p className="eyebrow">TEST MODE · EXHIBITOR PORTAL</p>
      <h2>{ex.company}</h2>
      <p className="exp-meta">
        {ex.booth_count} × {boothTypes[ex.booth_type as BoothType]} · {passes.length} of {total}{" "}
        complimentary passes assigned · {ex.status}
      </p>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <ol className="exp-pass-list">
        {passes.map((p) => {
          const isVip = d.vipRegistrationId === p.registrationId;
          return (
            <li key={p.registrationId}>
              <div>
                <strong>{p.name}</strong>
                <span>
                  {p.role} · {p.organization}
                </span>
                <span>
                  {p.status.replaceAll("_", " ")} ·{" "}
                  {p.accountActivated ? "account activated" : "awaiting account activation"} ·{" "}
                  {p.credentialIssued ? "credential issued" : "credential not issued"}
                </span>
              </div>
              {isVip ? (
                <span className="exp-vip">
                  <Crown size={14} /> VIP Lounge representative
                </span>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={busy || ex.status !== "confirmed"}
                  onClick={() =>
                    act(() => designate({ data: { registrationId: p.registrationId } }))
                  }
                >
                  Designate for VIP Lounge
                </Button>
              )}
            </li>
          );
        })}
      </ol>
      {passes.length < total && ex.status === "confirmed" && (
        <form
          className="form-grid exp-assign"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const form = e.currentTarget;
            act(async () => {
              await assign({
                data: {
                  name: String(f.get("name")),
                  email: String(f.get("email")),
                  organization: String(f.get("organization")),
                  role: String(f.get("role")),
                },
              });
              form.reset();
            });
          }}
        >
          <h3>
            Assign complimentary pass {passes.length + 1} of {total}
          </h3>
          <label>
            Full name
            <Input name="name" required minLength={2} maxLength={100} />
          </label>
          <label>
            Professional email
            <Input name="email" type="email" required maxLength={254} />
          </label>
          <label>
            Organization
            <Input name="organization" required defaultValue={ex.company} maxLength={160} />
          </label>
          <label>
            Position
            <Input name="role" required minLength={2} maxLength={120} />
          </label>
          <Button type="submit" disabled={busy}>
            Assign pass
          </Button>
        </form>
      )}
      <p className="exp-note">
        Each representative activates an individual delegate account with the email above, then
        manages Business Connect meetings and downloads their own digital credential. VIP access is
        attached to one existing pass and is non-transferable.
      </p>
      <div className="inline-actions">
        <Button variant="outline" asChild>
          <Link to="/delegate">
            Delegate account <ArrowUpRight />
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to="/business-connect">
            GMF Business Connect <ArrowUpRight />
          </Link>
        </Button>
      </div>
    </section>
  );
}
