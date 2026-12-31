-- CreateEnum
CREATE TYPE "BillingProduct" AS ENUM ('WHATSAPP_CRM', 'SHOP_CRM', 'OTHER');

-- CreateEnum
CREATE TYPE "BillingStatus" AS ENUM ('TRIAL', 'ACTIVE', 'PAUSED', 'CLOSED');

-- CreateEnum
CREATE TYPE "BillingEntryKind" AS ENUM ('CHARGE', 'PAYMENT', 'REFUND');

-- CreateEnum
CREATE TYPE "BillingMethod" AS ENUM ('UPI', 'BANK', 'CASH', 'RAZORPAY', 'OTHER');

-- CreateTable
CREATE TABLE "billing_customers" (
    "id" TEXT NOT NULL,
    "businessName" TEXT NOT NULL,
    "contactName" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "gstin" TEXT,
    "product" "BillingProduct" NOT NULL,
    "plan" TEXT NOT NULL,
    "feePaise" INTEGER NOT NULL,
    "gstPercent" INTEGER NOT NULL DEFAULT 0,
    "status" "BillingStatus" NOT NULL DEFAULT 'TRIAL',
    "trialEndsOn" DATE,
    "billingDay" INTEGER NOT NULL DEFAULT 1,
    "nextChargeOn" DATE,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "billing_customers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "billing_entries" (
    "id" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "kind" "BillingEntryKind" NOT NULL,
    "amountPaise" INTEGER NOT NULL,
    "gstPaise" INTEGER NOT NULL DEFAULT 0,
    "entryDate" DATE NOT NULL,
    "periodStart" DATE,
    "method" "BillingMethod",
    "reference" TEXT,
    "note" TEXT,
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "voidedAt" TIMESTAMP(3),
    "voidReason" TEXT,

    CONSTRAINT "billing_entries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "billing_customers_status_idx" ON "billing_customers"("status");

-- CreateIndex
CREATE UNIQUE INDEX "billing_entries_requestId_key" ON "billing_entries"("requestId");

-- CreateIndex
CREATE INDEX "billing_entries_customerId_entryDate_idx" ON "billing_entries"("customerId", "entryDate");

-- AddForeignKey
ALTER TABLE "billing_entries" ADD CONSTRAINT "billing_entries_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "billing_customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Rules the app must not be able to break
ALTER TABLE "billing_customers"
    ADD CONSTRAINT "billing_customers_amounts" CHECK ("feePaise" >= 0 AND "gstPercent" BETWEEN 0 AND 28 AND "billingDay" BETWEEN 1 AND 31);
ALTER TABLE "billing_entries"
    ADD CONSTRAINT "billing_entries_amounts" CHECK ("amountPaise" > 0 AND "gstPaise" >= 0 AND "gstPaise" < "amountPaise"),
    ADD CONSTRAINT "billing_entries_void" CHECK (("voidedAt" IS NULL) = ("voidReason" IS NULL));
-- One live charge per month, and one live payment per UPI or bank reference
CREATE UNIQUE INDEX "billing_entries_one_charge_a_period" ON "billing_entries"("customerId", "periodStart") WHERE "kind" = 'CHARGE' AND "voidedAt" IS NULL AND "periodStart" IS NOT NULL;
CREATE UNIQUE INDEX "billing_entries_one_payment_a_reference" ON "billing_entries"("method", lower("reference")) WHERE "kind" = 'PAYMENT' AND "voidedAt" IS NULL AND "reference" IS NOT NULL;
