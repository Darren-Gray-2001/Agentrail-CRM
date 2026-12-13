import { useCallback, useEffect, useMemo, useState } from "react";
import * as API from "./api.js";
import { STAGES, OPEN_STAGES, SOURCES, ACTIVITY_TYPES, DEFAULT_FOLLOW_UP_DAYS, isOpen } from "./shared/constants.js";
import { today, addDays, relDay, fmtDate, fmtWhen, money, csvToLeads, leadsToCsv } from "./util.js";

// ---------- routing (hash based, works on any static host) ----------
function useRoute() {
  const read = () => (location.hash.replace(/^#\/?/, "") || "today").split("/");
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => setRoute(read());
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return route;
}
const go = (path) => (location.hash = `#/${path}`);

// ---------- small building blocks ----------
function StageBadge({ stage }) {
  return <span className={`stage stage-${stage.toLowerCase()}`}>{stage}</span>;
}
function DueBadge({ lead }) {
  if (!isOpen(lead)) return <span className="due muted">Closed</span>;
  if (!lead.nextFollowUp) return <span className="due due-none">⚑ Needs a next step</span>;
  const t = today();
  const cls = lead.nextFollowUp < t ? "due-over" : lead.nextFollowUp === t ? "due-today" : "due-later";
  return <span className={`due ${cls}`}>{lead.nextFollowUp < t ? "● " : ""}{relDay(lead.nextFollowUp)}</span>;
}
function Modal({ title, onClose, children }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <header>
          <h2>{title}</h2>
          <button className="icon" onClick={onClose} aria-label="Close">✕</button>
        </header>
        {children}
      </div>
    </div>
  );
}
function Field({ label, children, hint }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small className="muted">{hint}</small>}
    </label>
  );
}
function QuickDates({ onPick }) {
  return (
    <div className="quick" role="group" aria-label="Quick follow-up dates">
      {[["+1 day", 1], ["+3 days", 3], ["+1 week", 7], ["+2 weeks", 14]].map(([l, n]) => (
        <button type="button" key={l} className="chip" onClick={() => onPick(addDays(n))}>{l}</button>
      ))}
      <button type="button" className="chip" onClick={() => onPick(null)}>No date</button>
    </div>
  );
}

// ---------- forms ----------
const EMPTY = { company: "", contactName: "", title: "", email: "", phone: "", source: "Other", stage: "New", value: 0, owner: "", nextFollowUp: addDays(1), notes: "" };

function LeadForm({ initial, owners, onSave, onCancel }) {
  const [f, setF] = useState({ ...EMPTY, ...initial });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const closed = f.stage === "Won" || f.stage === "Lost";
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      await onSave({ ...f, value: Number(f.value) || 0, nextFollowUp: closed ? null : f.nextFollowUp || null });
    } catch (x) {
      setErr(x.message);
      setBusy(false);
    }
  }
  return (
    <form className="form" onSubmit={submit}>
      <div className="grid2">
        <Field label="Company *"><input required maxLength={120} value={f.company} onChange={set("company")} autoFocus /></Field>
        <Field label="Contact name *"><input required maxLength={120} value={f.contactName} onChange={set("contactName")} /></Field>
        <Field label="Title"><input maxLength={120} value={f.title} onChange={set("title")} /></Field>
        <Field label="Email"><input type="email" maxLength={200} value={f.email} onChange={set("email")} /></Field>
        <Field label="Phone"><input maxLength={40} value={f.phone} onChange={set("phone")} /></Field>
        <Field label="Owner">
          <input maxLength={80} list="owners" value={f.owner} onChange={set("owner")} />
          <datalist id="owners">{owners.map((o) => <option key={o} value={o} />)}</datalist>
        </Field>
        <Field label="Source"><select value={f.source} onChange={set("source")}>{SOURCES.map((s) => <option key={s}>{s}</option>)}</select></Field>
        <Field label="Stage"><select value={f.stage} onChange={set("stage")}>{STAGES.map((s) => <option key={s}>{s}</option>)}</select></Field>
        <Field label="Deal value (USD)"><input type="number" min="0" step="1000" value={f.value} onChange={set("value")} /></Field>
        <Field label="Next follow-up" hint={closed ? "Closed leads don't need a follow-up." : undefined}>
          <input type="date" disabled={closed} value={closed ? "" : f.nextFollowUp || ""} onChange={set("nextFollowUp")} />
        </Field>
      </div>
      {!closed && <QuickDates onPick={(d) => setF((x) => ({ ...x, nextFollowUp: d }))} />}
      <Field label="Notes"><textarea rows={3} maxLength={5000} value={f.notes} onChange={set("notes")} /></Field>
      {err && <p className="error" role="alert">{err}</p>}
      <div className="actions">
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
        <button className="btn primary" disabled={busy}>{busy ? "Saving…" : "Save lead"}</button>
      </div>
    </form>
  );
}

