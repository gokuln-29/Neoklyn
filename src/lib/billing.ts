import { Prisma, type BillingCustomer, type BillingEntry } from "@prisma/client";
import { z } from "zod";
import { db } from "@/lib/db";
import { indiaDay } from "@/lib/pipeline";

/** A rule of the money book was broken; the message is shown to the owner. */
export class BillingError extends Error {}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const day = z.string().regex(DAY, "Choose a date").refine((s) => {
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}, "That date doesn't exist");
const optionalText = (max: number) => z.string().trim().max(max, `Use at most ${max} characters`).nullish().transform((v) => v || null);

/** "1,499.50" → 149950. Rupees are typed by hand, so odd input is refused, never rounded. */
export function toPaise(input: string): number | null {
  const s = input.replace(/[₹,\s]/g, "");
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(s)) return null;
  const [r, p = ""] = s.split(".");
  return Number(r) * 100 + Number(p.padEnd(2, "0"));
}
const rupees = z.string().transform((v, ctx) => {
  const p = toPaise(v);
  if (p === null) {
    ctx.addIssue({ code: "custom", message: "Enter an amount in rupees, like 999 or 999.50" });
    return z.NEVER;
  }
  return p;
});
const amount = rupees.refine((p) => p > 0, "The amount must be more than zero");

const customerFields = {
  businessName: z.string().trim().min(1, "Enter the business name").max(120),
  contactName: optionalText(120),
  phone: optionalText(40),
  email: z.union([z.literal(""), z.null(), z.email("That email address doesn't look right").max(254)]).optional().transform((v) => v || null),
  gstin: optionalText(15).refine((v) => !v || /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(v), "That GST number doesn't look right"),
  product: z.enum(["WHATSAPP_CRM", "SHOP_CRM", "OTHER"]),
  plan: z.string().trim().min(1, "Enter the plan name").max(60),
  fee: rupees,
  gstPercent: z.coerce.number().int().min(0).max(28, "GST can be 0 to 28 percent"),
  status: z.enum(["TRIAL", "ACTIVE", "PAUSED", "CLOSED"]),
  trialEndsOn: day.nullish(),
  nextChargeOn: day.nullish(),
  notes: optionalText(2000),
};
export const customerSchema = z.object(customerFields).superRefine((c, ctx) => {
  if (c.status === "TRIAL" && !c.trialEndsOn) ctx.addIssue({ code: "custom", message: "Enter the day the trial ends", path: ["trialEndsOn"] });
  if (c.status === "ACTIVE" && !c.nextChargeOn) ctx.addIssue({ code: "custom", message: "Enter the day of the next charge", path: ["nextChargeOn"] });
});

const common = { requestId: z.uuid(), note: optionalText(300) };
export const entrySchema = z.discriminatedUnion("kind", [
  /** The month that is due now: amount and date come from the customer's plan. */
  z.object({ kind: z.literal("MONTH"), requestId: z.uuid(), periodStart: day }),
  z.object({ kind: z.literal("CHARGE"), ...common, amount, date: day }),
  z.object({ kind: z.literal("PAYMENT"), ...common, amount, date: day, method: z.enum(["UPI", "BANK", "CASH", "RAZORPAY", "OTHER"]), reference: optionalText(80) }),
  z.object({ kind: z.literal("REFUND"), ...common, amount, date: day, method: z.enum(["UPI", "BANK", "CASH", "RAZORPAY", "OTHER"]), reference: optionalText(80) }),
]);
export const voidSchema = z.object({ reason: z.string().trim().min(3, "Say why, in a few words").max(200) });

export const isoDay = (d: Date) => d.toISOString().slice(0, 10);
const fromDay = (s: string) => new Date(`${s}T00:00:00Z`);

/** The same day next month; the 31st becomes the 30th or 28th, then goes back to the 31st. */
export function nextMonth(from: string, billingDay: number): string {
  const [y, m] = from.split("-").map(Number);
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return isoDay(new Date(Date.UTC(y, m, Math.min(billingDay, last))));
}

