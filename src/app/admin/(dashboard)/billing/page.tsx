"use client";

import { useCallback, useEffect, useState } from "react";
import Badge from "@/components/admin/Badge";
import Modal from "@/components/admin/Modal";
import { useToast } from "@/components/admin/Toast";
import { CustomerForm, EntryForm, VoidForm, type EntryKind } from "@/components/admin/BillingForms";
import { PRODUCTS, STATUSES, api, dateText, rupees, type Customer, type Detail, type Entry, type Overview } from "@/components/admin/billingShared";

type Dialog = { kind: "add" } | { kind: "edit" } | { kind: "entry"; entry: EntryKind } | { kind: "void"; entry: Entry } | null;

function Balance({ paise }: { paise: number }) {
  if (paise === 0) return <span className="bl-muted">Settled</span>;
  return paise > 0 ? <span className="bl-good">{rupees(paise)} advance</span> : <span className="bl-bad">Owes {rupees(-paise)}</span>;
}

function When({ c }: { c: Customer }) {
  if (c.status === "TRIAL") return <>Trial ends {dateText(c.trialEndsOn)}</>;
  if (c.status === "ACTIVE") return c.chargeDue ? <strong className="bl-warn">Charge due {dateText(c.nextChargeOn)}</strong> : <>Next charge {dateText(c.nextChargeOn)}</>;
  return <span className="bl-muted">No charges</span>;
}

