import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin, isErrorResponse, handleApiError } from "@/lib/adminApi";
import {
  indiaDay,
  openStages,
  pipelineTotals,
  stages,
  type Stage,
} from "@/lib/pipeline";
import { z } from "zod";
import type { Prisma, LeadType } from "@prisma/client";

// GET /api/admin/leads — list with filters
export async function GET(req: NextRequest) {
  const session = await requireAdmin(["ADMIN", "EDITOR"]);
  if (isErrorResponse(session)) return session;

  try {
    const params = req.nextUrl.searchParams;
    const positive = (key: string, fallback: number, max: number) => {
      const n = Number(params.get(key));
      return Number.isSafeInteger(n) && n > 0 ? Math.min(n, max) : fallback;
    };
    const page = positive("page", 1, 1000000);
    const perPage = positive("perPage", 25, 100);
    const type = params.get("type");
    const status = params.get("status");
    const search = params.get("search")?.trim();
    const from = params.get("from");
    const to = params.get("to");

    const where: Prisma.LeadWhereInput = {};
    if (
      type &&
      [
        "CONTACT",
        "CONSULTATION",
        "NEWSLETTER",
        "AI_DEMO",
        "PDF_DOWNLOAD",
        "AUDIT_QUIZ",
      ].includes(type)
    ) {
      where.type = type as LeadType;
    }
    if (search) {
      where.OR = [
        { email: { contains: search, mode: "insensitive" } },
        { phone: { contains: search } },
        { salesOwner: { contains: search, mode: "insensitive" } },
        { name: { contains: search, mode: "insensitive" } },
        { company: { contains: search, mode: "insensitive" } },
      ];
    }
    if (
      (from && !z.iso.date().safeParse(from).success) ||
      (to && !z.iso.date().safeParse(to).success) ||
      (from && to && from > to)
    )
      return NextResponse.json(
        { error: "Invalid date range." },
        { status: 400 },
      );
    if (from || to)
      where.createdAt = {
        ...(from ? { gte: new Date(from + "T00:00:00+05:30") } : {}),
        ...(to ? { lte: new Date(to + "T23:59:59.999+05:30") } : {}),
      };

    const today = indiaDay();
    const due = {
      status: { in: openStages },
      nextFollowUp: { lte: new Date(today) },
    };
    const overdue = { ...due, nextFollowUp: { lt: new Date(today) } };
    const todayOnly = { ...due, nextFollowUp: { equals: new Date(today) } };
    // The approved QA submission remains visible in All and New.
    const inbox: Prisma.LeadWhereInput = {
      status: "NEW",
      type: { in: ["CONTACT", "CONSULTATION", "AI_DEMO", "AUDIT_QUIZ"] },
      OR: [
        { email: { not: "hello@neoklyn.com" } },
        { name: null },
        { name: { not: "NeoKlyn QA — please ignore" } },
      ],
    };
    if (params.get("alerts") === "1") {
      const [unread, todayCount, late] = await db.$transaction([
        db.lead.count({ where: inbox }),
        db.lead.count({ where: todayOnly }),
        db.lead.count({ where: overdue }),
      ], { isolationLevel: "RepeatableRead" });
      return NextResponse.json(
        { newLeads: unread, today: todayCount, overdue: late },
        { headers: { "Cache-Control": "private, no-store" } },
      );
    }
    const filtered = { ...where };
    if (status === "DUE") Object.assign(filtered, due);
    else if (status === "TODAY") Object.assign(filtered, todayOnly);
    else if (status === "OVERDUE") Object.assign(filtered, overdue);
    else if (status === "INBOX") filtered.AND = [inbox];
    else if (status === "OPEN") filtered.status = { in: openStages };
    else if (status && Object.hasOwn(stages, status))
      filtered.status = status as Stage;
    else if (status)
      return NextResponse.json({ error: "Invalid stage." }, { status: 400 });

    // Keep stage counts stable when switching tabs. Search and received-date filters apply to all totals.
    const totals = db.lead.groupBy({
      by: ["status", "currency"],
      where,
      _count: { _all: true },
      _sum: { dealValue: true },
    });
    const [leads, total, groups, dueCount, lateCount, inboxCount] = await db.$transaction(
      [
        db.lead.findMany({
          where: filtered,
          skip: (page - 1) * perPage,
          take: perPage,
          orderBy: [
            ...(status === "DUE" || status === "OVERDUE" ? [{ nextFollowUp: "asc" as const }] : []),
            { createdAt: "desc" },
            { id: "desc" },
          ],
        }),
        db.lead.count({ where: filtered }),
        totals,
        db.lead.count({ where: { ...where, ...due } }),
        db.lead.count({ where: { ...where, ...overdue } }),
        db.lead.count({ where: { AND: [where, inbox] } }),
      ],
      { isolationLevel: "RepeatableRead" },
    );
    return NextResponse.json({
      leads,
      summary: { ...pipelineTotals(groups), due: dueCount, overdue: lateCount, inbox: inboxCount, today },
      pagination: {
        page,
        perPage,
        total,
        totalPages: Math.ceil(total / perPage),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
