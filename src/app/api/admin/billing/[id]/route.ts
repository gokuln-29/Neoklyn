import { NextRequest, NextResponse } from "next/server";
import { logAudit } from "@/lib/audit";
import { customerSchema, customerWithEntries, deleteCustomer, updateCustomer } from "@/lib/billing";
import { ownerOnly } from "@/lib/billingApi";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  return ownerOnly(async () => {
    const found = await customerWithEntries((await params).id);
    return found ? NextResponse.json(found) : NextResponse.json({ error: "Customer not found" }, { status: 404 });
  });
}

// PUT: the form always sends every field
export async function PUT(req: NextRequest, { params }: Params) {
  return ownerOnly(async (session) => {
    const { id } = await params;
    const c = await updateCustomer(id, customerSchema.parse(await req.json()));
    await logAudit({ userId: session.userId, action: "UPDATE", entity: "BillingCustomer", entityId: id, metadata: { status: c.status, plan: c.plan, feePaise: c.feePaise } });
    return NextResponse.json({ id });
  });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  return ownerOnly(async (session) => {
    const { id } = await params;
    await deleteCustomer(id);
    await logAudit({ userId: session.userId, action: "DELETE", entity: "BillingCustomer", entityId: id });
    return NextResponse.json({ success: true });
  });
}
