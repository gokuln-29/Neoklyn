import { NextRequest, NextResponse } from "next/server";
import { logAudit } from "@/lib/audit";
import { addEntry, entrySchema } from "@/lib/billing";
import { ownerOnly } from "@/lib/billingApi";

// POST: charge the month that is due, or record a charge, a payment or a refund
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return ownerOnly(async (session) => {
    const { id } = await params;
    const entry = await addEntry(id, entrySchema.parse(await req.json()), session.userId);
    await logAudit({ userId: session.userId, action: "CREATE", entity: "BillingEntry", entityId: entry.id, metadata: { kind: entry.kind, amountPaise: entry.amountPaise } });
    return NextResponse.json({ id: entry.id }, { status: 201 });
  });
}
