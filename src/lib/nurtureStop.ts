import { createHash } from "node:crypto";
import type { Prisma } from "@prisma/client";

export function addressKey(email: string) {
  return createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
}

export async function stopNurture(tx: Prisma.TransactionClient, email: string) {
  const key = addressKey(email);
  const stoppedAt = new Date();
  await tx.nurtureRecipient.upsert({
    where: { addressKey: key },
    create: { addressKey: key, stoppedAt },
    update: { stoppedAt },
  });
}