function ActivityForm({ lead, onSave, compact }) {
  const [type, setType] = useState("Call");
  const [summary, setSummary] = useState("");
  const [outcome, setOutcome] = useState("");
  const suggested = isOpen(lead) ? addDays(DEFAULT_FOLLOW_UP_DAYS[lead.stage] || 3) : null;
  const [next, setNext] = useState(suggested);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      await onSave({ type, summary, outcome, ...(isOpen(lead) ? { nextFollowUp: next || null } : {}) });
      setSummary("");
      setOutcome("");
    } catch (x) {
      setErr(x.message);
    }
    setBusy(false);
  }
  return (
    <form className={`form activity-form ${compact ? "compact" : ""}`} onSubmit={submit}>
      <div className="seg" role="radiogroup" aria-label="Activity type">
        {ACTIVITY_TYPES.map((t) => (
          <button type="button" role="radio" aria-checked={type === t} key={t} className={type === t ? "on" : ""} onClick={() => setType(t)}>{t}</button>
        ))}
      </div>
      <Field label="What happened? *"><input required maxLength={500} value={summary} onChange={(e) => setSummary(e.target.value)} placeholder={type === "Call" ? "e.g. Called Pat about the revised order form" : "Short summary"} /></Field>
      <Field label="Outcome"><input maxLength={500} value={outcome} onChange={(e) => setOutcome(e.target.value)} placeholder="e.g. Agreed to 20% with a 2-year term" /></Field>
      {isOpen(lead) && (
        <>
          <Field label="Next follow-up"><input type="date" value={next || ""} onChange={(e) => setNext(e.target.value || null)} /></Field>
          <QuickDates onPick={setNext} />
        </>
      )}
      {err && <p className="error" role="alert">{err}</p>}
      <div className="actions">
        <button className="btn primary" disabled={busy || !summary.trim()}>{busy ? "Saving…" : isOpen(lead) ? "Log & reschedule" : "Log activity"}</button>
      </div>
    </form>
  );
}

// ---------- views ----------
function Row({ lead, onLog }) {
  return (
    <li className="row">
      <a className="row-main" href={`#/lead/${lead.id}`}>
        <strong>{lead.company}</strong>
        <span className="muted">{lead.contactName}{lead.title ? ` · ${lead.title}` : ""}</span>
      </a>
      <StageBadge stage={lead.stage} />
      <span className="num">{money(lead.value)}</span>
      <span className="muted small">Last touch: {fmtWhen(lead.lastTouch)}</span>
      <DueBadge lead={lead} />
      {onLog && <button className="btn small" onClick={() => onLog(lead)}>Log & reschedule</button>}
    </li>
  );
}

