import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, Check, FileText, LockKeyhole, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import { abstractCategories } from "@/lib/gmf-content";
import { publicPlatformOptions } from "@/lib/public-queries";
import { myAbstracts, submitAbstract, submitAbstractReview } from "@/lib/abstracts.functions";

export function CallForAbstractsPage() {
  const { data: platform } = useQuery(publicPlatformOptions);
  const settings = platform?.eventSettings;
  const enabled = Boolean(settings?.abstract_portal_enabled);

  const [userId, setUserId] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setChecking(false);
      return;
    }
    let alive = true;
    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (alive) {
          setUserId(data.user?.id ?? null);
          setChecking(false);
        }
      })
      .catch(() => {
        if (alive) setChecking(false);
      });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user.id ?? null);
    });
    return () => {
      alive = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return (
    <main className="public-editorial">
      <section className="page-heading">
        <div className="container">
          <p className="eyebrow">GLOBAL MICROGRAVITY FORUM INDIA 2027 · PROPOSED</p>
          <h1>Call for Abstracts & Research Submissions</h1>
          <p>
            Scientific research, orbital payloads, biotechnology, pharmaceuticals, advanced
            manufacturing, and dual-use aerospace studies for GMF India 2027.
          </p>
        </div>
      </section>

      <section className="public-content container">
        <div className="editorial-two-columns">
          <div>
            <p className="eyebrow">SUBMISSION GUIDELINES & ELIGIBILITY</p>
            <h2>Rigorous scientific & industrial review.</h2>
            <p>
              Researchers from universities, R&D institutions, space agencies, startups, and
              industry laboratories may submit original research abstracts once the scientific
              committee opens submissions.
            </p>
            <p className="small-note">
              Submission deadline:{" "}
              {settings?.abstract_deadline ?? "To be announced after scientific committee approval"}
            </p>
          </div>
          <div>
            <p className="eyebrow">ELIGIBLE RESEARCH CATEGORIES</p>
            <ul className="gmf-bullet-list">
              {abstractCategories.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        </div>

        {!enabled ? (
          <div className="gmfc-opening">
            <p className="eyebrow">
              <LockKeyhole size={14} /> PORTAL AWAITING COMMITTEE APPROVAL
            </p>
            <h2>Abstract Submission Portal Opening Soon</h2>
            <p>
              The abstract submission portal remains disabled until the scientific committee
              approves final guidelines, deadlines, and review procedures. All PDF attachments and
              reviews are restricted to authorized administrators, authors, and assigned reviewers.
            </p>
            <Button disabled>Submissions Disabled Until Approval</Button>
          </div>
        ) : checking ? (
          <p role="status">Checking participant session…</p>
        ) : !userId ? (
          <div className="gmfc-opening">
            <h2>Sign in to submit or track an abstract</h2>
            <p>
              Submissions require a verified participant account so authors can track review status
              and assigned reviewers can access confidential research manuscripts.
            </p>
            {isSupabaseConfigured() ? (
              <Button
                variant="outline"
                onClick={() =>
                  supabase.auth.signInWithOAuth({
                    provider: "google",
                    options: { redirectTo: window.location.origin + "/call-for-abstracts" },
                  })
                }
              >
                Continue with Google <ArrowUpRight />
              </Button>
            ) : (
              <p className="small-note">Authentication is not configured in this environment.</p>
            )}
          </div>
        ) : (
          <AbstractWorkspace userId={userId} />
        )}
      </section>
    </main>
  );
}

function AbstractWorkspace({ userId }: { userId: string }) {
  const qc = useQueryClient();
  const load = useServerFn(myAbstracts);
  const submit = useServerFn(submitAbstract);
  const reviewFn = useServerFn(submitAbstractReview);

  const q = useQuery({
    queryKey: ["gmf-my-abstracts", userId],
    queryFn: () => load(),
    retry: false,
  });

  const [keywordsRaw, setKeywordsRaw] = useState("");
  const [pdfData, setPdfData] = useState<{ filename: string; base64: string }>({
    filename: "",
    base64: "",
  });
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [busy, setBusy] = useState(false);

  async function onPdfChange(file: File | undefined) {
    setError("");
    if (!file) {
      setPdfData({ filename: "", base64: "" });
      return;
    }
    if (!file.name.toLowerCase().endsWith(".pdf") || file.type !== "application/pdf") {
      setError("Only PDF files (.pdf) are accepted.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("PDF file must be 5 MB or smaller.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPdfData({
        filename: file.name,
        base64: typeof reader.result === "string" ? reader.result : "",
      });
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="gmf-abstract-workspace">
      {reference ? (
        <div role="status" className="gmfc-enquiry-confirmation">
          <Check />
          <h2>Abstract submitted.</h2>
          <strong>{reference}</strong>
          <p>An acknowledgement has been queued for your verified email.</p>
          <Button variant="outline" onClick={() => setReference("")}>
            Submit another abstract
          </Button>
        </div>
      ) : (
        <form
          className="gmfc-sponsor-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setError("");
            const f = new FormData(e.currentTarget);
            const keywords = keywordsRaw
              .split(",")
              .map((k) => k.trim())
              .filter(Boolean);
            setBusy(true);
            try {
              const res = await submit({
                data: {
                  title: String(f.get("title")),
                  author_name: String(f.get("author_name")),
                  co_authors: String(f.get("co_authors") ?? ""),
                  email: String(f.get("email")),
                  institution: String(f.get("institution")),
                  country: String(f.get("country")),
                  category: String(f.get("category")) as (typeof abstractCategories)[number],
                  abstract_text: String(f.get("abstract_text")),
                  keywords: keywords.length > 0 ? keywords : ["microgravity"],
                  pdf_filename: pdfData.filename,
                  pdf_base64: pdfData.base64,
                },
              });
              setReference(res.reference);
              await qc.invalidateQueries({ queryKey: ["gmf-my-abstracts", userId] });
            } catch (err) {
              setError(err instanceof Error ? err.message : "Abstract could not be submitted.");
            } finally {
              setBusy(false);
            }
          }}
        >
          <p className="eyebrow">SUBMIT RESEARCH ABSTRACT</p>
          <h2>Abstract submission form</h2>
          <div className="form-grid">
            <label>
              Research title
              <Input name="title" required minLength={5} maxLength={300} />
            </label>
            <label>
              Primary author name
              <Input name="author_name" required minLength={2} maxLength={120} />
            </label>
            <label>
              Co-authors (optional)
              <Input name="co_authors" maxLength={500} />
            </label>
            <label>
              Author email
              <Input name="email" type="email" required maxLength={254} />
            </label>
            <label>
              Institution / organization
              <Input name="institution" required minLength={2} maxLength={180} />
            </label>
            <label>
              Country
              <Input name="country" required minLength={2} maxLength={80} />
            </label>
            <label>
              Research category
              <select name="category" defaultValue={abstractCategories[0]}>
                {abstractCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Keywords (comma-separated)
              <Input
                value={keywordsRaw}
                onChange={(e) => setKeywordsRaw(e.target.value)}
                placeholder="microgravity, bioprinting, orbital"
                required
              />
            </label>
          </div>
          <label>
            Abstract (50–6,000 characters)
            <Textarea name="abstract_text" required minLength={50} maxLength={6000} rows={6} />
          </label>
          <label>
            Full manuscript / extended abstract PDF (optional, max 5 MB)
            <Input
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => onPdfChange(e.target.files?.[0])}
            />
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" disabled={busy}>
            {busy ? "Submitting…" : "Submit abstract"}
            <FileText />
          </Button>
        </form>
      )}

      {q.data && (
        <div className="gmf-abstract-lists">
          <h3>My submitted abstracts</h3>
          {q.data.mine.length === 0 ? (
            <p className="small-note">No abstracts submitted from this account yet.</p>
          ) : (
            <div className="admin-requests">
              {q.data.mine.map((a) => (
                <article key={a.id} className="admin-request">
                  <div>
                    <p className="eyebrow">
                      {a.submission_ref} · {a.status.replaceAll("_", " ")}
                    </p>
                    <h4>{a.title}</h4>
                    <small>{a.category}</small>
                  </div>
                </article>
              ))}
            </div>
          )}

          {q.data.isReviewer && (
            <div className="gmf-reviewer-panel">
              <p className="eyebrow">
                <ShieldCheck size={14} /> SCIENTIFIC REVIEWER DASHBOARD
              </p>
              <h3>Assigned submissions</h3>
              {q.data.assignedReviews.length === 0 ? (
                <p className="small-note">No submissions assigned to you for review.</p>
              ) : (
                q.data.assignedReviews.map((rev) => (
                  <form
                    key={rev.id}
                    className="gmfc-admin-section"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const f = new FormData(e.currentTarget);
                      const rec = String(f.get("recommendation"));
                      if (
                        rec !== "accept" &&
                        rec !== "minor_revision" &&
                        rec !== "major_revision" &&
                        rec !== "reject"
                      )
                        return;
                      await reviewFn({
                        data: {
                          review_id: rev.id,
                          recommendation: rec,
                          comments: String(f.get("comments")),
                        },
                      });
                      await q.refetch();
                    }}
                  >
                    <h4>{rev.abstract?.title ?? rev.abstract_id}</h4>
                    {rev.abstract && (
                      <>
                        <p>
                          {rev.abstract.author_name} ({rev.abstract.institution},{" "}
                          {rev.abstract.country})
                        </p>
                        <p>{rev.abstract.abstract_text}</p>
                      </>
                    )}
                    <label>
                      Recommendation
                      <select
                        name="recommendation"
                        defaultValue={
                          rev.recommendation === "pending" ? "accept" : rev.recommendation
                        }
                      >
                        <option value="accept">Accept</option>
                        <option value="minor_revision">Minor revision</option>
                        <option value="major_revision">Major revision</option>
                        <option value="reject">Reject</option>
                      </select>
                    </label>
                    <label>
                      Review comments
                      <Textarea
                        name="comments"
                        required
                        minLength={5}
                        defaultValue={rev.comments}
                      />
                    </label>
                    <Button type="submit" size="sm">
                      Save review
                    </Button>
                  </form>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
