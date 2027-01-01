import type { Prisma } from "@prisma/client";
import { CONTACT_EMAIL } from "@/lib/contact";
import { db } from "@/lib/db";
import { sendMail } from "@/lib/mailer";

const MINUTE = 60_000;
/** Minutes until the next try. The first is longer than a mail server may take, so tries never overlap. */
const WAIT = [5, 5, 15, 30, 60];
const GIVE_UP_AFTER = 7 * 24 * 60 * MINUTE;
const FORGET_AFTER = 30 * 24 * 60 * MINUTE;
const WARN_AFTER = 15 * MINUTE;

type OwnerMail = {
  from: string;
  subject: string;
  html: string;
  replyTo?: string;
  attachments?: { filename: string; content: Buffer }[];
};
type Row = { id: string; kind: string; payload: Prisma.JsonValue; attempts: number; warnedAt: Date | null; createdAt: Date };

/** The CRM takes our website's enquiries here. Its answer 200 means the enquiry is written down there. */
const crmUrl = () => process.env.CRM_ENQUIRY_URL || "https://api.neoklynlabs.io/site/enquiry";

const errorName = (error: unknown) => (error instanceof Error ? error.message : "unknown error").slice(0, 200);

/** Each try has the same Message-ID, so the CRM files the email once even if it arrives twice. */
const deliverMail = (id: string, mail: OwnerMail) =>
  sendMail({ ...mail, to: CONTACT_EMAIL, messageId: `<${id}@neoklyn.com>` });

/** Reserves one try. False when it is done, not due, or another try has it. */
async function claim(id: string, attempts: number, now: Date): Promise<boolean> {
  const wait = WAIT[Math.min(attempts, WAIT.length - 1)] * MINUTE;
  const { count } = await db.outbox.updateMany({
    where: { id, doneAt: null, attempts, nextAt: { lte: now } },
    data: { attempts: { increment: 1 }, nextAt: new Date(+now + wait) },
  });
  return count === 1;
}

const finish = (id: string, lastError: string | null = null) =>
  db.outbox.update({ where: { id }, data: { doneAt: new Date(), lastError } });

/**
 * Emails the owner about a lead. The CRM reads this mailbox and makes the lead from it, so an email that
 * fails is tried again. True when it was sent now. Never throws.
 */
export async function mailOwner(id: string, mail: OwnerMail): Promise<boolean> {
  let kept = false;
  try {
    const { attachments, ...rest } = mail;
    const names = attachments?.map((a) => a.filename).join(", ");
    // The file itself is not kept: the visitor is told at once that it did not go through.
    const payload = names ? { ...rest, subject: `${rest.subject} (file not received: ask for it)` } : rest;
    await db.outbox.create({ data: { id, kind: "mail", payload: JSON.parse(JSON.stringify(payload)) } });
    kept = await claim(id, 0, new Date());
  } catch (error) {
    console.error("Owner alert not kept for a retry:", errorName(error));
  }
  try {
    const sent = await deliverMail(id, mail);
    if (sent && kept) await finish(id).catch(() => undefined);
    return sent;
  } catch (error) {
    console.error("Owner alert failed, will try again:", errorName(error));
    return false;
  }
}

/** Keeps an enquiry from neoklynlabs.io while the CRM cannot take it. Throws when it could not be saved. */
export async function keepEnquiry(id: string, enquiry: Prisma.InputJsonObject): Promise<void> {
  await db.outbox.createMany({
    data: [{ id: `enquiry-${id}`, kind: "enquiry", payload: enquiry, nextAt: new Date(Date.now() + MINUTE) }],
    skipDuplicates: true,
  });
}

async function warnOwner(row: Row, why: string) {
  const e = row.payload as Record<string, unknown>;
  const lines = ["name", "phone", "email", "shop", "about", "need"].filter((k) => e[k]).map((k) => `${k}: ${String(e[k])}`);
  const { escapeHtml } = await import("@/lib/leadFollowUp");
  // No Reply-To: the CRM would make a lead of this email, and a second one when the enquiry arrives.
  const sent = await mailOwner(`${row.id}-warning`, {
    from: `"NeoKlyn Website" <${CONTACT_EMAIL}>`,
    subject: "A website enquiry has not reached the CRM",
    html: `<p>${escapeHtml(why)}</p><p style="white-space:pre-wrap">${escapeHtml(lines.join("\n"))}</p>`,
  });
  // A failed warning is itself tried again.
  if (!sent) console.error("Enquiry warning will be sent later");
  await db.outbox.update({ where: { id: row.id }, data: { warnedAt: new Date() } });
}

async function deliverEnquiry(row: Row, now: Date): Promise<boolean> {
  let problem: string;
  try {
    const res = await fetch(crmUrl(), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(row.payload),
      signal: AbortSignal.timeout(40_000),
    });
    if (res.ok) return true;
    problem = `the CRM answered ${res.status}`;
    if (res.status === 400) {
      // The CRM will never accept it as typed, so a person has to look.
      await warnOwner(row, "The CRM did not accept this enquiry. Please answer it yourself.");
      return true;
    }
  } catch (error) {
    problem = errorName(error);
  }
  if (!row.warnedAt && +now - +row.createdAt >= WARN_AFTER)
    await warnOwner(row, "The CRM cannot be reached. This enquiry is safe and will be sent on when the CRM is back.");
  throw new Error(problem);
}

let running = false;
/** Tries everything that is due. Returns how many arrived. */
export async function runOutbox(now = new Date()): Promise<number> {
  if (running) return 0;
  running = true;
  let done = 0;
  try {
    const due = await db.outbox.findMany({ where: { doneAt: null, nextAt: { lte: now } }, orderBy: { createdAt: "asc" }, take: 20 });
    for (const row of due) {
      try {
        if (!(await claim(row.id, row.attempts, now))) continue;
        const ok = row.kind === "enquiry" ? await deliverEnquiry(row, now) : await deliverMail(row.id, row.payload as unknown as OwnerMail);
        if (!ok) continue;
        await finish(row.id);
        done++;
      } catch (error) {
        const reason = errorName(error);
        const old = +now - +row.createdAt > GIVE_UP_AFTER;
        if (old) console.error("Outbox gave up on", row.id, reason);
        await db.outbox.update({ where: { id: row.id }, data: { lastError: reason, ...(old ? { doneAt: now } : {}) } });
      }
    }
    await db.outbox.deleteMany({ where: { doneAt: { lt: new Date(+now - FORGET_AFTER) } } });
  } finally {
    running = false;
  }
  return done;
}

export function startOutbox() {
  const tick = () => runOutbox().catch((error) => console.error("Outbox check failed:", errorName(error)));
  setInterval(tick, MINUTE).unref();
}
