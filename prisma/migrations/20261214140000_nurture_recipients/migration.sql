BEGIN;
CREATE TABLE "nurture_recipients" (
  "addressKey" TEXT PRIMARY KEY,
  "leadId" TEXT,
  "stoppedAt" TIMESTAMP(3),
  "attempted" INTEGER NOT NULL DEFAULT 0,
  "sent" INTEGER NOT NULL DEFAULT 0,
  "lastAttempt" TIMESTAMP(3)
);
COMMIT;
