import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { cleanAttribution, notifyOwnerOfLead, segmentFromBudget, sendLeadAutoReply } from "@/lib/leadFollowUp";
import { rateLimit } from "@/lib/rateLimit";

const maxBrief = 5 * 1024 * 1024;
const text = z.string().trim().max(200);
const common = z.object({
  email: z.string().trim().email().max(254),
  requestId: z.string().uuid().optional(),
  attribution: z.unknown().optional(),
});
const inquiry = common.extend({
  name: text.min(2),
  phone: z.string().trim().max(20).regex(/^[+0-9 ().-]*$/).optional(),
  company: text.optional(),
  details: z.string().trim().min(20).max(5000),
  budget: text.optional(),
  services: z.array(text).max(20).optional(),
  country: text.optional(),
  currency: text.optional(),
});

async function readBrief(file: FormDataEntryValue | null) {
  if (file === null) return undefined;
  if (typeof file === "string" || !file.size || file.size > maxBrief) throw Error();
  const ext = file.name.split(".").pop()?.toLowerCase();
  const content = Buffer.from(await file.arrayBuffer());
  const magic = content.subarray(0, 8).toString("hex");
  if (!(ext === "pdf" && magic.startsWith("255044462d") ||
        ext === "doc" && magic === "d0cf11e0a1b11ae1" ||
        ext === "docx" && magic.startsWith("504b0304") && content.includes("word/document.xml"))) throw Error();
  return { filename: "project-brief." + ext, content };
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || null;
  if (!rateLimit("contact:" + (ip || "unknown"), { limit: 10, windowSeconds: 60 }).success) {
    return NextResponse.json({ error: "Too many requests. Please try again in a minute." }, { status: 429 });
  }
  if (Number(req.headers.get("content-length")) > maxBrief + 65536) {
    return NextResponse.json({ error: "Please keep your brief under 5 MB." }, { status: 413 });
  }

  let attachment;
  let data: z.infer<typeof common> & Partial<z.infer<typeof inquiry>>;
  try {
    if (req.headers.get("content-type")?.startsWith("multipart/form-data")) {
      const form = await req.formData();
      data = inquiry.parse(JSON.parse(String(form.get("inquiry"))));
      attachment = await readBrief(form.get("attachment"));
    } else {
      data = common.extend({ type: z.literal("quote") }).parse(await req.json());
    }
  } catch {
    return NextResponse.json({ error: "Check your contact details and use a valid PDF, DOC or DOCX up to 5 MB." }, { status: 400 });
  }

  const { name, email, company, phone, details, budget, services, currency, country } = data;
  const attribution = cleanAttribution(data.attribution);
  const source = name ? "contact_enterprise_form" : "cta_email_capture";
  const segment = segmentFromBudget(budget);
  // The same retry token and payload always resolve to one CRM record.
  const id = data.requestId ? createHash("sha256").update(JSON.stringify(data))
    .update(attachment?.content ?? "").digest("hex") : undefined;
  let lead;
  try {
    lead = await db.lead.create({
      data: {
        id, type: "CONTACT", name, email, company, phone, message: details, source, segment,
        metadata: { attribution, budget, services, currency, country, brief: attachment?.filename },
      },
      select: { id: true },
    });
  } catch (error) {
    if (id && error instanceof Error && "code" in error && error.code === "P2002") {
      return NextResponse.json({ success: true, id, briefSent: attachment ? false : undefined });
    }
    console.error("Contact save failed");
    return NextResponse.json({ error: "We couldn't confirm your enquiry. Please retry." }, { status: 503 });
  }

  const alert = notifyOwnerOfLead({
    id: lead.id, name, email, company, phone, source, segment, budget, attribution, attachment,
    message: [country, currency, services?.join(", "), details].filter(Boolean).join("\n"),
  });
  void sendLeadAutoReply({ name, email, ip });
  const briefSent = attachment ? Boolean(await alert) : undefined;
  return NextResponse.json({ success: true, id: lead.id, briefSent }, { status: 201 });
}
