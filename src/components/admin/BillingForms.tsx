"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Modal from "@/components/admin/Modal";
import { PLANS, PRODUCTS, STATUSES, TRIAL_DAYS, addDays, dateText, rupees, type Customer, type Entry } from "./billingShared";

export type EntryKind = "PAYMENT" | "CHARGE" | "REFUND";
type FormProps = { title: string; label: string; busy: boolean; error: string; onClose: () => void; onSubmit: (f: Record<string, string>) => void; children: ReactNode };

function FormModal({ title, label, busy, error, onClose, onSubmit, children }: FormProps) {
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!busy) onSubmit(Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>);
  };
  return (
    <Modal open onClose={onClose} title={title}>
      <form onSubmit={submit} className="bl-form">
        {children}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : label}</button>
        </div>
      </form>
    </Modal>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="form-group">
      <span className="form-label">{label}</span>
      {children}
      {hint && <span className="form-hint">{hint}</span>}
    </label>
  );
}

export function CustomerForm({ customer: c, today, busy, error, onClose, onSave }: { customer?: Customer; today: string; busy: boolean; error: string; onClose: () => void; onSave: (body: unknown) => void }) {
  const [product, setProduct] = useState<Customer["product"]>(c?.product ?? "WHATSAPP_CRM");
  const [status, setStatus] = useState<Customer["status"]>(c?.status ?? "TRIAL");
  const [plan, setPlan] = useState(c?.plan ?? "Starter");
  const [fee, setFee] = useState(c ? String(c.feePaise / 100) : "999");

  const choose = (p: Customer["product"], name: string) => {
    setProduct(p);
    setPlan(name);
    const price = PLANS[p][name];
    if (price) setFee(String(price));
  };

  return (
    <FormModal title={c ? "Edit customer" : "Add customer"} label="Save" busy={busy} error={error} onClose={onClose} onSubmit={(f) => onSave({ ...f, product, status, plan, fee, trialEndsOn: f.trialEndsOn || null, nextChargeOn: f.nextChargeOn || null })}>
      <Field label="Business name"><input className="form-input" name="businessName" required maxLength={120} defaultValue={c?.businessName} /></Field>
      <div className="bl-two">
        <Field label="Contact person"><input className="form-input" name="contactName" maxLength={120} defaultValue={c?.contactName ?? ""} /></Field>
        <Field label="Phone"><input className="form-input" name="phone" inputMode="tel" maxLength={40} defaultValue={c?.phone ?? ""} /></Field>
        <Field label="Email"><input className="form-input" name="email" type="email" defaultValue={c?.email ?? ""} /></Field>
        <Field label="Their GST number"><input className="form-input" name="gstin" maxLength={15} defaultValue={c?.gstin ?? ""} onChange={(e) => { e.target.value = e.target.value.toUpperCase(); }} /></Field>
        <Field label="Product">
          <select className="form-select" value={product} onChange={(e) => { const p = e.target.value as Customer["product"]; choose(p, Object.keys(PLANS[p])[0] ?? ""); }}>
            {Object.entries(PRODUCTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        <Field label="Plan">
          <input className="form-input" value={plan} required maxLength={60} list="bl-plans" onChange={(e) => choose(product, e.target.value)} />
          <datalist id="bl-plans">{Object.keys(PLANS[product]).map((p) => <option key={p} value={p} />)}</datalist>
        </Field>
        <Field label="Price a month, before GST (₹)"><input className="form-input" inputMode="decimal" value={fee} required onChange={(e) => setFee(e.target.value)} /></Field>
        <Field label="GST %" hint="Keep 0 until NeoKlyn has a GST number."><input className="form-input" name="gstPercent" inputMode="numeric" required defaultValue={c?.gstPercent ?? 0} /></Field>
        <Field label="Status">
          <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value as Customer["status"])}>
            {Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </Field>
        {status === "TRIAL" && <Field label="Trial ends on"><input className="form-input" type="date" name="trialEndsOn" required defaultValue={c?.trialEndsOn ?? addDays(today, TRIAL_DAYS)} /></Field>}
        {status === "ACTIVE" && <Field label="Next charge on" hint="Then every month on this day."><input className="form-input" type="date" name="nextChargeOn" required defaultValue={c?.nextChargeOn ?? today} /></Field>}
      </div>
      <Field label="Notes"><textarea className="form-textarea" name="notes" rows={2} maxLength={2000} defaultValue={c?.notes ?? ""} /></Field>
      <p className="form-hint">This is your own record. It doesn&apos;t switch anything on or off in the CRM: set the plan there too.</p>
    </FormModal>
  );
}

const ENTRY = {
  PAYMENT: { title: "Record payment", hint: "Money you have already received." },
  CHARGE: { title: "Add other charge", hint: "For setup or custom work. Type the full amount to be paid. Monthly plans have their own button." },
  REFUND: { title: "Record refund", hint: "Money you have already sent back. This page doesn't send money." },
};

export function EntryForm({ kind, today, suggested, busy, error, onClose, onSave }: { kind: EntryKind; today: string; suggested: number; busy: boolean; error: string; onClose: () => void; onSave: (body: unknown) => void }) {
  const [requestId] = useState(() => crypto.randomUUID());
  return (
    <FormModal title={ENTRY[kind].title} label="Save" busy={busy} error={error} onClose={onClose} onSubmit={(f) => onSave({ ...f, kind, requestId })}>
      <p className="form-hint">{ENTRY[kind].hint}</p>
      <div className="bl-two">
        <Field label="Amount (₹)"><input className="form-input" name="amount" inputMode="decimal" required autoFocus defaultValue={suggested ? suggested / 100 : ""} /></Field>
        <Field label="Date"><input className="form-input" name="date" type="date" required max={today} defaultValue={today} /></Field>
        {kind !== "CHARGE" && (
          <>
            <Field label="How">
              <select className="form-select" name="method" defaultValue="UPI">
                <option value="UPI">UPI</option><option value="BANK">Bank transfer</option><option value="CASH">Cash</option><option value="RAZORPAY">Razorpay</option><option value="OTHER">Other</option>
              </select>
            </Field>
            <Field label="Reference" hint="The UPI or bank number, so nothing is saved twice."><input className="form-input" name="reference" maxLength={80} /></Field>
          </>
        )}
      </div>
      <Field label="Note"><input className="form-input" name="note" maxLength={300} /></Field>
    </FormModal>
  );
}

export function VoidForm({ entry, busy, error, onClose, onSave }: { entry: Entry; busy: boolean; error: string; onClose: () => void; onSave: (reason: string) => void }) {
  return (
    <FormModal title="Void this entry" label="Void entry" busy={busy} error={error} onClose={onClose} onSubmit={(f) => onSave(f.reason)}>
      <p className="modal-message">{rupees(entry.amountPaise)} on {dateText(entry.entryDate)} stops counting. It stays in the list with your reason.</p>
      <Field label="Why?"><input className="form-input" name="reason" required minLength={3} maxLength={200} autoFocus /></Field>
    </FormModal>
  );
}
