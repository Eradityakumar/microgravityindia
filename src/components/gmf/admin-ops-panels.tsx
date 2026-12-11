import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  adminAddFinancialRecord,
  adminAssignReviewer,
  adminDeletePlanningTask,
  adminExportCsv,
  adminSaveBudgetLine,
  adminSaveEmailTemplate,
  adminSaveEventSettings,
  adminSaveFoodVendor,
  adminSaveMeetingSlot,
  adminSavePlanningTask,
  adminSaveStaffRole,
  adminUpdateAbstractStatus,
} from "@/lib/admin-platform.functions";
import {
  eventSettingsDefault,
  planningWorkstreams,
  staffRoles,
  type PlanningWorkstream,
  type StaffRole,
} from "@/lib/gmf-content";
import { formatInrFromMinor } from "@/lib/registration";
import { downloadCsvFile } from "@/lib/csv";
import type { PlatformOverviewData } from "./admin-platform-panels";

export function AdminAbstractsAndB2bPanel({
  data,
  onReload,
}: {
  data: PlatformOverviewData;
  onReload: () => Promise<unknown>;
}) {
  const assignRev = useServerFn(adminAssignReviewer);
  const updateStatus = useServerFn(adminUpdateAbstractStatus);
  const saveSlot = useServerFn(adminSaveMeetingSlot);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function run(fn: () => Promise<unknown>, text: string) {
    setMsg("");
    setErr("");
    try {
      await fn();
      await onReload();
      setMsg(text);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Action failed.");
    }
  }

  return (
    <div className="gmfc-admin">
      {msg && <p role="status">{msg}</p>}
      {err && (
        <p className="form-error" role="alert">
          {err}
        </p>
      )}

      <div className="gmfc-admin-section">
        <h3>Abstract Submissions &amp; Reviewer Assignment ({data.abstracts.length})</h3>
        {data.abstracts.length === 0 ? (
          <p className="small-note">No abstract submissions yet.</p>
        ) : (
          data.abstracts.map((a) => (
            <div key={a.id} className="gmfc-admin-section">
              <p className="eyebrow">
                {a.submission_ref} · {a.status.replaceAll("_", " ")}
              </p>
              <h4>{a.title}</h4>
              <p>
                {a.author_name} ({a.email}) · {a.institution}, {a.country} · {a.category}
              </p>
              <div className="inline-actions">
                <form
                  className="inline-actions"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    run(
                      () =>
                        assignRev({
                          data: {
                            abstract_id: a.id,
                            reviewer_id: String(f.get("reviewer_id")),
                          },
                        }),
                      "Reviewer assigned.",
                    );
                  }}
                >
                  <Input name="reviewer_id" required placeholder="Reviewer user UUID" />
                  <Button size="sm" variant="outline" type="submit">
                    Assign reviewer
                  </Button>
                </form>
                <form
                  className="inline-actions"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    run(
                      () =>
                        updateStatus({
                          data: {
                            id: a.id,
                            status: String(f.get("status")) as
                              | "submitted"
                              | "under_review"
                              | "revision_requested"
                              | "accepted"
                              | "rejected",
                          },
                        }),
                      "Abstract decision saved.",
                    );
                  }}
                >
                  <select name="status" defaultValue={a.status}>
                    {[
                      "submitted",
                      "under_review",
                      "revision_requested",
                      "accepted",
                      "rejected",
                    ].map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <Button size="sm" type="submit">
                    Update status
                  </Button>
                </form>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="gmfc-admin-section">
        <h3>B2B Meeting Slots &amp; Locations</h3>
        <form
          className="inline-actions"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            run(
              () =>
                saveSlot({
                  data: {
                    slot_code: String(f.get("slot_code")),
                    day: Number(f.get("day")) === 2 ? 2 : 1,
                    label: String(f.get("label")),
                    location: String(f.get("location")),
                    capacity_tables: Number(f.get("capacity_tables") ?? 20),
                    active: f.get("active") === "on",
                  },
                }),
              "Meeting slot saved.",
            );
          }}
        >
          <Input name="slot_code" required placeholder="2027-02-15T10:00" />
          <select name="day" defaultValue="1">
            <option value="1">Day 1</option>
            <option value="2">Day 2</option>
          </select>
          <Input name="label" required placeholder="15 Feb · 10:00 IST" />
          <Input name="location" defaultValue="B2B & Scientific Networking Centre" />
          <Input name="capacity_tables" type="number" min={1} max={50} defaultValue={20} />
          <label>
            <input type="checkbox" name="active" defaultChecked /> Active
          </label>
          <Button size="sm" type="submit">
            Save slot
          </Button>
        </form>
        <p className="small-note">
          Configured slots: {data.meetingSlots.length} · Scheduled meetings monitored:{" "}
          {data.meetings.length}
        </p>
      </div>
    </div>
  );
}

