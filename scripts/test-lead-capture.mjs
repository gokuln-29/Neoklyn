// Run with node --import tsx scripts/test-lead-capture.mjs. No external services.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { NextRequest } from "next/server.js";
const load = createRequire(import.meta.url);
const leads = new Map();
let offline = false;
globalThis.prisma = { lead: { create: async ({data}) => {
  if (offline) throw new Error("offline");
  const id = data.id ?? crypto.randomUUID();
  if (leads.has(id)) throw Object.assign(new Error("duplicate"), {code:"P2002"});
  leads.set(id, data);
  return { id };
} } };
process.env.NODE_ENV = "test";
process.env.GROQ_API_KEY = "mock";
delete process.env.ANTHROPIC_API_KEY;
const sent = [];
let mailFails = true;
Object.assign(process.env, { SMTP_HOST:"test.invalid", SMTP_PORT:"465", SMTP_USER:"test", SMTP_PASSWORD:"test" });
load("nodemailer").createTransport = () => ({sendMail: async mail => {
  if (mailFails && mail.attachments) throw Error("Simulated mail outage");
  sent.push(mail);
}});
const auditModule = load.resolve("../src/lib/websiteAudit.ts");
load(auditModule);
load.cache[auditModule].exports = {runWebsiteAudit:async () => ({
  finalUrl:"https://example.org", score:85, categories:[], topFixes:[], limitations:[],
})};
const quiz = load("../src/app/api/audit/route.ts").POST;
const { AUDIT_QUESTIONS } = load("../src/data/auditQuestions.ts");
const audit = load("../src/app/api/website-audit/route.ts").POST;
globalThis.fetch = async () => Response.json({choices:[{message:{content:"OK"}}]});
const contact = load("../src/app/api/contact/route.ts").POST;
const estimate = load("../src/app/api/estimate/route.ts").POST;
const chat = load("../src/app/api/chat/route.ts").POST;
const request = body => new NextRequest("https://example.org/api", {
  method:"POST", headers:{"x-forwarded-for": offline ? "192.0.2.1" : "192.0.2.2"}, body: body instanceof FormData ? body : JSON.stringify(body),
});
const email = "test@example.com";
const data = {name:"Test User", email, details:"Please build a business website.", phone:"+91 1234567890",
  requestId:crypto.randomUUID(), services:["Web Dev"], attribution:{utm_source:"test"}};
function form(file) {
  const body = new FormData();
  body.set("inquiry", JSON.stringify(data));
  if (file) body.set("attachment", new Blob([file]), "brief.pdf");
  return request(body);
}
async function test() {
  const quote = {email,type:"quote",requestId:crypto.randomUUID()};
  const input = {email,name:data.name,projectType:"Business Website",features:["WhatsApp"],
    scale:"MVP",timeline:"Standard 6–12 weeks",currency:"INR"};
  const messages = [{role:"user",content:"My email is " + email}];
  const quizData = {name:"<Tester>",email,answers:Object.fromEntries(
    AUDIT_QUESTIONS.map(q=>[q.key,q.options[0].value]))};
  offline = true;
  assert.equal((await quiz(request(quizData))).status,500);
  assert.equal((await contact(form())).status,503);
  assert.equal((await contact(request(quote))).status,503);
  assert.equal((await estimate(request(input))).status,503);
  assert.equal((await (await chat(request({messages}))).json()).metadata.leadSaved,false);
  assert.equal((await (await audit(request({email}))).json()).leadSaved,false);
  assert.equal(leads.size,0);
  // Chat and website audits have separate fallback mail when storage is down.
  assert.equal(sent.filter(m=>m.to==="hello@neoklyn.com" &&
    /Readiness quiz|Project estimate/.test(m.subject)).length,0);
  offline = false;
  assert.equal((await contact(form("invalid"))).status,400);
  assert.equal((await contact(form(new Uint8Array(5242881)))).status,400);
  assert.equal((await contact(request({...quote,email:"wrong"}))).status,400);
  const first = await (await contact(form())).json();
  assert.equal(leads.get(first.id).phone,data.phone);
  assert.equal(leads.get(first.id).metadata.attribution.utm_source,"test");
  assert.equal((await (await contact(form())).json()).id,first.id);
  assert.equal(leads.size,1);
  assert.equal((await contact(request(quote))).status,201);
  assert.equal((await contact(request(quote))).status,200);
  assert.equal(leads.size,2);
  assert.equal((await (await contact(form("%PDF-1.7"))).json()).briefSent,false);
  mailFails = false;
  assert.equal((await (await contact(form("%PDF-1.5"))).json()).briefSent,true);
  assert.equal(sent.find(mail => mail.attachments)?.attachments[0].content.toString(),"%PDF-1.5");
  assert.equal((await (await audit(request({email}))).json()).leadSaved,true);
  assert.equal((await (await chat(request({messages}))).json()).metadata.leadSaved,true);
  for (const currency of ["INR","AED","USD","GBP","SGD"]) {
    const result = await (await estimate(request({...input,currency}))).json();
    const price = result.estimate.estimated_budget_range;
    console.log(currency,price);
    assert.match(price, {INR:/^₹50,000/,AED:/^AED/,USD:/^\$600/,GBP:/^£/,SGD:/^(SGD|SG\$)/}[currency]);
  }
  assert.equal((await estimate(request({...input,currency:"BAD"}))).status,400);
  const estimateRows = [...leads.values()].filter(l=>l.source==="estimate_wizard");
  assert.equal(estimateRows.length,5);
  assert.ok(estimateRows.every(l=>l.metadata.nurture_ok===false));
  assert.equal([...leads.values()].find(l=>l.source==="website_audit").metadata.nurture_ok,false);
  const readiness = await (await quiz(request({...quizData,followUp:true}))).json();
  assert.equal(leads.get(readiness.id).metadata.nurture_version,"four-emails-v1");
  assert.ok(leads.get(readiness.id).metadata.nurture_opted_at);
  const owner = sent.filter(m=>m.to==="hello@neoklyn.com");
  const estimates = owner.filter(m=>m.subject.includes("(Project estimate)"));
  assert.equal(estimates.length,5);
  assert.ok(estimates.every(m=>m.replyTo===email && m.html.includes("status=INBOX") && m.html.includes("Budget")));
  const quizzes = owner.filter(m=>m.subject.includes("(Readiness quiz)"));
  assert.equal(quizzes.length,1);
  assert.ok(quizzes[0].html.includes("Readiness score: "+readiness.score));
  assert.ok(!quizzes[0].html.includes("<Tester>"));
  console.log("Lead capture and owner notification checks passed.");
}
// The rate limiter starts a cleanup timer.
test().then(() => process.exit(0), error => { console.error(error); process.exit(1); });
