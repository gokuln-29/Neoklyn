import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { logAudit } from "@/lib/audit";
import { customerData, customerSchema, overview } from "@/lib/billing";
import { ownerOnly } from "@/lib/billingApi";

// GET /api/admin/billing: every customer with their balance, and the totals
export async function GET() {
  return ownerOnly(async () => NextResponse.json(await overview()));
}

// POST /api/admin/billing: add a customer
export async function POST(req: NextRequest) {
  return ownerOnly(async (session) => {
    const customer = await db.billingCustomer.create({ data: customerData(customerSchema.parse(await req.json())) });
    await logAudit({ userId: session.userId, action: "CREATE", entity: "BillingCustomer", entityId: customer.id });
    return NextResponse.json({ id: customer.id }, { status: 201 });
  });
}
