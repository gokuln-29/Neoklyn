export const stages = {
  NEW: "New",
  CONTACTED: "Contacted",
  QUALIFIED: "Qualified",
  BOOKED: "Meeting booked",
  PROPOSAL: "Proposal sent",
  NEGOTIATION: "Negotiation",
  NURTURING: "Nurturing",
  WON: "Won",
  LOST: "Lost",
  CLOSED: "Closed · unclassified",
} as const;
export type Stage = keyof typeof stages;
export const stageKeys = Object.keys(stages) as Stage[];
export const currencies = ["INR", "AED", "USD", "GBP", "SGD"] as const;
export const isClosed = (s: Stage) =>
  s === "CLOSED" || s === "WON" || s === "LOST";
export const openStages = stageKeys.filter((s) => !isClosed(s));
export function indiaDay(now = new Date()) {
  return new Date(now.getTime() + 330 * 60000).toISOString().slice(0, 10);
}

type Group = {
  status: Stage;
  currency: string | null;
  _count: { _all: number };
  _sum: { dealValue: { toString(): string } | null };
};

export function pipelineTotals(groups: Group[]) {
  const counts = Object.fromEntries(stageKeys.map((s) => [s, 0])) as Record<
    Stage,
    number
  >;
  const amounts: Record<string, { open: bigint; won: bigint }> = {};
  for (const row of groups) {
    counts[row.status] += row._count._all;
    if (
      !row.currency ||
      !row._sum.dealValue ||
      (isClosed(row.status) && row.status !== "WON")
    )
      continue;
    const [whole, fraction = ""] = row._sum.dealValue.toString().split(".");
    const cents = BigInt(whole) * BigInt(100) + BigInt(fraction.padEnd(2, "0"));
    const bucket = (amounts[row.currency] ??= {
      open: BigInt(0),
      won: BigInt(0),
    });
    bucket[row.status === "WON" ? "won" : "open"] += cents;
  }
  const decimal = (v: bigint) =>
    v / BigInt(100) + "." + String(v % BigInt(100)).padStart(2, "0");
  return {
    counts,
    open: openStages.reduce((n, s) => n + counts[s], 0),
    amounts: currencies.flatMap((code) =>
      amounts[code]
        ? [
            {
              code,
              open: decimal(amounts[code].open),
              won: decimal(amounts[code].won),
            },
          ]
        : [],
    ),
  };
}
export type Summary = ReturnType<typeof pipelineTotals> & {
  due: number;
  overdue: number;
  inbox: number;
  today: string;
};