export default function BillingPage() {
  const { addToast } = useToast();
  const [data, setData] = useState<Overview | null>(null);
  const [failed, setFailed] = useState("");
  const [detail, setDetail] = useState<Detail | null>(null);
  const [dialog, showDialog] = useState<Dialog>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  // Shown inside the open window: a toast would be hidden behind it.
  const [problem, setProblem] = useState("");

  const setDialog = (d: Dialog) => {
    setProblem("");
    showDialog(d);
  };

  const load = useCallback(async () => {
    try {
      setData(await api<Overview>("/api/admin/billing"));
      setFailed("");
    } catch (e) {
      setFailed((e as Error).message);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const open = useCallback(
    async (id: string) => {
      try {
        setDetail(await api<Detail>(`/api/admin/billing/${id}`));
      } catch (e) {
        addToast((e as Error).message, "error");
      }
    },
    [addToast]
  );

  /** Saves, says so, and shows the fresh numbers. The form stays open when it fails. */
  async function save(run: () => Promise<{ id?: string }>, message: string, showId?: string) {
    setBusy(true);
    setProblem("");
    try {
      const saved = await run();
      addToast(message, "success");
      setDialog(null);
      const id = showId ?? saved.id;
      await Promise.all([load(), id ? open(id) : Promise.resolve()]);
    } catch (e) {
      setProblem((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const c = detail?.customer;

  async function chargeMonth() {
    if (!c?.nextChargeOn) return;
    const body = { kind: "MONTH", requestId: crypto.randomUUID(), periodStart: c.nextChargeOn };
    await save(() => api(`/api/admin/billing/${c.id}/entries`, "POST", body), "Month charged", c.id);
  }

  async function remove() {
    if (!c || !window.confirm(`Delete ${c.businessName}?`)) return;
    setBusy(true);
    setProblem("");
    try {
      await api(`/api/admin/billing/${c.id}`, "DELETE");
      addToast("Deleted", "success");
      setDetail(null);
      await load();
    } catch (e) {
      setProblem((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function copyReminder() {
    if (!c) return;
    const text = `Hi ${c.contactName ?? c.businessName}, a reminder from NeoKlyn: ${rupees(-c.balancePaise)} is pending for ${PRODUCTS[c.product]} (${c.plan}). Please pay when you can and send me the payment reference. Thank you.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 4000);
    } catch {
      setProblem("Couldn't copy the reminder");
    }
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Billing</h1>
          <p className="admin-page-subtitle">Your customers, what they paid and what they owe. Only you can see this.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setDialog({ kind: "add" })}>Add customer</button>
      </div>

      {failed && (
        <p className="form-error" role="alert">
          {failed} <button className="btn btn-ghost btn-sm" onClick={() => void load()}>Try again</button>
        </p>
      )}
      {!data && !failed && <p className="bl-muted">Loading…</p>}

      {data && (
        <>
          <div className="stat-cards-grid">
            {(
              [
                ["Received this month", data.totals.receivedPaise],
                ["Customers owe you", data.totals.owedPaise],
                ["Advance in wallets", data.totals.advancePaise],
                ["Monthly plans, before GST", data.totals.monthlyPaise],
              ] as const
            ).map(([label, paise]) => (
              <div className="stat-card" key={label}>
                <div className="stat-card-value">{rupees(paise)}</div>
                <div className="stat-card-label">{label}</div>
              </div>
            ))}
          </div>

          {data.customers.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-title">No customers yet</div>
              <div className="empty-state-text">Add a shop when it starts a trial or pays you for the first time.</div>
            </div>
          ) : (
            <div className="admin-table-wrap bl-scroll">
              <table className="admin-table">
                <thead>
                  <tr><th>Customer</th><th>Plan</th><th>Status</th><th>Next</th><th>Wallet</th></tr>
                </thead>
                <tbody>
                  {data.customers.map((row) => (
                    <tr key={row.id}>
                      <td><button className="bl-link" onClick={() => void open(row.id)}>{row.businessName}</button></td>
                      <td>{PRODUCTS[row.product]}<div className="table-meta">{row.plan}, {rupees(row.feePaise)} a month</div></td>
                      <td><Badge label={STATUSES[row.status].label} variant={STATUSES[row.status].tone} /></td>
                      <td><When c={row} /></td>
                      <td><Balance paise={row.balancePaise} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <Modal open={!!detail && !dialog} onClose={() => { if (!dialog) setDetail(null); }} title={c?.businessName ?? ""} size="lg">
        {c && detail && (
          <>
            <div className="bl-wallet">
              <div>
                <div className="stat-card-label">Wallet balance</div>
                <div className="bl-balance"><Balance paise={c.balancePaise} /></div>
              </div>
              <div className="bl-facts">
                {PRODUCTS[c.product]}, {c.plan}<br />
                {rupees(c.feePaise)} a month{c.gstPercent ? ` plus ${c.gstPercent}% GST = ${rupees(c.monthPaise)}` : ""}<br />
                <When c={c} />
              </div>
            </div>
            <div className="bl-actions">
              <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => setDialog({ kind: "entry", entry: "PAYMENT" })}>Record payment</button>
              {c.chargeDue && <button className="btn btn-primary btn-sm" disabled={busy} onClick={() => void chargeMonth()}>Charge {rupees(c.monthPaise)} for {dateText(c.nextChargeOn)}</button>}
              <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setDialog({ kind: "entry", entry: "CHARGE" })}>Add other charge</button>
              {c.balancePaise > 0 && <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setDialog({ kind: "entry", entry: "REFUND" })}>Record refund</button>}
              {c.balancePaise < 0 && <button className="btn btn-ghost btn-sm" onClick={() => void copyReminder()}>{copied ? "Copied. Paste it in WhatsApp" : "Copy reminder"}</button>}
              <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setDialog({ kind: "edit" })}>Edit</button>
              {detail.entries.length === 0 && <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => void remove()}>Delete</button>}
            </div>
            {problem && <p className="form-error" role="alert">{problem}</p>}
            {detail.entries.length === 0 ? (
              <p className="bl-muted">No charges or payments yet.</p>
            ) : (
              <ul className="bl-entries">
                {detail.entries.map((e) => (
                  <li key={e.id} className={e.voidedAt ? "is-void" : ""}>
                    <div>
                      <strong>{e.kind === "PAYMENT" ? "Payment" : e.kind === "REFUND" ? "Refund" : e.periodStart ? "Month" : "Charge"}</strong>{" "}
                      <span className="bl-muted">{dateText(e.entryDate)}</span>
                      <div className="table-meta">{[e.method, e.reference, e.note, e.gstPaise ? `includes ${rupees(e.gstPaise)} GST` : null].filter(Boolean).join(", ")}</div>
                      {e.voidedAt && <div className="table-meta bl-warn">Voided: {e.voidReason}</div>}
                    </div>
                    <span className="bl-amount">{e.kind === "PAYMENT" ? "+" : "−"}{rupees(e.amountPaise)}</span>
                    {!e.voidedAt && <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setDialog({ kind: "void", entry: e })} aria-label={`Void ${rupees(e.amountPaise)} of ${dateText(e.entryDate)}`}>Void</button>}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </Modal>

      {data && (dialog?.kind === "add" || (dialog?.kind === "edit" && c)) && (
        <CustomerForm
          customer={dialog.kind === "edit" ? c : undefined}
          today={data.today}
          busy={busy}
          error={problem}
          onClose={() => setDialog(null)}
          onSave={(body) => void save(() => (dialog.kind === "edit" ? api(`/api/admin/billing/${c!.id}`, "PUT", body) : api("/api/admin/billing", "POST", body)), "Saved")}
        />
      )}
      {data && c && dialog?.kind === "entry" && (
        <EntryForm kind={dialog.entry} today={data.today} suggested={dialog.entry === "PAYMENT" ? Math.max(0, -c.balancePaise) : 0} busy={busy} error={problem} onClose={() => setDialog(null)} onSave={(body) => void save(() => api(`/api/admin/billing/${c.id}/entries`, "POST", body), "Saved", c.id)} />
      )}
      {c && dialog?.kind === "void" && (
        <VoidForm entry={dialog.entry} busy={busy} error={problem} onClose={() => setDialog(null)} onSave={(reason) => void save(() => api(`/api/admin/billing/${c.id}/entries/${dialog.entry.id}`, "PATCH", { reason }), "Voided", c.id)} />
      )}
    </div>
  );
}
