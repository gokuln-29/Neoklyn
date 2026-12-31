import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { handleApiError, isErrorResponse, requireAdmin, type AdminSession } from "@/lib/adminApi";
import { BillingError } from "@/lib/billing";

/** Money is for the owner only (ADMIN), and every refusal says what to do. */
export async function ownerOnly(fn: (session: AdminSession) => Promise<NextResponse>): Promise<NextResponse> {
  const session = await requireAdmin(["ADMIN"]);
  if (isErrorResponse(session)) return session;
  try {
    return await fn(session);
  } catch (error) {
    if (error instanceof BillingError) return NextResponse.json({ error: error.message }, { status: 409 });
    if (error instanceof ZodError) return NextResponse.json({ error: error.issues[0]?.message ?? "Check the form" }, { status: 400 });
    if (error instanceof SyntaxError) return NextResponse.json({ error: "Check the form" }, { status: 400 });
    return handleApiError(error);
  }
}
