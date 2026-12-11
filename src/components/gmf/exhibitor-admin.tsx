import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  adminVip,
  exhibitorAdmin,
  saveExhibitor,
  verifyCredential,
} from "@/lib/exhibitor.functions";
import {
  accessZones,
  adminVipBases,
  boothTypes,
  complimentaryPasses,
  directSaleBooths,
  vipBases,
  type AccessZone,
  type BoothType,
  type VipBasis,
} from "@/lib/exhibitor";

export function ExhibitorAdmin({ userId }: { userId: string }) {
  const load = useServerFn(exhibitorAdmin);
  const save = useServerFn(saveExhibitor);
  const vip = useServerFn(adminVip);
  const verify = useServerFn(verifyCredential);
  const q = useQuery({
    queryKey: ["gmf-exhibitor-admin", userId],
    queryFn: () => load(),
    retry: false,
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [scan, setScan] = useState<null | {
    allowed: boolean;
    reason: string;
    name: string | null;
  }>(null);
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
  if (q.isPending) return <p>Loading exhibitor administration…</p>;
  if (q.error) return <p role="alert">{q.error.message}</p>;
  const d = q.data;
  const booths = d.exhibitors
    .filter((e) => e.status !== "cancelled")
    .reduce((n, e) => n + e.booth_count, 0);
  return (
    <section className="gmfc-admin">
      <p className="eyebrow">EXHIBITORS · VIP LOUNGE · ACCESS CONTROL</p>
      <h2>Exhibitor delegations.</h2>
      <div className="gmfc-admin-stats">
        <strong>
          {booths} / {directSaleBooths} direct-sale booths
        </strong>
        <strong>{complimentaryPasses(booths)} complimentary passes included</strong>
        <strong>{d.grants.length} active VIP entitlements</strong>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="gmfc-admin-section">
        <h3>Exhibiting companies</h3>
        <ul className="exp-admin-list">
          {d.exhibitors.map((e) => (
            <li key={e.id}>
              <span>
                <strong>{e.company}</strong> · {e.owner_email} · {e.booth_count} ×{" "}
                {boothTypes[e.booth_type as BoothType]} · {e.assigned}/
                {complimentaryPasses(e.booth_count)} passes · {e.status}
              </span>
              {e.status !== "confirmed" && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() =>
                    act(() =>
                      save({
                        data: {
                          id: e.id,
                          company: e.company,
                          owner_email: e.owner_email,
                          booth_type: e.booth_type as BoothType,
                          booth_count: e.booth_count,
                          status: "confirmed",
                        },
                      }),
                    )
                  }
                >
                  Confirm
                </Button>
              )}
            </li>
          ))}
        </ul>
        <form
          className="form-grid"
          onSubmit={(ev) => {
            ev.preventDefault();
            const f = new FormData(ev.currentTarget);
            act(() =>
              save({
                data: {
                  company: String(f.get("company")),
                  owner_email: String(f.get("owner_email")),
                  booth_type: String(f.get("booth_type")) as BoothType,
                  booth_count: Number(f.get("booth_count")),
                  status: "pending",
                },
              }),
            );
          }}
        >
          <label>
            Company
            <Input name="company" required minLength={2} maxLength={160} />
          </label>
          <label>
            Exhibitor contact email
            <Input name="owner_email" type="email" required />
          </label>
          <label>
            Booth type
            <select name="booth_type" defaultValue="standard">
              {Object.entries(boothTypes).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label>
            Booths
            <Input name="booth_count" type="number" min={1} max={33} defaultValue={1} required />
          </label>
          <Button type="submit" disabled={busy}>
            Add exhibitor
          </Button>
        </form>
      </div>
      <div className="gmfc-admin-section">
        <h3>VIP & Executive Lounge entitlements</h3>
        <ul className="exp-admin-list">
          {d.grants.map((g) => (
            <li key={g.id}>
              <span>
                <strong>{g.gmf_registrations?.name}</strong> · {g.gmf_registrations?.organization} ·{" "}
                {vipBases[g.basis as VipBasis]} · {g.gmf_registrations?.status}
              </span>
              <Button
                size="sm"
                variant="outline"
                disabled={busy}
                onClick={() =>
                  act(() =>
                    vip({
                      data: {
                        registrationId: g.registration_id,
                        action: "revoke",
                        basis: g.basis as VipBasis,
                        note: "Revoked by administrator",
                      },
                    }),
                  )
                }
              >
                Revoke
              </Button>
            </li>
          ))}
        </ul>
        <form
          className="form-grid"
          onSubmit={(ev) => {
            ev.preventDefault();
            const f = new FormData(ev.currentTarget);
            act(() =>
              vip({
                data: {
                  registrationId: String(f.get("registration")),
                  action: "grant",
                  basis: String(f.get("basis")) as (typeof adminVipBases)[number],
                  note: String(f.get("note")),
                },
              }),
            );
          }}
        >
          <label>
            Registration ID
            <Input name="registration" required pattern="[0-9a-fA-F-]{36}" />
          </label>
          <label>
            Authorized category
            <select name="basis" defaultValue="speaker">
              {adminVipBases.map((b) => (
                <option key={b} value={b}>
                  {vipBases[b]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Note
            <Input name="note" maxLength={500} />
          </label>
          <Button type="submit" disabled={busy}>
            Grant VIP entitlement
          </Button>
        </form>
        <p>
          Exhibitor VIP access is designated by each exhibiting company from its own passes.
          Delegate, student and R&D categories never receive VIP access by category.
        </p>
      </div>
      <div className="gmfc-admin-section">
        <h3>Credential verification</h3>
        <form
          className="form-grid"
          onSubmit={(ev) => {
            ev.preventDefault();
            const f = new FormData(ev.currentTarget);
            setScan(null);
            act(async () =>
              setScan(
                await verify({
                  data: {
                    ticket: String(f.get("ticket")),
                    zone: String(f.get("zone")) as AccessZone,
                  },
                }),
              ),
            );
          }}
        >
          <label>
            Scanned credential reference
            <Input name="ticket" required placeholder="GMF-IN-…" />
          </label>
          <label>
            Entrance
            <select name="zone" defaultValue="vip">
              {Object.entries(accessZones).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <Button type="submit" disabled={busy}>
            Verify
          </Button>
        </form>
        {scan && (
          <p role="status" className={scan.allowed ? "exp-allowed" : "form-error"}>
            {scan.allowed ? `Access granted · ${scan.name}` : `Access denied · ${scan.reason}`}
          </p>
        )}
        <h3>VIP audit log</h3>
        <ul className="exp-admin-list">
          {d.audit.map((a) => (
            <li key={a.id}>
              <span>
                {new Date(a.created_at).toLocaleString("en-IN")} · {a.action} ·{" "}
                {vipBases[a.basis as VipBasis] ?? a.basis} · {a.registration_id.slice(0, 8)}
                {a.note ? ` · ${a.note}` : ""}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
