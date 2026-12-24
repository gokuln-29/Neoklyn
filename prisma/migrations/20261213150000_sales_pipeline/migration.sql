-- Existing CLOSED records are deliberately left unclassified.
BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TYPE "LeadStatus" ADD VALUE 'PROPOSAL';
ALTER TYPE "LeadStatus" ADD VALUE 'NEGOTIATION';
ALTER TYPE "LeadStatus" ADD VALUE 'WON';
ALTER TYPE "LeadStatus" ADD VALUE 'LOST';
ALTER TABLE "leads"
    ADD COLUMN "dealValue" DECIMAL(14,2),
    ADD COLUMN "currency" VARCHAR(3),
    ADD COLUMN "salesOwner" TEXT,
    ADD COLUMN "nextFollowUp" DATE,
    ADD COLUMN "expectedClose" DATE,
    ADD COLUMN "proposalSentAt" TIMESTAMP(3),
    ADD COLUMN "closedAt" TIMESTAMP(3),
    ADD COLUMN "lostReason" TEXT,
    ADD COLUMN "salesNotes" TEXT,
    ADD CONSTRAINT "leads_amount_currency" CHECK (
      ("dealValue" IS NULL AND "currency" IS NULL) OR
      ("dealValue" IS NOT NULL AND "dealValue" > 0 AND "currency" IS NOT NULL
       AND "currency" IN ('INR','AED','USD','GBP','SGD'))
    );
CREATE INDEX "leads_nextFollowUp_idx" ON "leads"("nextFollowUp");
COMMIT;
