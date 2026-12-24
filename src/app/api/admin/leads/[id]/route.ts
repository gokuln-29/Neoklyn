import { stopNurture } from "@/lib/nurtureStop";
import { salesEvent, sendSalesEvent } from "@/lib/ga4Sales";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin, isErrorResponse, handleApiError } from "@/lib/adminApi";
import { dealInput, dealChanges } from "@/lib/pipelineUpdate";
import { logAudit } from "@/lib/audit";

type Params = { params: Promise<{ id: string }> };

// PATCH /api/admin/leads/[id] — edit deal with optimistic concurrency
export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await requireAdmin(["ADMIN", "EDITOR"]);
  if (isErrorResponse(session)) return session;

  try {
    const { id } = await params;
    const parsed = dealInput.safeParse(await req.json().catch(() => null));
    if (!parsed.success)
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 },
      );
    const input = parsed.data;
    const previous = await db.lead.findUnique({
      where: { id },
      select: { email: true, metadata: true, source: true, updatedAt: true, status: true, closedAt: true, proposalSentAt: true },
    });
    if (!previous)
      return NextResponse.json(
        { error: "Lead no longer exists." },
        { status: 404 },
      );
    if (input.status === "CLOSED" && previous.status !== "CLOSED")
      return NextResponse.json(
        { error: "Choose Won or Lost for a new outcome." },
        { status: 400 },
      );
    const data = dealChanges(previous, input);
    const event = salesEvent(previous, data);
    // Claim the milestone in the same transaction as the version-checked edit.
    // Audit history survives reopening a deal and edits to nurture metadata.
    const result = await db.$transaction(async (tx) => {
      const changed = await tx.lead.updateMany({
        where: { id, updatedAt: new Date(input.updatedAt) },
        data: { ...data, updatedAt: new Date(Math.max(Date.now(), previous.updatedAt.getTime() + 1)) },
      });
      if (!changed.count) return null;
      if (data.status !== "NEW" && data.status !== "NURTURING") {
        await stopNurture(tx, previous.email);
      }
      const attempted = event && await tx.auditLog.findFirst({
        where: {
          entity: "Lead", entityId: id, action: "UPDATE",
          metadata: { path: ["ga4Event"], equals: event.events[0].name },
        },
        select: { id: true },
      });
      const pending = attempted ? undefined : event;
      await tx.auditLog.create({
        data: {
          userId: session.userId, action: "UPDATE", entity: "Lead", entityId: id,
          metadata: {
            from: previous.status, status: data.status,
            dealValue: data.dealValue, currency: data.currency,
            ...(pending ? { ga4Event: pending.events[0].name } : {}),
          },
        },
      });
      return { pending };
    });
    if (!result)
      return NextResponse.json(
        { error: "This lead changed. Close and reopen it before saving." },
        { status: 409 },
      );

    const ga4Received = result.pending ? await sendSalesEvent(result.pending) : undefined;
    return NextResponse.json({ success: true, ga4Received });
  } catch (error) {
    return handleApiError(error);
  }
}

// DELETE /api/admin/leads/[id]
export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await requireAdmin(["ADMIN", "EDITOR"]);
  if (isErrorResponse(session)) return session;

  try {
    const { id } = await params;
    await db.lead.delete({ where: { id } });

    await logAudit({
      userId: session.userId,
      action: "DELETE",
      entity: "Lead",
      entityId: id,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
