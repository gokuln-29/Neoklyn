export type Customer = {
  id: string; businessName: string; contactName: string | null; phone: string | null; email: string | null; gstin: string | null;
  product: keyof typeof PRODUCTS; plan: string; feePaise: number; gstPercent: number; monthPaise: number;
  status: keyof typeof STATUSES; trialEndsOn: string | null; nextChargeOn: string | null; notes: string | null;
  balancePaise: number; chargeDue: boolean;
};
export type Entry = {
  id: string; kind: "CHARGE" | "PAYMENT" | "REFUND"; amountPaise: number; gstPaise: number; entryDate: string; periodStart: string | null;
  method: string | null; reference: string | null; note: string | null; voidedAt: string | null; voidReason: string | null;
};
export type Overview = { customers: Customer[]; today: string; totals: { receivedPaise: number; owedPaise: number; advancePaise: number; monthlyPaise: number } };
export type Detail = { customer: Customer; entries: Entry[] };

export const PRODUCTS = { WHATSAPP_CRM: "WhatsApp CRM", SHOP_CRM: "Shop CRM", OTHER: "Custom work" };
export const STATUSES = {
  TRIAL: { label: "Trial", tone: "info" },
  ACTIVE: { label: "Active", tone: "success" },
  PAUSED: { label: "Paused", tone: "warning" },
  CLOSED: { label: "Closed", tone: "default" },
} as const;
/** The prices on neoklynlabs.io, in rupees a month before GST. */
export const PLANS: Record<keyof typeof PRODUCTS, Record<string, number>> = {
  WHATSAPP_CRM: { Starter: 999, Growth: 2499, Pro: 4999 },
  SHOP_CRM: { Starter: 499, Growth: 1499, "Wholesale Pro": 3499 },
  OTHER: {},
};
export const TRIAL_DAYS = 7;

export const rupees = (paise: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: paise % 100 ? 2 : 0 }).format(paise / 100);
export const dateText = (d: string | null) => (d ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(d)) : "not set");
export const addDays = (d: string, n: number) => new Date(Date.parse(d) + n * 86_400_000).toISOString().slice(0, 10);

export async function api<T = { id?: string }>(url: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(url, { method, cache: "no-store", ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(res.status === 403 ? "Only the owner's account can open Billing" : res.status === 401 ? "Please sign in again" : data.error || "That didn't work. Please try again.");
  return data as T;
}
