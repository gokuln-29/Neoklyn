// DATABASE_URL=<empty test database with the migrations> node --import tsx scripts/test-outbox.mjs
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { NextRequest } from "next/server.js";
const load = createRequire(import.meta.url);
if (!/127\.0\.0\.1|localhost/.test(process.env.DATABASE_URL ?? "")) throw Error("Use a local test database");
Object.assign(process.env, { NODE_ENV: "test", CRM_ENQUIRY_URL: "https://crm.test/site/enquiry",
  SMTP_HOST: "test.invalid", SMTP_PORT: "465", SMTP_USER: "test", SMTP_PASSWORD: "test" });
let mailWorks = true;
const sent = [];
load("nodemailer").createTransport = () => ({ sendMail: async (mail) => {
  if (!mailWorks) throw Error("mail server down");
  sent.push(mail);
} });
let crm = "down";
const asked = [];
globalThis.fetch = async (url, init) => {
  asked.push({ url, body: JSON.parse(init.body) });
  if (crm === "down") throw new TypeError("fetch failed");
  return new Response("{}", { status: crm });
};
console.error = () => {};
const { db } = load("../src/lib/db.ts");
const { mailOwner, runOutbox } = load("../src/lib/outbox.ts");
const backup = load("../src/app/api/enquiry-backup/route.ts").POST;
const post = (body) => backup(new NextRequest("https://example.org/api", { method: "POST", body: JSON.stringify(body) }));
const in_ = (minutes) => new Date(Date.now() + minutes * 60_000);
const row = (id) => db.outbox.findUnique({ where: { id } });
const mail = { from: "x", subject: "New lead", html: "<p>Hi</p>", replyTo: undefined };

async function test() {
  await db.outbox.deleteMany();
  // An alert that works is sent once and never again.
  assert.equal(await mailOwner("lead-1", mail), true);
  assert.equal(sent[0].messageId, "<lead-1@neoklyn.com>");
  assert.equal(sent[0].to, "hello@neoklyn.com");
  assert.equal(await runOutbox(in_(600)), 0);
  assert.equal(sent.length, 1);

  // One that fails is tried again, not too soon, with the same Message-ID and without the file.
  mailWorks = false;
  assert.equal(await mailOwner("lead-2", { ...mail, attachments: [{ filename: "brief.pdf", content: Buffer.from("x") }] }), false);
  mailWorks = true;
  assert.equal(await runOutbox(in_(1)), 0);
  assert.deepEqual((await Promise.all([runOutbox(in_(6)), runOutbox(in_(6))])).sort(), [0, 1]);
  assert.equal(sent.length, 2);
  assert.equal(sent[1].messageId, "<lead-2@neoklyn.com>");
  assert.match(sent[1].subject, /file not received/);
  assert.equal(sent[1].attachments, undefined);

  // An enquiry kept while the CRM is down is kept once, waits, warns once and arrives with its own id.
  const id = crypto.randomUUID();
  const enquiry = { id, name: "Asha", phone: "98765 40001", email: "", about: "WhatsApp CRM", need: "<b>Chats</b>", from: { campaign: "launch" }, website: "" };
  assert.equal((await post(enquiry)).status, 200);
  assert.equal((await post(enquiry)).status, 200);
  assert.equal(await db.outbox.count({ where: { kind: "enquiry" } }), 1);
  assert.equal(await runOutbox(in_(2)), 0);
  assert.equal(sent.length, 2, "no warning in the first minutes");
  assert.equal(await runOutbox(in_(20)), 0);
  assert.equal(await runOutbox(in_(120)), 0);
  assert.equal(sent.length, 3, "one warning");
  assert.equal(sent[2].replyTo, undefined, "the CRM must not make a lead of the warning");
  assert.ok(sent[2].html.includes("98765 40001") && !sent[2].html.includes("<b>"));
  crm = 429;
  assert.equal(await runOutbox(in_(300)), 0);
  crm = 200;
  assert.equal(await runOutbox(in_(600)), 1);
  assert.equal(await runOutbox(in_(900)), 0);
  assert.deepEqual([asked.at(-1).body.id, asked.at(-1).body.from], [id, { campaign: "launch" }]);

  // What the CRM refuses for good goes to a person.
  const bad = { ...enquiry, id: crypto.randomUUID(), phone: "00000000" };
  assert.equal((await post(bad)).status, 200);
  crm = 400;
  assert.equal(await runOutbox(in_(2)), 1);
  assert.equal(sent.length, 4);

  // Wrong or harmful requests keep nothing.
  const before = await db.outbox.count();
  for (const wrong of [{}, { ...enquiry, id: "1" }, { ...enquiry, name: "" }, { ...enquiry, need: "x".repeat(20_000) }])
    assert.equal((await post(wrong)).status, 400);
  assert.equal((await post({ ...enquiry, id: crypto.randomUUID(), website: "spam" })).status, 200);
  assert.equal(await db.outbox.count(), before);

  // Finished things are forgotten after 30 days.
  await db.outbox.updateMany({ data: { doneAt: new Date(Date.now() - 31 * 86400_000) } });
  await runOutbox();
  assert.equal(await db.outbox.count(), 0);
  assert.equal(await row("lead-1"), null);
  console.log("Outbox checks passed.");
}
test().then(() => process.exit(0), (error) => { console.log(error); process.exit(1); });