export const gstOn = (paise: number, percent: number) => Math.round((paise * percent) / 100);

/** What is in the wallet. Below zero: the customer owes that much. */
export function balanceOf(entries: Pick<BillingEntry, "kind" | "amountPaise" | "voidedAt">[]): number {
  return entries.reduce((sum, e) => (e.voidedAt ? sum : e.kind === "PAYMENT" ? sum + e.amountPaise : sum - e.amountPaise), 0);
}

export function presentCustomer(c: BillingCustomer, balancePaise: number) {
  const today = indiaDay();
  const next = c.nextChargeOn && isoDay(c.nextChargeOn);
  return {
    ...c,
    trialEndsOn: c.trialEndsOn && isoDay(c.trialEndsOn),
    nextChargeOn: next,
    monthPaise: c.feePaise + gstOn(c.feePaise, c.gstPercent),
    balancePaise,
    chargeDue: c.status === "ACTIVE" && !!next && next <= today,
  };
}
export const presentEntry = (e: BillingEntry) => ({ ...e, entryDate: isoDay(e.entryDate), periodStart: e.periodStart && isoDay(e.periodStart) });

export async function overview() {
  const [customers, sums] = await Promise.all([
    db.billingCustomer.findMany({ orderBy: { businessName: "asc" } }),
    db.billingEntry.groupBy({ by: ["customerId", "kind"], where: { voidedAt: null }, _sum: { amountPaise: true } }),
  ]);
  const month = `${indiaDay().slice(0, 7)}-01`;
  const received = await db.billingEntry.groupBy({
    by: ["kind"],
    where: { voidedAt: null, kind: { in: ["PAYMENT", "REFUND"] }, entryDate: { gte: fromDay(month), lt: fromDay(nextMonth(month, 1)) } },
    _sum: { amountPaise: true },
  });
  const balances = new Map<string, number>();
  for (const s of sums) balances.set(s.customerId, (balances.get(s.customerId) ?? 0) + (s.kind === "PAYMENT" ? 1 : -1) * (s._sum.amountPaise ?? 0));
  const list = customers.map((c) => presentCustomer(c, balances.get(c.id) ?? 0));
  const add = (f: (c: (typeof list)[number]) => number) => list.reduce((n, c) => n + f(c), 0);
  return {
    customers: list,
    today: indiaDay(),
    totals: {
      receivedPaise: received.reduce((n, r) => n + (r.kind === "PAYMENT" ? 1 : -1) * (r._sum.amountPaise ?? 0), 0),
      owedPaise: add((c) => Math.max(0, -c.balancePaise)),
      advancePaise: add((c) => Math.max(0, c.balancePaise)),
      monthlyPaise: add((c) => (c.status === "ACTIVE" ? c.feePaise : 0)),
    },
  };
}

export async function customerWithEntries(id: string) {
  const c = await db.billingCustomer.findUnique({ where: { id }, include: { entries: { orderBy: [{ entryDate: "desc" }, { createdAt: "desc" }] } } });
  if (!c) return null;
  const { entries, ...customer } = c;
  return { customer: presentCustomer(customer, balanceOf(entries)), entries: entries.map(presentEntry) };
}

export function customerData(c: z.output<typeof customerSchema>, before?: BillingCustomer) {
  const { fee, trialEndsOn, nextChargeOn, ...rest } = c;
  const next = c.status === "TRIAL" ? null : nextChargeOn ?? null;
  // The day of the month only changes when the owner moves the next charge.
  const moved = next && next !== (before?.nextChargeOn && isoDay(before.nextChargeOn));
  return {
    ...rest,
    feePaise: fee,
    trialEndsOn: trialEndsOn ? fromDay(trialEndsOn) : null,
    nextChargeOn: next ? fromDay(next) : null,
    ...(moved ? { billingDay: Number(next.slice(8)) } : {}),
  };
}

