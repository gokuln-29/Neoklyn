import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { keepEnquiry } from "@/lib/outbox";
import { rateLimit } from "@/lib/rateLimit";

const MAX_BODY = 16 * 1024;
const text = (max: number) => z.string().trim().max(max);
const enquiry = z.object({
  id: z.string().uuid(),
  name: text(80).min(1),
  phone: text(30).min(8),
  email: text(254).optional(),
  shop: text(80).optional(),
  about: text(60).optional(),
  need: text(1000).optional(),
  from: z.partialRecord(z.enum(["source", "medium", "campaign", "content", "referrer", "page"]), text(100)).optional(),
  website: z.string().max(200).optional(), // hidden from people; robots fill it in
});

// neoklynlabs.io's web server sends an enquiry here only when the CRM cannot take it.
export async function POST(req: NextRequest) {
  // Every request comes from that one server, so the limit is for all visitors together.
  if (!rateLimit("enquiry-backup", { limit: 60, windowSeconds: 3600 }).success) {
    return NextResponse.json({ message: "Too many messages. Please write to us on WhatsApp." }, { status: 429 });
  }
  const raw = await req.text();
  if (raw.length > MAX_BODY) return NextResponse.json({ message: "Your message is too long." }, { status: 400 });
  let data: z.infer<typeof enquiry>;
  try {
    data = enquiry.parse(JSON.parse(raw));
  } catch {
    return NextResponse.json({ message: "Please check your name and phone number." }, { status: 400 });
  }
  const { website, ...kept } = data;
  if (website) return NextResponse.json({ status: "received" });
  try {
    await keepEnquiry(data.id.toLowerCase(), kept);
  } catch {
    console.error("Enquiry backup failed");
    return NextResponse.json({ message: "We could not take your message. Please write to us on WhatsApp." }, { status: 503 });
  }
  return NextResponse.json({ status: "received" });
}
