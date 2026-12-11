import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { bcAdminEligible, bcAdminOverview, bcAdminReview } from "@/lib/business-connect.functions";

export function BusinessConnectAdmin({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const key = ["bc-admin", userId];
  const overview = useServerFn(bcAdminOverview);
  const eligible = useServerFn(bcAdminEligible);
  const review = useServerFn(bcAdminReview);
  const q = useQuery({ queryKey: key, queryFn: () => overview(), retry: false });
  const done = { onSuccess: () => qc.invalidateQueries({ queryKey: key }) };
  const em = useMutation({
    mutationFn: (v: { email: string; ticket_ref: string; remove: boolean }) =>
      eligible({ data: v }),
    ...done,
  });
  const rm = useMutation({
    mutationFn: (v: { user_id: string; status: "approved" | "rejected" }) => review({ data: v }),
    ...done,
  });
  if (q.isPending || q.error) return null;
  return (
    <section className="bc-form">
      <p className="eyebrow">GMF BUSINESS CONNECT</p>
      <h2>Eligible confirmed ticket holders</h2>
      <form
        className="inline-actions"
        onSubmit={(e) => {
          e.preventDefault();
          const d = new FormData(e.currentTarget);
          em.mutate({
            email: String(d.get("email")),
            ticket_ref: String(d.get("ticket") ?? ""),
            remove: false,
          });
          e.currentTarget.reset();
        }}
      >
        <Input
          name="email"
          type="email"
          required
          placeholder="participant@organization.com"
          aria-label="Participant email"
        />
        <Input name="ticket" placeholder="Ticket reference" aria-label="Ticket reference" />
        <Button type="submit">Grant access</Button>
      </form>
      {(em.error || rm.error) && <p className="form-error">{(em.error ?? rm.error)?.message}</p>}
      <ul>
        {q.data.eligible.map((e) => (
          <li key={e.email}>
            {e.email} {e.ticket_ref && `· ${e.ticket_ref}`}{" "}
            <Button
              size="sm"
              variant="outline"
              onClick={() => em.mutate({ email: e.email, ticket_ref: "", remove: true })}
            >
              Remove
            </Button>
          </li>
        ))}
      </ul>
      <h2>Sensitive profiles awaiting review</h2>
      {q.data.pending.length === 0 && <p>No profiles awaiting review.</p>}
      <div className="admin-requests">
        {q.data.pending.map((p) => (
          <article key={p.user_id} className="admin-request">
            <div>
              <h3>{p.display_name}</h3>
              <p>
                {p.job_title} · {p.organization} · {p.country}
              </p>
            </div>
            <div>
              <p>{p.bio}</p>
              <small>
                Offers: {p.sectors.join(", ")}
                <br />
                Seeks: {p.interests.join(", ")}
              </small>
            </div>
            <div className="bc-actions">
              <Button
                size="sm"
                onClick={() => rm.mutate({ user_id: p.user_id, status: "approved" })}
              >
                Approve
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => rm.mutate({ user_id: p.user_id, status: "rejected" })}
              >
                Reject
              </Button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
