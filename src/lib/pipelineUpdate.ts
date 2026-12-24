import { z } from "zod";
import { currencies, isClosed, stages, type Stage } from "./pipeline";

const optionalText = (n: number) =>
  z
    .string()
    .trim()
    .max(n)
    .transform((v) => v || null);
const date = z
  .union([z.iso.date(), z.literal("")])
  .transform((v) => (v ? new Date(v + "T00:00:00Z") : null));
export const dealInput = z
  .strictObject({
    updatedAt: z.iso.datetime(),
    status: z.enum(Object.keys(stages) as [Stage, ...Stage[]]),
    currency: z.enum(currencies),
    dealValue: z
      .string()
      .trim()
      .regex(
        /^(?:[0-9]{1,12}(?:\.[0-9]{1,2})?)?$/,
        "Enter a positive amount with up to two decimals.",
      )
      .refine((v) => !v || Number(v) > 0, "Deal value must be positive."),
    salesOwner: optionalText(100),
    salesNotes: optionalText(4000),
    lostReason: optionalText(500),
    nextFollowUp: date,
    expectedClose: date,
  })
  .superRefine((value, ctx) => {
    if (value.status === "WON" && !value.dealValue)
      ctx.addIssue({
        code: "custom",
        message: "Enter the agreed deal value before marking it won.",
      });
    if (value.status === "LOST" && !value.lostReason)
      ctx.addIssue({
        code: "custom",
        message: "Enter the reason this deal was lost.",
      });
  });

export function dealChanges(
  previous: {
    status: Stage;
    proposalSentAt: Date | null;
    closedAt: Date | null;
  },
  input: z.infer<typeof dealInput>,
  now = new Date(),
) {
  const { status, dealValue, currency, salesOwner, salesNotes } = input;
  const final = isClosed(status);
  return {
    status,
    salesOwner,
    salesNotes,
    dealValue: dealValue || null,
    currency: dealValue ? currency : null,
    nextFollowUp: final ? null : input.nextFollowUp,
    expectedClose: final ? null : input.expectedClose,
    lostReason: status === "LOST" ? input.lostReason : null,
    proposalSentAt:
      status === "PROPOSAL" && previous.status !== status
        ? now
        : previous.proposalSentAt,
    closedAt: !final
      ? null
      : previous.status === status
        ? previous.closedAt
        : now,
  };
}
