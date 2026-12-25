import { GA_ID } from "./analyticsId";
import type { Stage } from "./pipeline";

// Only fixed labels matching the site's generate_lead events can leave the CRM.
const sources = new Map([
  ["contact_enterprise_form", "contact_form_submit"],
  ["cta_email_capture", "cta_email_capture"],
  ["estimate_wizard", "estimate_complete"],
  ["website_audit", "website_audit_complete"],
  ["audit_landing_page", "audit_quiz_complete"],
  ["chatbot", "chat_lead_captured"],
]);

export function salesEvent(
  previous: { status: Stage; metadata: unknown; source: string | null },
  deal: { status: Stage; dealValue: string | null; currency: string | null },
) {
  if (!process.env.GA4_API_SECRET || previous.status === deal.status) return;
  if (deal.status !== "QUALIFIED" && deal.status !== "WON") return;
  const source = sources.get(previous.source ?? "");
  const meta = previous.metadata as { attribution?: Record<string, unknown> } | null;
  const attribution = meta?.attribution;
  const id = attribution?.ga_client_id;
  if (!source || typeof id !== "string" || !/^\d{1,12}\.\d{10}$/.test(id)) return;
  if (attribution?.utm_source === "neoklyn_qa") return;
  const won = deal.status === "WON";
  return {
    client_id: id,
    events: [{
      name: won ? "close_convert_lead" : "qualify_lead",
      params: {
        lead_source: source,
        ...(won ? { value: Number(deal.dealValue), currency: deal.currency } : {}),
      },
    }],
  };
}

// At most one attempt per milestone. A timeout may mean GA already received it.
export async function sendSalesEvent(body: NonNullable<ReturnType<typeof salesEvent>>) {
  try {
    const url = new URL("https://www.google-analytics.com/mp/collect");
    url.searchParams.set("measurement_id", GA_ID);
    url.searchParams.set("api_secret", process.env.GA4_API_SECRET!);
    const result = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(2500),
      redirect: "error",
      cache: "no-store",
    });
    if (result.ok) return true;
  } catch {
    // Never log the URL, client identifier or request/error contents.
  }
  console.warn("GA4 sales event delivery unconfirmed", body.events[0].name);
  return false;
}
