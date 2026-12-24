// node --import tsx scripts/test-sales-pipeline.mjs
// Exercise the migration, Prisma queries and admin routes against PostgreSQL in memory.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { Duplex } from "node:stream";
import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import pg from "pg";
import { NextRequest, NextResponse } from "next/server.js";
const load = createRequire(import.meta.url);
const sql = new PGlite();
const migrations = readdirSync("prisma/migrations")
  .filter((n) => /^\d/.test(n))
  .sort();
for (const dir of migrations) {
  if (dir.endsWith("_sales_pipeline")) {
    await sql.exec(`INSERT INTO leads(id,type,email,status,"updatedAt",metadata)
      VALUES('legacy','CONTACT','legacy@example.org','CLOSED',now(),'{"source":"old"}')`);
  }
  await sql.exec(
    readFileSync("prisma/migrations/" + dir + "/migration.sql", "utf8"),
  );
}
// pg speaks its normal wire protocol to this private in-process database.
class MemoryStream extends Duplex {
  ref() {}
  unref() {}
  setNoDelay() {}
  setKeepAlive() {}
  connect() {
    queueMicrotask(() => this.emit("connect"));
  }
  _read() {}
  _write(chunk, encoding, callback) {
    if (chunk[0] === 88) {
      this.push(null);
      callback();
      this.destroy();
      return;
    }
    sql.execProtocolRaw(chunk).then((result) => {
      if (result.length) this.push(Buffer.from(result));
      callback();
    }, callback);
  }
}
const pool = new pg.Pool({
  max: 1,
  connectionTimeoutMillis: 4000,
  user: "postgres",
  database: "postgres",
  stream: () => new MemoryStream(),
  ssl: false,
});
const db = new PrismaClient({ adapter: new PrismaPg(pool) });
globalThis.prisma = db;
const { indiaDay } = load("../src/lib/pipeline.ts");
const { computeLeadMetrics } = load("../src/lib/leadMetrics.ts");
let role = "ADMIN";
const adminPath = load.resolve("../src/lib/adminApi.ts");
load.cache[adminPath] = {
  exports: {
    requireAdmin: async (roles) =>
      roles.includes(role)
        ? { userId: "operator" }
        : NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    isErrorResponse: (v) => v instanceof NextResponse,
    handleApiError: (e) => {
      throw e;
    },
  },
};
const { GET } = load("../src/app/api/admin/leads/route.ts");
const { PATCH } = load("../src/app/api/admin/leads/[id]/route.ts");
const base = "https://example.org/api/admin/leads";
const get = async (q = "") =>
  (await GET(new NextRequest(base + "?" + q))).json();
const patch = async (lead, input = {}) =>
  PATCH(
    new NextRequest(base + "/" + lead.id, {
      method: "PATCH",
      body: JSON.stringify({
        status: "CONTACTED",
        dealValue: "",
        currency: "INR",
        salesOwner: "Sam",
        salesNotes: "Called",
        lostReason: "",
        nextFollowUp: "",
        expectedClose: "",
        updatedAt: lead.updatedAt,
        ...input,
      }),
    }),
    { params: Promise.resolve({ id: lead.id }) },
  );