function TodayView({ leads, onLog }) {
  const t = today();
  const open = leads.filter(isOpen);
  const byDate = (a, b) => (a.nextFollowUp || "").localeCompare(b.nextFollowUp || "") || b.value - a.value;
  const groups = [
    ["Overdue", open.filter((l) => l.nextFollowUp && l.nextFollowUp < t).sort(byDate), "over"],
    ["Due today", open.filter((l) => l.nextFollowUp === t).sort((a, b) => b.value - a.value), "today"],
    ["Needs a next step", open.filter((l) => !l.nextFollowUp).sort((a, b) => b.value - a.value), "none"],
    ["Coming up (next 7 days)", open.filter((l) => l.nextFollowUp > t && l.nextFollowUp <= addDays(7)).sort(byDate), "later"],
  ];
  const todo = groups[0][1].length + groups[1][1].length;
  return (
    <section>
      <div className="page-head">
        <div>
          <div className="eyebrow">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</div>
          <h1>{todo === 0 ? "You're all caught up." : `${todo} follow-up${todo === 1 ? "" : "s"} to do today`}</h1>
        </div>
      </div>
      <div className="stats">
        <div><b>{groups[0][1].length}</b><span>overdue</span></div>
        <div><b>{groups[1][1].length}</b><span>due today</span></div>
        <div><b>{groups[2][1].length}</b><span>without a next step</span></div>
        <div><b>{money(open.reduce((s, l) => s + l.value, 0))}</b><span>open pipeline</span></div>
      </div>
      {groups.map(([title, list, cls]) =>
        list.length ? (
          <div key={title} className={`group group-${cls}`}>
            <h2>{title} <span className="count">{list.length}</span></h2>
            <ul className="rows">{list.map((l) => <Row key={l.id} lead={l} onLog={onLog} />)}</ul>
          </div>
        ) : null
      )}
    </section>
  );
}

