import { NextRequest, NextResponse } from "next/server";
import { logAudit } from "@/lib/audit";
import { voidEntry, voidSchema } from "@/lib/billing";
import { ownerOnly } from "@/lib/billingApi";

// PATCH: void an entry. Entries are never edited or deleted.
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string; entryId: string }> }) {
  return ownerOnly(async (session) => {
    const { id, entryId } = await params;
    const { reason } = voidSchema.parse(await req.json());
    const entry = await voidEntry(id, entryId, reason);
    await logAudit({ userId: session.userId, action: "VOID", entity: "BillingEntry", entityId: entryId, metadata: { reason, amountPaise: entry.amountPaise } });
    return NextResponse.json({ success: true });
  });
}