try {
  await db.user.create({
    data: {
      id: "operator",
      email: "test@example.org",
      password: "dummy",
      name: "Demo",
    },
  });
  const legacy = await db.lead.findUniqueOrThrow({ where: { id: "legacy" } });
  assert.equal(legacy.status, "CLOSED");
  assert.equal(legacy.closedAt, null);
  assert.deepEqual(legacy.metadata, { source: "old" });
  assert.equal(indiaDay(new Date("2026-12-12T18:30:00Z")), "2026-12-13");
  const create = async (id) =>
    db.lead.create({
      data: {
        type: "CONTACT",
        id,
        email: id + "@example.org",
        metadata: { attribution: { utm_source: "demo" } },
      },
    });
  const one = await create("first"),
    two = await create("second"),
    three = await create("third");
  role = "AUTHOR";
  assert.equal((await patch(one)).status, 403);
  assert.equal((await GET(new NextRequest(base))).status, 403);
  assert.equal((await GET(new NextRequest(base+"?alerts=1"))).status,403);
  role = "EDITOR";
  for (const invalid of [
    { status: "WON" },
    { status: "LOST", lostReason: " " },
    { dealValue: "-1" },
    { dealValue: "2.345" },
    { currency: "EUR" },
    { nextFollowUp: "2026-02-30" },
    { status: "CLOSED" },
    { metadata: {} },
  ])
    assert.equal((await patch(one, invalid)).status, 400);
  assert.equal(
    (
      await patch(one, {
        status: "PROPOSAL",
        nextFollowUp: "2020-05-02",
        dealValue: "55000.10",
      })
    ).status,
    200,
  );
  assert.equal((await patch(one)).status, 409);
  const proposal = (await get("status=DUE")).leads[0];
  assert.ok(proposal.proposalSentAt);
  assert.equal(proposal.id, one.id);
  assert.equal(
    (await patch(two, { status: "WON", currency: "AED", dealValue: "3800" }))
      .status,
    200,
  );
  assert.equal(
    (
      await patch(three, {
        status: "LOST",
        lostReason: "Budget",
        dealValue: "1345",
      })
    ).status,
    200,
  );
  assert.deepEqual(await get("alerts=1"),{newLeads:0,today:0,overdue:1});
  assert.equal((await get("status=OVERDUE")).leads[0].id,one.id);
  const limited = await get("perPage=1");
  assert.equal(limited.leads.length, 1);
  assert.equal(limited.summary.counts.CLOSED, 1);
  assert.equal(limited.summary.due, 1);
  assert.equal(limited.summary.open, 1);
  assert.deepEqual(limited.summary.amounts, [
    { code: "INR", open: "55000.10", won: "0.00" },
    { code: "AED", open: "0.00", won: "3800.00" },
  ]);
  assert.equal((await get("search=sam")).pagination.total, 3);
  assert.equal(
    (await patch(proposal, { status: "WON", dealValue: "50000" })).status,
    200,
  );
  const won = await db.lead.findUniqueOrThrow({ where: { id: one.id } });
  assert.ok(won.closedAt);
  assert.equal(won.nextFollowUp, null);
  assert.equal(won.metadata.attribution.utm_source, "demo");
  assert.equal((await get("status=DUE")).pagination.total, 0);
  assert.equal(computeLeadMetrics(await db.lead.findMany(), 30).won, 2);
  assert.equal(
    (await patch(won, { status: "NEGOTIATION", dealValue: "50000" })).status,
    200,
  );
  assert.equal((await get("status=NEGOTIATION")).leads[0].closedAt, null);
  assert.equal(await db.auditLog.count(), 5);
  await db.lead.createMany({data:[
    {id:"fixture",type:"CONTACT",name:"NeoKlyn QA — please ignore",email:"hello@neoklyn.com"},
    {id:"news",type:"NEWSLETTER",email:"news@example.org"},
    {id:"today",type:"CONTACT",email:"today@example.org",nextFollowUp:new Date(indiaDay())},
    {id:"future",type:"CONTACT",email:"future@example.org",nextFollowUp:new Date("2099-01-01")},
  ]});
  assert.deepEqual(await get("alerts=1"),{newLeads:2,today:1,overdue:0});
  assert.equal((await get("status=TODAY")).leads[0].id,"today");
  assert.equal((await get("status=INBOX&search=today")).pagination.total,1);
  assert.equal((await get("status=INBOX&type=NEWSLETTER")).pagination.total,0);
  assert.equal((await get("status=INBOX")).summary.inbox,2);
  // Mock all network delivery, including on a production staging host.
  process.env.GA4_API_SECRET = "mock-secret";
  const sent = [];
  globalThis.fetch = async (url, options) => {
    sent.push({ url, body: JSON.parse(options.body) });
    if (sent.length === 3) throw Error("simulated network outage");
    return new Response(null, { status: 204 });
  };
  const { cleanAttribution } = load("../src/lib/leadFollowUp.ts");
  const { getAttribution } = load("../src/lib/track.ts");
  const client = "123456789.1700000000";
  globalThis.window = { nkGaClientId: client, localStorage: { getItem: () => null } };
  const attribution = cleanAttribution(getAttribution());
  assert.equal(attribution.ga_client_id, client);
  window["ga-disable-G-C9FYRR791J"] = true;
  assert.deepEqual(getAttribution(), {});
  delete globalThis.window;
  assert.equal(cleanAttribution({ga_client_id:"personal@example.org"}), undefined);
  const testDeal = async (id, attrs) => db.lead.create({ data: {
    id, type: "CONTACT", source: "contact_enterprise_form", email: "private@example.org",
    metadata: { attribution: attrs, transcript: "private" },
  }});
  const testLead = await testDeal("ga-test", attribution);
  const edit = async (status, extra = {}) => {
    const current = await db.lead.findUniqueOrThrow({where:{id:testLead.id}});
    const response = await patch(current, {status,...extra});
    assert.equal(response.status, 200);
    return response.json();
  };
  assert.equal((await edit("QUALIFIED")).ga4Received, true);
  assert.equal((await patch(testLead,{status:"QUALIFIED"})).status,409);
  await edit("QUALIFIED");
  await edit("CONTACTED");
  await edit("QUALIFIED");
  const value = {currency:"AED",dealValue:"1800.25"};
  await edit("WON",value);
  await edit("NEGOTIATION");
  await edit("WON",value);
  assert.deepEqual(sent.map(s => s.body), [
    {client_id:client,events:[{name:"qualify_lead",params:{lead_source:"contact_form_submit"}}]},
    {client_id:client,events:[{name:"close_convert_lead",params:{lead_source:"contact_form_submit",currency:"AED",value:1800.25}}]},
  ]);
  assert.equal(sent[0].url.searchParams.get("measurement_id"),"G-C9FYRR791J");
  assert.equal(sent[0].url.searchParams.get("api_secret"),"mock-secret");
  await patch(await testDeal("qa",{...attribution,utm_source:"neoklyn_qa"}),{status:"QUALIFIED"});
  await patch(await testDeal("missing",{}),{status:"QUALIFIED"});
  assert.equal(sent.length,2);
  const failed = await patch(await testDeal("offline",attribution),{status:"WON",...value});
  assert.equal((await failed.json()).ga4Received,false);
  assert.equal((await db.lead.findUniqueOrThrow({where:{id:"offline"}})).status,"WON");
  delete process.env.GA4_API_SECRET;
  assert.equal(cleanAttribution(attribution),undefined);
  await patch(await testDeal("disabled",attribution),{status:"QUALIFIED"});
  assert.equal(sent.length,3);
  console.log("Sales pipeline and GA4 integration checks passed.");
  process.env.UNSUBSCRIBE_SECRET="test-only-signing-key";
  Object.assign(process.env,{SMTP_HOST:"mock.invalid",SMTP_USER:"test",SMTP_PASSWORD:"mock",SMTP_PORT:"465"});
  const mail = [];
  load("nodemailer").createTransport = () => ({sendMail: async message => {
    mail.push(message);
    if (message.to==="fail@example.org") throw Error("simulated failure");
  }});
  const {nurtureConsent} = load("../src/lib/nurtureConsent.ts");
  const {runNurture,sendingWindow} = load("../src/lib/nurture.ts");
  const {unsubscribeApiUrl} = load("../src/lib/unsubscribe.ts");
  const unsubscribe = load("../src/app/api/unsubscribe/route.ts").POST;
  const start = new Date("2026-12-01T05:00:00.000Z");
  const at = n => new Date(+start+n*86400000);
  const run = n => runNurture({now:at(n),dryRun:false});
  const enroll = (id, overrides={}) => db.lead.create({data:{
    id,email:id+"@example.org",type:"CONSULTATION",source:"estimate_wizard",
    createdAt:start,metadata:nurtureConsent(true), ...overrides,
  }});
  assert.equal(sendingWindow(new Date("2026-11-30T03:29:00Z")),false);
  assert.equal(sendingWindow(new Date("2026-11-30T03:30:00Z")),true);
  assert.equal(sendingWindow(new Date("2026-11-30T12:30:00Z")),false);
  await enroll("legacy-consent",{metadata:{nurture_ok:true}});
  await enroll("unchecked",{metadata:nurtureConsent("true")});
  await enroll("old-opt-out",{email:"OPTEDOUT@example.org",metadata:{unsubscribed_at:start.toISOString()}});
  await enroll("optedout");
  await enroll("track");
  await enroll("track2",{email:"TRACK@example.org"});
  await enroll("website",{source:"website_audit",type:"AUDIT_QUIZ"});
  await enroll("quiz",{source:"audit_landing_page",type:"AUDIT_QUIZ"});
  const booked=await enroll("booked");
  const responded=await enroll("responded");
  await enroll("won");
  await enroll("won2",{email:"won@example.org",status:"WON"});
  assert.equal((await patch(booked,{status:"BOOKED"})).status,200);
  assert.equal((await patch(responded,{status:"CONTACTED"})).status,200);
  assert.equal((await run(0)).sent,0);
  assert.equal((await runNurture({now:at(1)})).eligible,3);
  assert.equal(mail.length,0);
  await Promise.all([run(1),run(1)]);
  assert.deepEqual(mail.map(m=>m.to).sort(),["quiz@example.org","track@example.org","website@example.org"]);
  assert.ok(mail.every(m=>m.html.includes("Unsubscribe") && m.headers["List-Unsubscribe-Post"]==="List-Unsubscribe=One-Click"));
  const stopUrl=unsubscribeApiUrl("quiz@example.org");
  assert.equal((await unsubscribe(new NextRequest(stopUrl+"x",{method:"POST"}))).status,400);
  assert.equal((await unsubscribe(new NextRequest(stopUrl,{method:"POST"}))).status,200);
  await db.lead.delete({where:{id:"quiz"}});
  await enroll("new-quiz",{email:"quiz@example.org"});
  assert.equal((await run(1)).sent,0);
  const web=await db.lead.findUniqueOrThrow({where:{id:"website"}});
  assert.equal((await patch(web,{status:"CONTACTED"})).status,200);
  const moved=await db.lead.findUniqueOrThrow({where:{id:"website"}});
  assert.equal((await patch(moved,{status:"NEW"})).status,200);
  for (const n of [2,3,4,7,10,14,15]) {
    assert.equal((await run(n)).sent,[3,7,14].includes(n)?1:0);
  }
  const sequence=mail.filter(m=>m.to==="track@example.org");
  assert.equal(sequence.length,4);
  assert.ok(sequence[2].html.includes("https://cal.com/neoklyn"));
  assert.ok(sequence[3].html.includes("last email"));
  await enroll("fail");
  assert.equal((await run(1)).uncertain,1);
  await run(1);
  assert.equal(mail.filter(m=>m.to==="fail@example.org").length,1);
  console.log("Consent, four scheduled emails, duplicate prevention, CRM stops and unsubscribe passed.");
  const {dailySales,sendDailySales} = load("../src/lib/dailySales.ts");
  const morning = new Date("2030-02-04T03:30:00Z");
  const createdAt = new Date("2030-02-02T18:30:00Z");
  const closedAt = new Date("2030-02-03T18:29:59Z");
  await db.lead.createMany({data:[
    {id:"report-win",type:"CONTACT",email:"private@example.org",createdAt,closedAt,status:"WON",currency:"AED",dealValue:"155.20"},
    {id:"report-loss",type:"CONTACT",email:"other@example.org",createdAt,closedAt,status:"LOST"},
    {id:"report-new",type:"CONTACT",email:"new@example.org",createdAt:new Date("2030-02-03T18:30:00Z"),currency:"INR",dealValue:"125.20"},
    {id:"report-qa",type:"CONTACT",email:"hello@neoklyn.com",name:"NeoKlyn QA — please ignore",createdAt},
  ]});
  await db.auditLog.create({data:{userId:"operator",entity:"Lead",action:"UPDATE",entityId:"report-win",createdAt,metadata:{from:"NEW",status:"QUALIFIED"}}});
  const daily=await dailySales(morning);
  assert.equal(daily.leads,2);
  assert.equal(daily.newToday,1);
  assert.equal(daily.qualified,1);
  assert.equal(daily.winRate,"50.0%");
  assert.equal(daily.wonValue,"AED 155.20");
  assert.ok(daily.openValue.includes("INR 50125.20"));
  assert.equal(daily.channels[0].wins,1);
  assert.equal(await sendDailySales(new Date(+morning-1)),false);
  await Promise.all([sendDailySales(morning),sendDailySales(morning)]);
  assert.equal(await sendDailySales(morning),false);
  const reports=mail.filter(m=>m.to==="hello@neoklyn.com");
  assert.equal(reports.length,1);
  assert.ok(!reports[0].html.includes("example.org"));
  console.log("Daily sales, IST boundaries and duplicate prevention passed.");
} finally {
  await db.$disconnect();
  await pool.end();
  await sql.close();
}

// The simulated lead capture imports the rate limiter cleanup timer.
process.exit(0);