/** Runs `fn` while nobody else can change this customer's money. */
function locked<T>(id: string, fn: (tx: Prisma.TransactionClient, c: BillingCustomer) => Promise<T>): Promise<T> {
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM billing_customers WHERE id = ${id} FOR UPDATE`;
    const c = await tx.billingCustomer.findUnique({ where: { id } });
    if (!c) throw new BillingError("Customer not found");
    return fn(tx, c);
  });
}

export async function updateCustomer(id: string, input: z.output<typeof customerSchema>) {
  return locked(id, (tx, c) => tx.billingCustomer.update({ where: { id }, data: customerData(input, c) }));
}

export async function deleteCustomer(id: string) {
  return locked(id, async (tx) => {
    if (await tx.billingEntry.count({ where: { customerId: id } }))
      throw new BillingError("This customer has money records, so it can't be deleted. Set it to Closed instead.");
    await tx.billingCustomer.delete({ where: { id } });
  });
}

export async function addEntry(id: string, input: z.output<typeof entrySchema>, userId: string): Promise<BillingEntry> {
  return locked(id, async (tx, c) => {
    const again = await tx.billingEntry.findUnique({ where: { requestId: input.requestId } });
    if (again) {
      if (again.customerId !== id) throw new BillingError("Please open the form again");
      return again;
    }
    const base = { customerId: id, requestId: input.requestId, createdBy: userId };

    if (input.kind === "MONTH") {
      const due = c.nextChargeOn && isoDay(c.nextChargeOn);
      if (c.status !== "ACTIVE" || !due) throw new BillingError("Set the customer to Active with a next charge date first");
      if (due !== input.periodStart) throw new BillingError("This month was already charged. Open the customer again.");
      if (!c.feePaise) throw new BillingError("This customer's monthly price is zero, so there is nothing to charge");
      const gst = gstOn(c.feePaise, c.gstPercent);
      const entry = await tx.billingEntry.create({
        data: { ...base, kind: "CHARGE", amountPaise: c.feePaise + gst, gstPaise: gst, entryDate: fromDay(due), periodStart: fromDay(due), note: c.plan },
      });
      await tx.billingCustomer.update({ where: { id }, data: { nextChargeOn: fromDay(nextMonth(due, c.billingDay)) } });
      return entry;
    }

    if (input.date > indiaDay()) throw new BillingError("The date can't be in the future");
    if (input.kind === "REFUND") {
      const all = await tx.billingEntry.findMany({ where: { customerId: id, voidedAt: null } });
      if (input.amount > balanceOf(all)) throw new BillingError("You can only give back what is in the wallet. To return a paid month, void its charge first.");
    }
    if (input.kind === "PAYMENT" && input.reference) {
      const same = await tx.billingEntry.findFirst({ where: { kind: "PAYMENT", voidedAt: null, method: input.method, reference: { equals: input.reference, mode: "insensitive" } } });
      if (same) throw new BillingError("A payment with this reference is already saved");
    }
    return tx.billingEntry.create({
      data: {
        ...base,
        kind: input.kind,
        amountPaise: input.amount,
        entryDate: fromDay(input.date),
        note: input.note,
        ...(input.kind === "CHARGE" ? {} : { method: input.method, reference: input.reference }),
      },
    });
  });
}

export async function voidEntry(id: string, entryId: string, reason: string): Promise<BillingEntry> {
  return locked(id, async (tx, c) => {
    const e = await tx.billingEntry.findFirst({ where: { id: entryId, customerId: id } });
    if (!e) throw new BillingError("Entry not found");
    if (e.voidedAt) throw new BillingError("This entry is already voided");
    // The newest month can be charged again; an older gap is left for the owner to decide.
    if (e.periodStart && c.nextChargeOn && isoDay(c.nextChargeOn) === nextMonth(isoDay(e.periodStart), c.billingDay))
      await tx.billingCustomer.update({ where: { id }, data: { nextChargeOn: e.periodStart } });
    return tx.billingEntry.update({ where: { id: entryId }, data: { voidedAt: new Date(), voidReason: reason } });
  });
}