export function AdminPlanningPanel({
  data,
  onReload,
}: {
  data: PlatformOverviewData;
  onReload: () => Promise<unknown>;
}) {
  const saveTask = useServerFn(adminSavePlanningTask);
  const delTask = useServerFn(adminDeletePlanningTask);
  const saveVendor = useServerFn(adminSaveFoodVendor);
  const [workstreamFilter, setWorkstreamFilter] = useState<string>("all");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function run(fn: () => Promise<unknown>, text: string) {
    setMsg("");
    setErr("");
    try {
      await fn();
      await onReload();
      setMsg(text);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Action failed.");
    }
  }

  return (
    <div className="gmfc-admin">
      {msg && <p role="status">{msg}</p>}
      {err && (
        <p className="form-error" role="alert">
          {err}
        </p>
      )}

      <div className="gmfc-admin-section">
        <p className="eyebrow">RESTRICTED INTERNAL OPERATIONS · NEVER PUBLIC</p>
        <h2>Event Planning Workstreams &amp; Task Tracker</h2>
        <form
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const form = e.currentTarget;
            run(async () => {
              await saveTask({
                data: {
                  workstream: String(f.get("workstream")) as PlanningWorkstream,
                  title: String(f.get("title")),
                  description: String(f.get("description") ?? ""),
                  assignee: String(f.get("assignee") ?? ""),
                  priority: String(f.get("priority")) as "low" | "medium" | "high" | "critical",
                  deadline: String(f.get("deadline") ?? "") || null,
                  status: String(f.get("status")) as "todo" | "in_progress" | "blocked" | "done",
                  notes: String(f.get("notes") ?? ""),
                },
              });
              form.reset();
            }, "Planning task saved.");
          }}
        >
          <select name="workstream" defaultValue="venue">
            {Object.entries(planningWorkstreams).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <Input name="title" required placeholder="Task title" />
          <Input name="assignee" placeholder="Assigned person or team" />
          <select name="priority" defaultValue="medium">
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
          <Input name="deadline" type="date" aria-label="Deadline" />
          <select name="status" defaultValue="todo">
            <option value="todo">To do</option>
            <option value="in_progress">In progress</option>
            <option value="blocked">Blocked</option>
            <option value="done">Done</option>
          </select>
          <Textarea name="description" placeholder="Task description" rows={2} />
          <Textarea name="notes" placeholder="Internal notes" rows={2} />
          <Button type="submit">Add Planning Task</Button>
        </form>

        <label>
          Filter by workstream
          <select value={workstreamFilter} onChange={(e) => setWorkstreamFilter(e.target.value)}>
            <option value="all">All 17 workstreams</option>
            {Object.entries(planningWorkstreams).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>

        <ul className="exp-admin-list">
          {data.planningTasks
            .filter((t) => workstreamFilter === "all" || t.workstream === workstreamFilter)
            .map((t) => (
              <li key={t.id}>
                <span>
                  <strong>{t.title}</strong> ·{" "}
                  {planningWorkstreams[t.workstream as PlanningWorkstream] ?? t.workstream} ·{" "}
                  {t.assignee || "Unassigned"} · {t.priority} · {t.status}
                  {t.deadline ? ` · due ${t.deadline}` : ""}
                </span>
                <div className="inline-actions">
                  {t.status !== "done" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        run(
                          () =>
                            saveTask({
                              data: {
                                id: t.id,
                                workstream: t.workstream as PlanningWorkstream,
                                title: t.title,
                                description: t.description,
                                assignee: t.assignee,
                                priority: t.priority as "low" | "medium" | "high" | "critical",
                                deadline: t.deadline,
                                status: "done",
                                notes: t.notes,
                              },
                            }),
                          "Task marked done.",
                        )
                      }
                    >
                      Mark Done
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => run(() => delTask({ data: { id: t.id } }), "Task deleted.")}
                  >
                    Delete
                  </Button>
                </div>
              </li>
            ))}
        </ul>
      </div>

      <div className="gmfc-admin-section">
        <h3>Food-Truck Vendor Management</h3>
        <form
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const form = e.currentTarget;
            run(async () => {
              await saveVendor({
                data: {
                  vendor_name: String(f.get("vendor_name")),
                  cuisine: String(f.get("cuisine") ?? ""),
                  contact_name: String(f.get("contact_name") ?? ""),
                  email: String(f.get("email") ?? ""),
                  phone: String(f.get("phone") ?? ""),
                  stall_fee_minor: Math.round(Number(f.get("fee_inr") ?? 0) * 100),
                  status: String(f.get("status")) as
                    "prospective" | "approved" | "contracted" | "declined",
                  notes: String(f.get("notes") ?? ""),
                },
              });
              form.reset();
            }, "Vendor saved.");
          }}
        >
          <Input name="vendor_name" required placeholder="Vendor name" />
          <Input name="cuisine" placeholder="Cuisine" />
          <Input name="contact_name" placeholder="Contact name" />
          <Input name="email" type="email" placeholder="Email" />
          <Input name="phone" placeholder="Phone" />
          <Input
            name="fee_inr"
            type="number"
            min={0}
            defaultValue={0}
            placeholder="Stall fee INR"
          />
          <select name="status" defaultValue="prospective">
            <option value="prospective">Prospective</option>
            <option value="approved">Approved</option>
            <option value="contracted">Contracted</option>
            <option value="declined">Declined</option>
          </select>
          <Input name="notes" placeholder="Notes" />
          <Button type="submit">Add Food Vendor</Button>
        </form>
        <ul className="exp-admin-list">
          {data.foodVendors.map((v) => (
            <li key={v.id}>
              <span>
                <strong>{v.vendor_name}</strong> · {v.cuisine} ·{" "}
                {formatInrFromMinor(v.stall_fee_minor)} · {v.status}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function AdminFinancePanel({
  data,
  onReload,
}: {
  data: PlatformOverviewData;
  onReload: () => Promise<unknown>;
}) {
  const addRecord = useServerFn(adminAddFinancialRecord);
  const saveBudget = useServerFn(adminSaveBudgetLine);
  const exportCsv = useServerFn(adminExportCsv);
  const [msg, setMsg] = useState("");

  const revenueProjections = data.financialBudgets.filter((b) => b.kind === "revenue_projection");
  const launchPartyBudgets = data.financialBudgets.filter((b) => b.kind === "launch_party_budget");

  const totalProjectedRevenue = revenueProjections.reduce(
    (n, b) => n + Number(b.projected_minor),
    0,
  );
  const totalLaunchPartyBudget = launchPartyBudgets.reduce(
    (n, b) => n + Number(b.projected_minor),
    0,
  );
  const totalActualRevenue =
    data.stats.actualTicketRevenueMinor +
    data.stats.actualExhibitionRevenueMinor +
    data.stats.actualSponsorshipRevenueMinor +
    data.financialRecords
      .filter((r) => r.record_type === "manual_revenue" && r.status === "received")
      .reduce((n, r) => n + Number(r.amount_minor), 0);
  const totalExpenses = data.financialRecords
    .filter((r) => r.record_type === "expense")
    .reduce((n, r) => n + Number(r.amount_minor), 0);

  return (
    <div className="gmfc-admin">
      {msg && <p role="status">{msg}</p>}
      <div className="gmfc-admin-section">
        <p className="eyebrow">PRIVATE FINANCIAL MANAGEMENT · NEVER PUBLIC</p>
        <h2>Projected vs. Actual Revenue &amp; Budgets</h2>
        <div className="gmf-kpi-grid">
          <div className="gmf-kpi-card">
            <span>Total Projected Revenue</span>
            <strong>{formatInrFromMinor(totalProjectedRevenue)}</strong>
          </div>
          <div className="gmf-kpi-card">
            <span>Actual Collected Revenue</span>
            <strong>{formatInrFromMinor(totalActualRevenue)}</strong>
          </div>
          <div className="gmf-kpi-card">
            <span>Launch-Party Budget (Proposed)</span>
            <strong>{formatInrFromMinor(totalLaunchPartyBudget)}</strong>
          </div>
          <div className="gmf-kpi-card">
            <span>Recorded Expenses</span>
            <strong>{formatInrFromMinor(totalExpenses)}</strong>
          </div>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={async () => {
            const res = await exportCsv({ data: { dataset: "finance" } });
            downloadCsvFile(res.csv, res.filename);
          }}
        >
          Export Financial Report CSV
        </Button>
      </div>

      <div className="gmfc-admin-section">
        <h3>Revenue Projections (Editable)</h3>
        {revenueProjections.map((b) => (
          <form
            key={b.id}
            className="inline-actions"
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              await saveBudget({
                data: {
                  id: b.id,
                  projected_minor: Math.round(Number(f.get("inr")) * 100),
                  notes: String(f.get("notes") ?? ""),
                },
              });
              await onReload();
              setMsg(`Updated ${b.label}.`);
            }}
          >
            <span>{b.label}</span>
            <Input name="inr" type="number" defaultValue={Number(b.projected_minor) / 100} />
            <Input name="notes" defaultValue={b.notes} />
            <Button size="sm" variant="outline" type="submit">
              Save
            </Button>
          </form>
        ))}
      </div>

      <div className="gmfc-admin-section">
        <h3>Proposed Launch-Party Budget ({formatInrFromMinor(totalLaunchPartyBudget)})</h3>
        {launchPartyBudgets.map((b) => (
          <form
            key={b.id}
            className="inline-actions"
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              await saveBudget({
                data: {
                  id: b.id,
                  projected_minor: Math.round(Number(f.get("inr")) * 100),
                  notes: String(f.get("notes") ?? ""),
                },
              });
              await onReload();
              setMsg(`Updated ${b.label}.`);
            }}
          >
            <span>{b.label}</span>
            <Input name="inr" type="number" defaultValue={Number(b.projected_minor) / 100} />
            <Input name="notes" defaultValue={b.notes} />
            <Button size="sm" variant="outline" type="submit">
              Save
            </Button>
          </form>
        ))}
      </div>

      <div className="gmfc-admin-section">
        <h3>Expense &amp; Actual Transaction Ledger</h3>
        <form
          className="form-grid"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const form = e.currentTarget;
            await addRecord({
              data: {
                record_type: String(f.get("record_type")) as "expense" | "manual_revenue",
                category: String(f.get("category")),
                description: String(f.get("description")),
                amount_minor: Math.round(Number(f.get("inr")) * 100),
                status: String(f.get("status")) as "planned" | "approved" | "paid" | "received",
                reference: String(f.get("reference") ?? ""),
              },
            });
            form.reset();
            await onReload();
            setMsg("Financial record added.");
          }}
        >
          <select name="record_type" defaultValue="expense">
            <option value="expense">Expense</option>
            <option value="manual_revenue">Manual Revenue (e.g. Food Stall)</option>
          </select>
          <Input name="category" required placeholder="Category" />
          <Input name="description" required placeholder="Description" />
          <Input name="inr" type="number" min={0} required placeholder="Amount (INR)" />
          <select name="status" defaultValue="planned">
            <option value="planned">Planned</option>
            <option value="approved">Approved</option>
            <option value="paid">Paid</option>
            <option value="received">Received</option>
          </select>
          <Input name="reference" placeholder="Invoice / reference" />
          <Button type="submit">Record Entry</Button>
        </form>
        <ul className="exp-admin-list">
          {data.financialRecords.map((r) => (
            <li key={r.id}>
              <span>
                {r.occurred_on} · {r.record_type} · <strong>{r.category}</strong> · {r.description}{" "}
                · {formatInrFromMinor(Number(r.amount_minor))} · {r.status}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function AdminSettingsPanel({
  data,
  onReload,
}: {
  data: PlatformOverviewData;
  onReload: () => Promise<unknown>;
}) {
  const saveSettings = useServerFn(adminSaveEventSettings);
  const saveTemplate = useServerFn(adminSaveEmailTemplate);
  const saveRole = useServerFn(adminSaveStaffRole);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const s = data.eventSettings ?? eventSettingsDefault;

  async function run(fn: () => Promise<unknown>, text: string) {
    setMsg("");
    setErr("");
    try {
      await fn();
      await onReload();
      setMsg(text);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Save failed.");
    }
  }

  return (
    <div className="gmfc-admin">
      {msg && <p role="status">{msg}</p>}
      {err && (
        <p className="form-error" role="alert">
          {err}
        </p>
      )}

      <div className="gmfc-admin-section">
        <h3>Centralized Event Settings</h3>
        <form
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            run(
              () =>
                saveSettings({
                  data: {
                    event_name: String(f.get("event_name")),
                    short_name: String(f.get("short_name")),
                    theme: String(f.get("theme")),
                    proposed_dates: String(f.get("proposed_dates")),
                    dates_confirmed: f.get("dates_confirmed") === "on",
                    start_iso: String(f.get("start_iso")),
                    end_iso: String(f.get("end_iso")),
                    venue_name: String(f.get("venue_name")),
                    venue_city: String(f.get("venue_city")),
                    venue_confirmed: f.get("venue_confirmed") === "on",
                    target_participants: Number(f.get("target_participants")),
                    target_booths: Number(f.get("target_booths")),
                    proposed_workshops: Number(f.get("proposed_workshops")),
                    proposed_presentations: Number(f.get("proposed_presentations")),
                    target_b2b_meetings: String(f.get("target_b2b_meetings")),
                    focus_areas: String(f.get("focus_areas"))
                      .split(",")
                      .map((x) => x.trim())
                      .filter(Boolean),
                    abstract_portal_enabled: f.get("abstract_portal_enabled") === "on",
                    abstract_deadline: String(f.get("abstract_deadline")),
                  },
                }),
              "Event settings updated.",
            );
          }}
        >
          <Input name="event_name" defaultValue={s.event_name} required />
          <Input name="short_name" defaultValue={s.short_name} required />
          <Input name="theme" defaultValue={s.theme} required />
          <Input name="proposed_dates" defaultValue={s.proposed_dates} required />
          <Input name="start_iso" defaultValue={s.start_iso} required />
          <Input name="end_iso" defaultValue={s.end_iso} required />
          <Input name="venue_name" defaultValue={s.venue_name} required />
          <Input name="venue_city" defaultValue={s.venue_city} required />
          <Input name="target_participants" type="number" defaultValue={s.target_participants} />
          <Input name="target_booths" type="number" defaultValue={s.target_booths} />
          <Input name="proposed_workshops" type="number" defaultValue={s.proposed_workshops} />
          <Input
            name="proposed_presentations"
            type="number"
            defaultValue={s.proposed_presentations}
          />
          <Input name="target_b2b_meetings" defaultValue={s.target_b2b_meetings} />
          <Input name="abstract_deadline" defaultValue={s.abstract_deadline} />
          <Input name="focus_areas" defaultValue={s.focus_areas.join(", ")} />
          <label>
            <input type="checkbox" name="dates_confirmed" defaultChecked={s.dates_confirmed} />{" "}
            Dates confirmed
          </label>
          <label>
            <input type="checkbox" name="venue_confirmed" defaultChecked={s.venue_confirmed} />{" "}
            Venue confirmed
          </label>
          <label>
            <input
              type="checkbox"
              name="abstract_portal_enabled"
              defaultChecked={s.abstract_portal_enabled}
            />{" "}
            Enable Abstract Submissions
          </label>
          <Button type="submit">Save Event Settings</Button>
        </form>
      </div>

      <div className="gmfc-admin-section">
        <h3>
          Configurable Email Templates &amp; Queued Notifications ({data.notifications.length})
        </h3>
        {data.emailTemplates.map((tpl) => (
          <form
            key={tpl.template_key}
            className="gmfc-admin-section"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              run(
                () =>
                  saveTemplate({
                    data: {
                      template_key: tpl.template_key,
                      subject: String(f.get("subject")),
                      body_template: String(f.get("body_template")),
                      active: f.get("active") === "on",
                    },
                  }),
                `Saved template ${tpl.template_key}.`,
              );
            }}
          >
            <strong>{tpl.template_key}</strong>
            <Input name="subject" defaultValue={tpl.subject} />
            <Textarea name="body_template" defaultValue={tpl.body_template} rows={2} />
            <label>
              <input type="checkbox" name="active" defaultChecked={tpl.active} /> Active
            </label>
            <Button size="sm" type="submit">
              Save template
            </Button>
          </form>
        ))}
      </div>

      <div className="gmfc-admin-section">
        <h3>Staff Role Management</h3>
        <form
          className="inline-actions"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            run(
              () =>
                saveRole({
                  data: {
                    user_id: String(f.get("user_id")),
                    staff_role: String(f.get("staff_role")) as StaffRole,
                    remove: false,
                  },
                }),
              "Staff role assigned.",
            );
          }}
        >
          <Input name="user_id" required placeholder="User UUID" />
          <select name="staff_role" defaultValue="event_admin">
            {Object.entries(staffRoles).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <Button size="sm" type="submit">
            Assign role
          </Button>
        </form>
        <ul className="exp-admin-list">
          {data.staffRoles.map((r) => (
            <li key={r.user_id}>
              <span>
                {r.user_id} ·{" "}
                <strong>{staffRoles[r.staff_role as StaffRole] ?? r.staff_role}</strong>
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  run(
                    () =>
                      saveRole({
                        data: {
                          user_id: r.user_id,
                          staff_role: r.staff_role as StaffRole,
                          remove: true,
                        },
                      }),
                    "Role removed.",
                  )
                }
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      </div>

      <div className="gmfc-admin-section">
        <h3>Recent Audit Logs ({data.auditLogs.length})</h3>
        <ul className="exp-admin-list">
          {data.auditLogs.slice(0, 30).map((log) => (
            <li key={log.id}>
              <span>
                {new Date(log.created_at).toLocaleString("en-IN")} · <strong>{log.action}</strong> ·{" "}
                {log.entity_type} · {log.entity_id.slice(0, 12)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
