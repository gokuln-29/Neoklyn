import { z } from "zod";
import { db } from "@/lib/db";
import { isMailerConfigured, sendMail } from "@/lib/mailer";
import { CONTACT_EMAIL } from "@/lib/contact";
import { NURTURE_DAYS, buildNurtureEmail, type Track } from "@/lib/nurtureContent";
import { canSignUnsubscribe, unsubscribeApiUrl, unsubscribePageUrl } from "@/lib/unsubscribe";
import { CONSENT_VERSION, optedIn } from "./nurtureConsent";
import { addressKey } from "./nurtureStop";
import type { Prisma } from "@prisma/client";

const DAY = 86400000;
const active = ["NEW","NURTURING"] as const;

function trackFor(lead: { type: string; source: string | null }): Track | null {
  if (lead.type === "AUDIT_QUIZ" && lead.source === "website_audit") return "website";
  if (lead.type === "AUDIT_QUIZ" && lead.source === "audit_landing_page") return "ai";
  if (lead.type === "CONSULTATION" && lead.source === "estimate_wizard") return "estimate";
  return null;
}

async function engaged(email: string) {
  return db.lead.findFirst({
    where: {
      email: { equals: email, mode: "insensitive" },
      OR: [
        { type: "CONTACT" },
        { status: { notIn: [...active] } },
        { metadata: { path: ["unsubscribed_at"], string_starts_with: "" } },
      ],
    },
    select: { id: true },
  });
}

export function sendingWindow(now: Date) {
  const hour = new Date(now.getTime() + 330 * 60000).getUTCHours();
  return hour >= 9 && hour < 18;
}

export async function runNurture({ dryRun = true, now = new Date() } = {}) {
  const result = { considered: 0, eligible: 0, sent: 0, uncertain: 0 };
  if (!dryRun && (!canSignUnsubscribe() || !isMailerConfigured())) {
    throw Error("Follow-up signing or SMTP configuration missing");
  }
  if (!dryRun && !sendingWindow(now)) return result;
  const where: Prisma.LeadWhereInput = {
    status: { in: [...active] },
    type: { in: ["AUDIT_QUIZ","CONSULTATION"] },
    metadata: { path: ["nurture_version"], equals: CONSENT_VERSION },
    // Never catch up by sending stale messages in a burst.
    OR: NURTURE_DAYS.map((day, sequenceStage) => ({
      sequenceStage,
      createdAt: { lte: new Date(+now - day * DAY), gt: new Date(+now - (day + 1) * DAY) },
    })),
  };
  const seen = new Set<string>();
  let cursor = "";
  for (;;) {
    const batch = await db.lead.findMany({
      where: { ...where, id: { gt: cursor } },
      orderBy: { id: "asc" }, take: 100,
      select: { id: true, email: true, type: true, source: true, metadata: true, sequenceStage: true, updatedAt: true },
    });
    if (!batch.length) break;
    for (const lead of batch) {
      cursor = lead.id;
      result.considered++;
      const meta = lead.metadata as Record<string, unknown>;
      const track = trackFor(lead);
      const email = lead.email.trim().toLowerCase();
      const key = addressKey(email);
      const stage = lead.sequenceStage;
      const step = stage + 1;
      if (!track || !optedIn(meta) || meta.unsubscribed_at || seen.has(key) ||
          !z.email().safeParse(email).success || email === CONTACT_EMAIL ||
          (meta.attribution as {utm_source?: string} | null)?.utm_source === "neoklyn_qa") continue;
      const state = await db.nurtureRecipient.findUnique({where:{addressKey:key}});
      if (state && (state.stoppedAt || state.leadId !== lead.id || state.attempted !== stage ||
          state.sent !== stage || (state.lastAttempt && +now - +state.lastAttempt < DAY))) continue;
      if ((!state && stage !== 0) || await engaged(email)) continue;
      seen.add(key);
      result.eligible++;
      if (dryRun) continue;
      // Commit the unique claim before SMTP. A crash or ambiguous timeout pauses
      // this address rather than risking a second delivery.
      const reserved = stage === 0
        ? await db.nurtureRecipient.createMany({skipDuplicates:true, data:[{
            addressKey:key, leadId:lead.id, attempted:step, lastAttempt:now,
          }]})
        : await db.nurtureRecipient.updateMany({
            where:{addressKey:key, leadId:lead.id, stoppedAt:null, attempted:stage, sent:stage},
            data:{attempted:step,lastAttempt:now},
          });
      if (!reserved.count) continue;
      const current = await db.lead.findFirst({
        where:{...where, id:lead.id, email:lead.email, updatedAt:lead.updatedAt},
        select:{id:true},
      });
      if (!current || await engaged(email) || !await db.nurtureRecipient.count({
        where:{addressKey:key, stoppedAt:null, attempted:step},
      })) continue;
      const content = buildNurtureEmail(track,step,unsubscribePageUrl(email));
      try {
        const ok = await sendMail({
          from: `"Gokulnath at NeoKlyn" <${CONTACT_EMAIL}>`,
          to: email, replyTo: CONTACT_EMAIL, ...content,
          headers: {
            "List-Unsubscribe": `<${unsubscribeApiUrl(email)}>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
        });
        if (!ok) throw Error("SMTP unavailable");
        await db.$transaction([
          db.nurtureRecipient.update({where:{addressKey:key},data:{sent:step}}),
          db.lead.updateMany({where:{id:lead.id,sequenceStage:stage},data:{sequenceStage:step}}),
        ]);
        result.sent++;
      } catch {
        result.uncertain++;
        console.warn("Follow-up delivery unconfirmed. Sequence paused.", lead.id, step);
      }
    }
    if (batch.length < 100) break;
  }
  return result;
}