function LeadsView({ leads, onNew, onImported, setToast }) {
  const [q, setQ] = useState("");
  const [stage, setStage] = useState("");
  const [owner, setOwner] = useState("");
  const [sort, setSort] = useState("next");
  const [importing, setImporting] = useState(false);
  const owners = [...new Set(leads.map((l) => l.owner).filter(Boolean))].sort();
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    const list = leads.filter((l) => (!s || `${l.company} ${l.contactName} ${l.email}`.toLowerCase().includes(s)) && (!stage || (stage === "open" ? isOpen(l) : l.stage === stage)) && (!owner || l.owner === owner));
    const cmp = {
      next: (a, b) => (a.nextFollowUp || "9999").localeCompare(b.nextFollowUp || "9999"),
      value: (a, b) => b.value - a.value,
      touch: (a, b) => (b.lastTouch || "").localeCompare(a.lastTouch || ""),
      company: (a, b) => a.company.localeCompare(b.company),
    }[sort];
    return [...list].sort(cmp);
  }, [leads, q, stage, owner, sort]);

  function exportCsv() {
    const blob = new Blob([leadsToCsv(leads)], { type: "text/csv" });
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: `agentrail-leads-${today()}.csv` });
    a.click();
    URL.revokeObjectURL(a.href);
    setToast(`Exported ${leads.length} leads.`);
  }

  return (
    <section>
      <div className="page-head">
        <h1>Leads <span className="count">{leads.length}</span></h1>
        <div className="actions">
          <button className="btn" onClick={() => setImporting(true)}>Import CSV</button>
          <button className="btn" onClick={exportCsv} disabled={!leads.length}>Export CSV</button>
          <button className="btn primary" onClick={onNew}>+ New lead</button>
        </div>
      </div>
      <div className="filters">
        <input type="search" placeholder="Search company, contact or email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search leads" />
        <select value={stage} onChange={(e) => setStage(e.target.value)} aria-label="Filter by stage">
          <option value="">All stages</option>
          <option value="open">Open only</option>
          {STAGES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={owner} onChange={(e) => setOwner(e.target.value)} aria-label="Filter by owner">
          <option value="">All owners</option>
          {owners.map((o) => <option key={o}>{o}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="next">Sort: next follow-up</option>
          <option value="value">Sort: deal value</option>
          <option value="touch">Sort: last touch</option>
          <option value="company">Sort: company A–Z</option>
        </select>
      </div>
      {shown.length ? <ul className="rows">{shown.map((l) => <Row key={l.id} lead={l} />)}</ul> : <p className="empty-note">No leads match these filters.</p>}
      {importing && <ImportDialog onClose={() => setImporting(false)} onDone={(r) => { setImporting(false); onImported(r); }} />}
    </section>
  );
}

function ImportDialog({ onClose, onDone }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const parsed = useMemo(() => (text.trim() ? csvToLeads(text) : null), [text]);
  async function run() {
    setBusy(true);
    setErr("");
    try {
      onDone(await API.importRows(parsed.leads));
    } catch (x) {
      setErr(x.message);
      setBusy(false);
    }
  }
  return (
    <Modal title="Import leads from a spreadsheet" onClose={onClose}>
      <p className="muted">Export your sheet as CSV, then choose the file or paste it below. Recognised columns: company, contact, title, email, phone, source, stage, deal_value_usd, owner, next_step, next_step_date (YYYY-MM-DD), notes.</p>
      <input type="file" accept=".csv,text/csv" aria-label="CSV file" onChange={async (e) => e.target.files[0] && setText(await e.target.files[0].text())} />
      <textarea rows={7} value={text} onChange={(e) => setText(e.target.value)} placeholder="company,contact,email,stage,deal_value_usd,next_step_date&#10;Acme AI,Jo Lee,jo@acme.example,Qualified,25000,2026-12-20" aria-label="CSV text" />
      {parsed && (
        <p className="note">
          Ready to import <b>{parsed.leads.length}</b> row{parsed.leads.length === 1 ? "" : "s"}.
          {parsed.ignored.length > 0 && ` Ignoring columns: ${parsed.ignored.join(", ")}.`} Rows without a company or contact will be skipped.
        </p>
      )}
      {err && <p className="error" role="alert">{err}</p>}
      <div className="actions">
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn primary" disabled={!parsed?.leads.length || busy} onClick={run}>{busy ? "Importing…" : "Import"}</button>
      </div>
    </Modal>
  );
}

function PipelineView({ leads, onMove }) {
  const open = leads.filter(isOpen);
  return (
    <section>
      <div className="page-head">
        <h1>Pipeline</h1>
        <div className="pipe-total">
          <span className="muted">Open pipeline</span> <b>{money(open.reduce((s, l) => s + l.value, 0))}</b> <span className="muted">in {open.length} deals</span>
        </div>
      </div>
      <div className="board">
        {STAGES.map((s) => {
          const list = leads.filter((l) => l.stage === s).sort((a, b) => b.value - a.value);
          return (
            <div key={s} className={`col col-${s.toLowerCase()}`}>
              <header>
                <StageBadge stage={s} />
                <span className="count">{list.length}</span>
                <span className="num">{money(list.reduce((t, l) => t + l.value, 0))}</span>
              </header>
              {list.map((l) => (
                <article key={l.id} className="card">
                  <a href={`#/lead/${l.id}`}><strong>{l.company}</strong></a>
                  <span className="muted small">{l.contactName} · {money(l.value)}</span>
                  <DueBadge lead={l} />
                  <label className="move">
                    <span className="sr">Move {l.company} to stage</span>
                    <select value={l.stage} onChange={(e) => onMove(l, e.target.value)}>
                      {STAGES.map((x) => <option key={x}>{x}</option>)}
                    </select>
                  </label>
                </article>
              ))}
              {!list.length && <p className="muted small empty-col">No deals</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function LeadView({ id, owners, onChanged, onDeleted, setToast }) {
  const [lead, setLead] = useState(null);
  const [err, setErr] = useState("");
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    setLead(null);
    API.getLead(id).then(setLead, (x) => setErr(x.message));
  }, [id]);
  const update = (l) => { setLead(l); onChanged(l); };
  if (err) return <p className="error">{err} <a href="#/leads">Back to leads</a></p>;
  if (!lead) return <p className="muted">Loading…</p>;

  async function changeStage(stage) {
    const patch = { stage };
    if (OPEN_STAGES.includes(stage) && !lead.nextFollowUp) patch.nextFollowUp = addDays(DEFAULT_FOLLOW_UP_DAYS[stage]);
    update(await API.updateLead(id, patch));
    setToast(`Moved to ${stage}.`);
  }
  async function remove() {
    if (!confirm(`Delete ${lead.company} and its ${lead.activities.length} activities? This can't be undone.`)) return;
    await API.deleteLead(id);
    onDeleted(id);
    setToast(`Deleted ${lead.company}.`);
    go("leads");
  }

  return (
    <section className="detail">
      <a href="#/leads" className="back">← All leads</a>
      <div className="page-head">
        <div>
          <h1>{lead.company}</h1>
          <p className="muted">{lead.contactName}{lead.title ? `, ${lead.title}` : ""}</p>
        </div>
        <div className="actions">
          <button className="btn" onClick={() => setEditing(true)}>Edit</button>
          <button className="btn danger" onClick={remove}>Delete</button>
        </div>
      </div>
      <div className="detail-grid">
        <div className="panel">
          <dl className="facts">
            <dt>Stage</dt>
            <dd>
              <select value={lead.stage} onChange={(e) => changeStage(e.target.value).catch((x) => setToast(x.message))} aria-label="Stage">
                {STAGES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </dd>
            <dt>Next follow-up</dt><dd><DueBadge lead={lead} /> {lead.nextFollowUp && <span className="muted small">({fmtDate(lead.nextFollowUp)})</span>}</dd>
            <dt>Deal value</dt><dd>{money(lead.value)}</dd>
            <dt>Owner</dt><dd>{lead.owner || "—"}</dd>
            <dt>Source</dt><dd>{lead.source}</dd>
            <dt>Email</dt><dd>{lead.email ? <a href={`mailto:${lead.email}`}>{lead.email}</a> : "—"}</dd>
            <dt>Phone</dt><dd>{lead.phone ? <a href={`tel:${lead.phone}`}>{lead.phone}</a> : "—"}</dd>
            <dt>Last touch</dt><dd>{fmtWhen(lead.lastTouch)}</dd>
          </dl>
          {lead.notes && <p className="notes">{lead.notes}</p>}
        </div>
        <div>
          <div className="panel">
            <h2>Log an activity</h2>
            <ActivityForm lead={lead} onSave={async (a) => { update(await API.logActivity(id, a)); setToast("Activity logged."); }} />
          </div>
          <div className="panel">
            <h2>Timeline <span className="count">{lead.activities.length}</span></h2>
            {lead.activities.length === 0 && <p className="muted">Nothing logged yet.</p>}
            <ol className="timeline">
              {lead.activities.map((a) => (
                <li key={a.id}>
                  <span className={`tl-type tl-${a.type.toLowerCase()}`}>{a.type}</span>
                  <div>
                    <p><b>{a.summary}</b></p>
                    {a.outcome && <p className="muted">→ {a.outcome}</p>}
                    <small className="muted">{fmtWhen(a.at)}</small>
                  </div>
                  <button className="icon" aria-label={`Delete activity: ${a.summary}`} onClick={async () => { if (confirm("Delete this activity?")) update(await API.deleteActivity(id, a.id)); }}>✕</button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
      {editing && (
        <Modal title={`Edit ${lead.company}`} onClose={() => setEditing(false)}>
          <LeadForm initial={lead} owners={owners} onCancel={() => setEditing(false)} onSave={async (f) => { const { id: _i, activities: _a, createdAt: _c, updatedAt: _u, lastTouch: _l, activityCount: _n, ...patch } = f; update(await API.updateLead(id, patch)); setEditing(false); setToast("Saved."); }} />
        </Modal>
      )}
    </section>
  );
}

function ResourcesView() {
  const links = [
    ["This project", [["Source code on GitHub", "https://github.com/Darren-Gray-2001/Agentrail-CRM"], ["Requirements, design and QA docs", "https://github.com/Darren-Gray-2001/Agentrail-CRM/tree/main/docs"], ["Software agent team (.claude/agents)", "https://github.com/Darren-Gray-2001/Agentrail-CRM/tree/main/.claude/agents"], ["Step-by-step guide (class example)", "https://experts21.netlify.app/guide/"], ["Agentrail expert team (part 1)", "https://agent-trail-experts.netlify.app"], ["Expert team source", "https://github.com/Darren-Gray-2001/Agent-Trail-Experts"]]],
    ["Libraries and platform", [["React", "https://react.dev/"], ["Vite", "https://vite.dev/"], ["Zod (validation)", "https://zod.dev/"], ["Netlify Functions", "https://docs.netlify.com/build/functions/overview/"], ["Netlify Blobs (storage)", "https://docs.netlify.com/build/data-and-storage/netlify-blobs/"], ["netlify.toml file-based configuration", "https://docs.netlify.com/build/configure-builds/file-based-configuration/"], ["Netlify environment variables", "https://docs.netlify.com/build/environment-variables/overview/"], ["Node.js test runner", "https://nodejs.org/api/test.html"], ["Playwright", "https://playwright.dev/"]]],
    ["Claude Code", [["Subagents", "https://code.claude.com/docs/en/sub-agents"], ["Skills", "https://code.claude.com/docs/en/skills"], ["Claude Code on the web", "https://code.claude.com/docs/en/claude-code-on-the-web"]]],
  ];
  return (
    <section className="resources">
      <h1>Resources</h1>
      <p className="muted">Every link this project relies on.</p>
      {links.map(([h, list]) => (
        <div key={h} className="panel">
          <h2>{h}</h2>
          <ul>{list.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noopener noreferrer">{t}</a></li>)}</ul>
        </div>
      ))}
      <p className="muted small">Agentrail and every lead in the demo data are fictional, for a class project.</p>
    </section>
  );
}

function PasswordGate({ onUnlock }) {
  const [v, setV] = useState("");
  return (
    <div className="overlay">
      <form className="modal narrow" onSubmit={(e) => { e.preventDefault(); API.setPassword(v); onUnlock(); }}>
        <h2>Password required</h2>
        <p className="muted">This CRM is private. Enter the team password.</p>
        <input type="password" autoFocus value={v} onChange={(e) => setV(e.target.value)} aria-label="Password" />
        <button className="btn primary">Unlock</button>
      </form>
    </div>
  );
}

// ---------- app shell ----------
export default function App() {
  const [view, param] = useRoute();
  const [leads, setLeads] = useState(null);
  const [error, setError] = useState(null);
  const [locked, setLocked] = useState(false);
  const [creating, setCreating] = useState(false);
  const [logging, setLogging] = useState(null);
  const [toast, setToastText] = useState("");
  const setToast = useCallback((t) => {
    setToastText(t);
    clearTimeout(setToast.t);
    setToast.t = setTimeout(() => setToastText(""), 3000);
  }, []);

  const load = useCallback(() => {
    setError(null);
    API.listLeads().then(setLeads, (x) => (x.code === "password_required" ? setLocked(true) : setError(x.message)));
  }, []);
  useEffect(load, [load]);

  const upsert = (lead) => {
    const { activities = [], ...rest } = lead;
    const summary = { ...rest, activityCount: activities.length };
    setLeads((ls) => (ls.some((l) => l.id === lead.id) ? ls.map((l) => (l.id === lead.id ? summary : l)) : [...ls, summary]));
  };
  const owners = useMemo(() => [...new Set((leads || []).map((l) => l.owner).filter(Boolean))].sort(), [leads]);
  const counts = useMemo(() => {
    const t = today();
    return (leads || []).filter((l) => isOpen(l) && l.nextFollowUp && l.nextFollowUp <= t).length;
  }, [leads]);

  async function move(lead, stage) {
    try {
      const patch = { stage };
      if (OPEN_STAGES.includes(stage) && !lead.nextFollowUp) patch.nextFollowUp = addDays(DEFAULT_FOLLOW_UP_DAYS[stage]);
      upsert(await API.updateLead(lead.id, patch));
      setToast(`${lead.company} → ${stage}`);
    } catch (x) {
      setToast(x.message);
    }
  }

  let body;
  if (error) body = <div className="panel"><p className="error">{error}</p><button className="btn" onClick={load}>Try again</button></div>;
  else if (!leads) body = <p className="muted">Loading your pipeline…</p>;
  else if (view === "resources") body = <ResourcesView />;
  else if (!leads.length && view !== "lead" && view !== "leads")
    body = (
      <div className="welcome panel">
        <h1>Welcome to the Agentrail Follow-Up CRM</h1>
        <p>No leads yet. Add your first lead, import your spreadsheet, or load the fictional demo pipeline to explore.</p>
        <div className="actions">
          <button className="btn primary" onClick={() => setCreating(true)}>+ New lead</button>
          <button className="btn" onClick={() => go("leads")}>Import a spreadsheet</button>
          <button className="btn" onClick={async () => { try { await API.loadDemo(); load(); setToast("Demo data loaded."); } catch (x) { setToast(x.message); } }}>Load demo data</button>
        </div>
      </div>
    );
  else if (view === "leads") body = <LeadsView leads={leads} onNew={() => setCreating(true)} onImported={(r) => { load(); setToast(`Imported ${r.created} leads${r.skipped.length ? `, skipped ${r.skipped.length} (row ${r.skipped.map((s) => s.row).join(", ")})` : ""}.`); }} setToast={setToast} />;
  else if (view === "pipeline") body = <PipelineView leads={leads} onMove={move} />;
  else if (view === "lead" && param) body = <LeadView id={param} owners={owners} onChanged={upsert} onDeleted={(id) => setLeads((ls) => ls.filter((l) => l.id !== id))} setToast={setToast} />;
  else body = <TodayView leads={leads} onLog={setLogging} />;

  const nav = [["today", "Today", counts], ["leads", "Leads"], ["pipeline", "Pipeline"], ["resources", "Resources"]];
  return (
    <div className="app">
      <header className="top">
        <a className="brand" href="#/today"><span className="logo" aria-hidden="true">✓</span> Agentrail <em>Follow-Up</em></a>
        <nav aria-label="Main">
          {nav.map(([id, label, n]) => (
            <a key={id} href={`#/${id}`} className={view === id || (id === "today" && !["leads", "pipeline", "resources", "lead"].includes(view)) ? "on" : ""} aria-current={view === id ? "page" : undefined}>
              {label}{n ? <span className="pill">{n}</span> : null}
            </a>
          ))}
        </nav>
        <button className="btn primary small" onClick={() => setCreating(true)}>+ New lead</button>
      </header>
      <main className="main">{body}</main>
      <footer className="foot">
        Agentrail Follow-Up CRM · v1 built by an AI software team with Claude Code · fictional demo data · <a href="#/resources">Resources</a>
      </footer>
      {creating && (
        <Modal title="New lead" onClose={() => setCreating(false)}>
          <LeadForm owners={owners} onCancel={() => setCreating(false)} onSave={async (f) => { const l = await API.createLead(f); upsert(l); setCreating(false); setToast(`Added ${l.company}.`); }} />
        </Modal>
      )}
      {logging && (
        <Modal title={`Log & reschedule: ${logging.company}`} onClose={() => setLogging(null)}>
          <p className="muted">{logging.contactName} · {logging.stage} · next follow-up {relDay(logging.nextFollowUp).toLowerCase()}</p>
          <ActivityForm lead={logging} compact onSave={async (a) => { upsert(await API.logActivity(logging.id, a)); setLogging(null); setToast("Logged and rescheduled."); }} />
        </Modal>
      )}
      {locked && <PasswordGate onUnlock={() => { setLocked(false); load(); }} />}
      <div className="toast" role="status" aria-live="polite">{toast}</div>
    </div>
  );
}
