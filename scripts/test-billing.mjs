// node --import tsx scripts/test-billing.mjs
// The money book's rules, against PostgreSQL in memory with the real migrations.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { Duplex } from "node:stream";
import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import pg from "pg";
const load = createRequire(import.meta.url);
const sql = new PGlite();
const migrations = readdirSync("prisma/migrations")
  .filter((n) => /^\d/.test(n))
  .sort();
for (const dir of migrations) {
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
const b = load("../src/lib/billing.ts");
const { indiaDay } = load("../src/lib/pipeline.ts");
const today = indiaDay();
const uuid = () => crypto.randomUUID();
const refuses = (p, re) => assert.rejects(p, (e) => re.test(e.message) || assert.fail(e.message));
const customer = (over = {}) =>
  b.customerSchema.parse({ businessName: "Meena", product: "WHATSAPP_CRM", plan: "Starter", fee: "999", gstPercent: 18, status: "ACTIVE", nextChargeOn: "2026-01-31", ...over });
const add = (id, input) => b.addEntry(id, b.entrySchema.parse({ requestId: uuid(), date: today, method: "UPI", ...input }), "owner");
const state = async (id) => (await b.customerWithEntries(id)).customer;

try {
  // Rupees
  for (const [text, paise] of [["999", 99900], ["1,499.5", 149950], ["₹ 0.05", 5], ["1.999", null], ["-5", null], ["1e3", null], ["", null]])
    assert.equal(b.toPaise(text), paise, text);

  // The 31st comes back after a short month, and the year turns
  assert.equal(b.nextMonth("2026-01-31", 31), "2026-02-28");
  assert.equal(b.nextMonth("2026-02-28", 31), "2026-03-31");
  assert.equal(b.nextMonth("2026-12-15", 15), "2027-01-15");

  // Forms
  const bad = (over, re) => assert.match(b.customerSchema.safeParse({ ...customer(), fee: "1", ...over }).error.issues[0].message, re);
  bad({ status: "TRIAL" }, /trial ends/);
  bad({ nextChargeOn: null }, /next charge/);
  bad({ nextChargeOn: "2026-02-31" }, /doesn't exist/);
  bad({ gstin: "123" }, /GST number/);
  assert.equal(b.entrySchema.safeParse({ kind: "PAYMENT", requestId: uuid(), amount: "0", date: today, method: "UPI" }).success, false);

  const { id } = await db.billingCustomer.create({ data: b.customerData(customer()) });
  assert.equal((await state(id)).chargeDue, true);

  // A month: price plus GST, once, and the date moves on
  await add(id, { kind: "MONTH", periodStart: "2026-01-31" });
  assert.equal((await state(id)).balancePaise, -117882);
  assert.equal((await state(id)).nextChargeOn, "2026-02-28");
  await refuses(add(id, { kind: "MONTH", periodStart: "2026-01-31" }), /already charged/);

  // A payment, sent twice by a double tap, counts once; the same UPI number is refused
  const twice = { kind: "PAYMENT", requestId: uuid(), amount: "1200", reference: "UPI-1" };
  const first = await add(id, twice);
  assert.equal((await add(id, twice)).id, first.id);
  assert.equal((await state(id)).balancePaise, 2118);
  await refuses(add(id, { kind: "PAYMENT", amount: "5", reference: "upi-1" }), /already saved/);
  await refuses(add(id, { kind: "PAYMENT", amount: "5", date: "2999-01-01" }), /future/);

  // Only what is in the wallet can be given back
  await refuses(add(id, { kind: "REFUND", amount: "21.19" }), /only give back/);
  await add(id, { kind: "REFUND", amount: "21.18" });
  assert.equal((await state(id)).balancePaise, 0);

  // Voiding keeps the entry, and the voided month can be charged again
  const month = (await b.customerWithEntries(id)).entries.find((e) => e.periodStart);
  await b.voidEntry(id, month.id, "wrong plan");
  await refuses(b.voidEntry(id, month.id, "again"), /already voided/);
  assert.equal((await state(id)).nextChargeOn, "2026-01-31");
  assert.equal((await state(id)).balancePaise, 117882);
  await add(id, { kind: "MONTH", periodStart: "2026-01-31" });
  assert.equal((await b.customerWithEntries(id)).entries.length, 4);
  await b.voidEntry(id, first.id, "bounced");
  await add(id, { kind: "PAYMENT", amount: "1200", reference: "UPI-1" });

  // An edit keeps the day of the month; money records can't be deleted
  await b.updateCustomer(id, customer({ nextChargeOn: "2026-02-28", fee: "2499", plan: "Growth" }));
  assert.equal((await db.billingCustomer.findUnique({ where: { id } })).billingDay, 31);
  await refuses(b.deleteCustomer(id), /Closed/);
  await assert.rejects(db.billingCustomer.delete({ where: { id } }));

  // Another customer's entry can't be reached, trials aren't charged, totals add up
  const other = await db.billingCustomer.create({ data: b.customerData(customer({ businessName: "Ravi", status: "TRIAL", trialEndsOn: today })) });
  await refuses(b.voidEntry(other.id, first.id, "not mine"), /not found/);
  await refuses(add(other.id, { kind: "MONTH", periodStart: "2026-01-31" }), /Active/);
  await add(other.id, { kind: "CHARGE", amount: "500" });
  const { totals } = await b.overview();
  assert.deepEqual(totals, { receivedPaise: 117882, owedPaise: 50000, advancePaise: 0, monthlyPaise: 249900 });
  const empty = await db.billingCustomer.create({ data: b.customerData(customer()) });
  await b.deleteCustomer(empty.id);

  // The database itself refuses broken money
  const raw = { customerId: id, kind: "PAYMENT", entryDate: new Date(), createdBy: "x" };
  await assert.rejects(db.billingEntry.create({ data: { ...raw, requestId: uuid(), amountPaise: -5 } }));
  await assert.rejects(db.billingEntry.create({ data: { ...raw, requestId: uuid(), amountPaise: 5, voidedAt: new Date() } }));
  console.log("Billing checks passed");
} finally {
  await db.$disconnect();
  await sql.close();
}
