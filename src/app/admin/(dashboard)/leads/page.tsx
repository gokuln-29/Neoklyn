"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import Modal, { ConfirmModal } from "@/components/admin/Modal";
import { useToast } from "@/components/admin/Toast";
import {
  currencies,
  isClosed,
  stages,
  stageKeys,
  type Stage,
  type Summary,
} from "@/lib/pipeline";
import "./pipeline.css";

type Lead = {
  id: string;
  type: string;
  name: string | null;
  email: string;
  phone: string | null;
  company: string | null;
  message: string | null;
  source: string | null;
  status: Stage;
  segment: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
  dealValue: string | null;
  currency: string | null;
  salesOwner: string | null;
  salesNotes: string | null;
  nextFollowUp: string | null;
  expectedClose: string | null;
  proposalSentAt: string | null;
  closedAt: string | null;
  lostReason: string | null;
};
type List = {
  leads: Lead[];
  summary: Summary;
  pagination: { total: number; totalPages: number };
};
const types: Record<string, string> = {
  CONTACT: "Contact",
  CONSULTATION: "Estimate",
  NEWSLETTER: "Newsletter",
  AI_DEMO: "AI chat",
  PDF_DOWNLOAD: "PDF download",
  AUDIT_QUIZ: "Audit",
};
function money(value: string, code: string) {
  const [whole, part] = value.split(".");
  return (
    code +
    " " +
    BigInt(whole).toLocaleString(code === "INR" ? "en-IN" : "en-US") +
    (part && part !== "00" ? "." + part : "")
  );
}
const dateLabel = (v: string) =>
  new Date(v).toLocaleDateString("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
function DealEditor({
  lead,
  close,
  refresh,
}: {
  lead: Lead;
  close: () => void;
  refresh: () => void;
}) {
  const { addToast } = useToast();
  const [stage, setStage] = useState(lead.status);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const initialCode = lead.currency || lead.metadata?.currency;
  const code = currencies.find((x) => x === initialCode) || "INR";
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true);
    setError("");
    try {
      const response = await fetch(
        "/api/admin/leads/" + encodeURIComponent(lead.id),
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nextFollowUp: "",
            expectedClose: "",
            lostReason: "",
            ...data,
            updatedAt: lead.updatedAt,
          }),
        },
      );
      if (response.status === 409) refresh();
      if (!response.ok)
        throw new Error(
          (await response.json()).error || "Could not save this deal.",
        );
      if ((await response.json()).ga4Received === false)
        addToast("Deal saved. GA4 delivery could not be confirmed.", "warning");
      else addToast("Deal saved", "success");
      close();
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed. Try again.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <Modal
      open
      onClose={() => {
        if (!saving) close();
      }}
      title={lead.name || lead.email}
      size="lg"
    >
      <form onSubmit={submit} className="deal-form">
        <div className="deal-contact">
          <span>
            {lead.company || types[lead.type]} · Received{" "}
            {dateLabel(lead.createdAt)}
          </span>
          <a href={"mailto:" + lead.email}>{lead.email}</a>
          {lead.phone && (
            <a href={"tel:" + lead.phone.replace(/[^0-9+]/g, "")}>
              {lead.phone}
            </a>
          )}
        </div>
        {lead.message && <p className="deal-message">{lead.message}</p>}
        <div className="deal-fields">
          <label>
            Stage
            <select
              name="status"
              className="form-select"
              value={stage}
              onChange={(e) => setStage(e.target.value as Stage)}
            >
              {stageKeys
                .filter((s) => s !== "CLOSED" || lead.status === "CLOSED")
                .map((s) => (
                  <option key={s} value={s}>
                    {stages[s]}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Sales owner
            <input
              className="form-input"
              name="salesOwner"
              maxLength={100}
              defaultValue={lead.salesOwner || ""}
              placeholder="Unassigned"
            />
          </label>
          <label>
            {stage === "WON" ? "Agreed value *" : "Deal value"}
            <input
              name="dealValue"
              className="form-input"
              type="number"
              min="0.01"
              max="999999999999.99"
              step="0.01"
              required={stage === "WON"}
              defaultValue={lead.dealValue || ""}
              placeholder="Amount"
            />
          </label>
          <label>
            Currency
            <select name="currency" className="form-select" defaultValue={code}>
              {currencies.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label hidden={isClosed(stage)}>
            Next follow-up
            <input
              type="date"
              name="nextFollowUp"
              className="form-input"
              defaultValue={lead.nextFollowUp?.slice(0, 10) || ""}
            />
          </label>
          <label hidden={isClosed(stage)}>
            Expected close
            <input
              type="date"
              name="expectedClose"
              className="form-input"
              defaultValue={lead.expectedClose?.slice(0, 10) || ""}
            />
          </label>
        </div>
        {stage === "LOST" && (
          <label>
            Reason lost *
            <input
              name="lostReason"
              required
              className="form-input"
              maxLength={500}
              defaultValue={lead.lostReason || ""}
              placeholder="What stopped the sale?"
            />
          </label>
        )}
        <label>
          Internal notes
          <textarea
            className="form-textarea"
            name="salesNotes"
            maxLength={4000}
            defaultValue={lead.salesNotes || ""}
            placeholder="Requirements, conversations and next steps"
          />
        </label>
        {isClosed(stage) && !isClosed(lead.status) && (
          <small>Closing clears the follow-up and expected close dates.</small>
        )}
        {isClosed(lead.status) && stage !== lead.status && (
          <small>
            Changing the outcome will recalculate totals and clear the previous
            close date and loss reason.
          </small>
        )}
        <div className="deal-contact">
          {lead.proposalSentAt && (
            <span>Last proposal sent {dateLabel(lead.proposalSentAt)}</span>
          )}
          {lead.closedAt && <span>Closed {dateLabel(lead.closedAt)}</span>}
        </div>
        {lead.metadata && (
          <details>
            <summary>Source and enquiry details</summary>
            <pre>{JSON.stringify(lead.metadata, null, 2)}</pre>
          </details>
        )}
        {error && <p role="alert">{error}</p>}
        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-ghost"
            disabled={saving}
            onClick={close}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving…" : "Save deal"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function Pipeline() {
  const query = useSearchParams();
  const { addToast } = useToast();
  const [stage, setStage] = useState(query.get("status") || "");
  const [filters, setFilters] = useState({
    search: "",
    type: "",
    from: "",
    to: "",
  });
  const [page, setPage] = useState(1);
  const [selected, select] = useState<Lead | null>(null);
  const [target, remove] = useState<Lead | null>(null);
  const [busy, setBusy] = useState(false);
  const [revision, bump] = useState(0);
  const refresh = () => {
    bump((n) => n + 1);
    window.dispatchEvent(new Event("neoklyn:refresh-sales"));
  };
  const [result, setResult] = useState<{
    key: string;
    data?: List;
    error?: string;
  } | null>(null);
  const qs = new URLSearchParams({
    ...filters,
    page: String(page),
    status: stage,
  }).toString();
  const key = qs + "#" + revision;
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/admin/leads?" + qs, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!res.ok)
          throw new Error(
            res.status === 403
              ? "Sales access requires an administrator or editor."
              : res.status === 400
                ? "Check your filters and date range."
                : "Could not load leads.",
          );
        const data: List = await res.json();
        if (controller.signal.aborted) return;
        if (page > Math.max(1, data.pagination.totalPages))
          setPage(Math.max(1, data.pagination.totalPages));
        else setResult({ key, data });
      } catch (err) {
        if (!controller.signal.aborted)
          setResult({
            key,
            error: err instanceof Error ? err.message : "Could not load leads.",
          });
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [key, qs, page]);
  function filter(k: keyof typeof filters, v: string) {
    setPage(1);
    setFilters((f) => ({ ...f, [k]: v }));
  }
  function choose(s: string) {
    setStage(s);
    setPage(1);
  }
  function clear() {
    choose("");
    setFilters({ search: "", type: "", from: "", to: "" });
  }
  const current = result?.key === key ? result : undefined;
  const summary = result?.data?.summary;
  const data = current?.data;
  const counts = summary?.counts;
  const total = counts ? Object.values(counts).reduce((a, b) => a + b, 0) : 0;
  const decisions = (counts?.WON || 0) + (counts?.LOST || 0);
  const tabs = [
    ["", "All", total],
    ["OPEN", "Open", summary?.open],
    ["INBOX", "New enquiries", summary?.inbox],
    ["DUE", "Follow-ups due", summary?.due],
    ["TODAY", "Due today", summary ? summary.due - summary.overdue : undefined],
    ["OVERDUE", "Overdue", summary?.overdue],
    ...stageKeys.map((k) => [k, stages[k], counts?.[k]]),
  ] as const;
  async function confirmDelete() {
    if (!target || busy) return;
    setBusy(true);
    try {
      const res = await fetch(
        "/api/admin/leads/" + encodeURIComponent(target.id),
        { method: "DELETE" },
      );
      if (!res.ok) throw Error();
      remove(null);
      refresh();
      addToast("Lead deleted", "success");
    } catch {
      addToast("Could not delete lead", "error");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="sales">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Sales pipeline</h1>
          <p className="admin-page-subtitle">
            Website enquiries · Dates in India time
          </p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={refresh}>
          Refresh
        </button>
      </div>
      <div className="sales-filters">
        <input
          aria-label="Search leads"
          type="search"
          className="form-input"
          value={filters.search}
          placeholder="Name, company, email, phone or owner"
          onChange={(e) => filter("search", e.target.value)}
        />
        <select
          aria-label="Lead type"
          className="form-select"
          value={filters.type}
          onChange={(e) => filter("type", e.target.value)}
        >
          <option value="">All enquiry types</option>
          {Object.entries(types).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <label>
          Received from
          <input
            type="date"
            className="form-input"
            value={filters.from}
            onChange={(e) => filter("from", e.target.value)}
          />
        </label>
        <label>
          Through
          <input
            type="date"
            className="form-input"
            value={filters.to}
            onChange={(e) => filter("to", e.target.value)}
          />
        </label>
        <button className="btn btn-ghost btn-sm" onClick={clear}>
          Reset
        </button>
      </div>
      <section className="sales-stats" aria-label="Totals across all stages">
        {(["open", "won"] as const).map((k) => (
          <button key={k} onClick={() => choose(k.toUpperCase())}>
            <span>{k === "open" ? "Open pipeline" : "Won deal value"}</span>
            <b>
              {summary
                ? k === "open"
                  ? summary.open
                  : summary.counts.WON
                : "—"}
            </b>
            <small>
              {summary?.amounts
                .filter((a) => a[k] !== "0.00")
                .map((a) => (
                  <span key={a.code}>{money(a[k], a.code)}</span>
                ))}
              {!summary?.amounts.some((a) => a[k] !== "0.00") &&
                "No value recorded"}
            </small>
          </button>
        ))}
        <button onClick={() => choose("DUE")}>
          <span>Follow-ups due</span>
          <b>{summary?.due ?? "—"}</b>
          <small>{summary ? (summary.due - summary.overdue) + " today · " + summary.overdue + " overdue" : "Today and overdue"}</small>
        </button>
        <div>
          <span>Win rate</span>
          <b>
            {decisions
              ? Math.round((100 * (counts?.WON || 0)) / decisions) + "%"
              : "—"}
          </b>
          <small>
            {counts?.WON || 0} won · {counts?.LOST || 0} lost
          </small>
        </div>
      </section>
      <p className="sales-note">
        Totals use all stages for the selected enquiries. Won value tracks
        agreed prices. It excludes payment tracking.
      </p>
      <div className="sales-tabs" aria-label="Filter by stage">
        {tabs.map(([s, label, n]) => (
          <button
            key={String(s)}
            aria-pressed={stage === s}
            onClick={() => choose(String(s))}
          >
            {label} <span>{n ?? "–"}</span>
          </button>
        ))}
      </div>
      {stage === "INBOX" && (
        <p className="sales-note">New contact, estimate, chat and audit enquiries. Move a lead to Contacted after your first reply.</p>
      )}
      {!current ? (
        <p role="status">Loading leads…</p>
      ) : current.error ? (
        <p role="alert">{current.error}</p>
      ) : !data?.leads.length ? (
        <div className="empty-state">
          <h3>No leads in this view</h3>
          <button onClick={clear} className="btn btn-ghost">
            Show all leads
          </button>
        </div>
      ) : (
        <>
          <div className="sales-list">
            <div className="sales-row sales-head">
              <span>Lead / source</span>
              <span>Stage / owner</span>
              <span>Deal value</span>
              <span>Follow-up</span>
              <span>Actions</span>
            </div>
            {data.leads.map((l) => {
              const due = l.nextFollowUp?.slice(0, 10);
              return (
                <div key={l.id} className="sales-row">
                  <div>
                    <button className="sales-name" onClick={() => select(l)}>
                      {l.name || l.email}
                    </button>
                    <small>{l.company || l.email}</small>
                    <small>
                      {l.source || types[l.type]} · {dateLabel(l.createdAt)}{" "}
                      {l.segment === "hot" ? " · HOT" : ""}
                    </small>
                  </div>
                  <div>
                    <button
                      className="sales-stage"
                      data-stage={l.status}
                      onClick={() => select(l)}
                    >
                      {stages[l.status]}
                    </button>
                    <small>{l.salesOwner || "Unassigned"}</small>
                  </div>
                  <div>
                    {l.dealValue && l.currency
                      ? money(l.dealValue, l.currency)
                      : "—"}
                    {l.expectedClose && (
                      <small>Expected {dateLabel(l.expectedClose)}</small>
                    )}
                  </div>
                  <div>
                    {isClosed(l.status) ? (
                      <small>
                        {l.closedAt
                          ? "Closed " + dateLabel(l.closedAt)
                          : "Closed"}
                      </small>
                    ) : due ? (
                      <span data-due={due <= data.summary.today}>
                        {due < data.summary.today
                          ? "Overdue · "
                          : due === data.summary.today
                            ? "Today · "
                            : ""}
                        {dateLabel(due)}
                      </span>
                    ) : (
                      <small>No follow-up</small>
                    )}
                  </div>
                  <div className="sales-actions">
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => select(l)}
                    >
                      Edit
                    </button>
                    <a href={"mailto:" + l.email}>Email</a>
                    <button
                      aria-label={"Delete " + l.email}
                      className="btn btn-ghost btn-sm danger"
                      onClick={() => remove(l)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="sales-pages">
            <span>{data.pagination.total} leads</span>
            <button
              className="btn btn-ghost btn-sm"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </button>
            {page} / {data.pagination.totalPages}
            <button
              className="btn btn-ghost btn-sm"
              disabled={page >= data.pagination.totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
      {selected && (
        <DealEditor
          key={selected.id}
          lead={selected}
          close={() => select(null)}
          refresh={refresh}
        />
      )}
      <ConfirmModal
        open={!!target}
        onClose={() => remove(null)}
        onConfirm={confirmDelete}
        title="Delete lead"
        message={
          "Permanently delete " +
          target?.email +
          " and its sales history? This changes your pipeline totals."
        }
        confirmLabel="Delete"
        variant="danger"
        loading={busy}
      />
    </div>
  );
}
export default function LeadsPage() {
  return (
    <Suspense fallback={<p>Loading pipeline…</p>}>
      <Pipeline />
    </Suspense>
  );
}
