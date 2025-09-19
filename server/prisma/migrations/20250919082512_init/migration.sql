-- CreateTable
CREATE TABLE "Shop" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "domain" TEXT NOT NULL,
    "accessToken" TEXT,
    "installedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "uninstalledAt" DATETIME,
    "timezone" TEXT
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shopId" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "isOnline" BOOLEAN NOT NULL,
    "scope" TEXT,
    "accessToken" TEXT,
    "expiresAt" DATETIME,
    CONSTRAINT "Session_shopId_fkey" FOREIGN KEY ("shopId") REFERENCES "Shop" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "WebhookDelivery" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shopId" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "deliveryId" TEXT NOT NULL,
    "processed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "AppConfig" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shopId" TEXT NOT NULL,
    "locationId" TEXT,
    "excludeOOS" BOOLEAN NOT NULL DEFAULT true,
    "rulesJson" TEXT,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "AppConfig_shopId_fkey" FOREIGN KEY ("shopId") REFERENCES "Shop" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ProductCache" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shopId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "handle" TEXT NOT NULL,
    "vendor" TEXT,
    "tags" TEXT,
    "image" TEXT,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ProductCache_shopId_fkey" FOREIGN KEY ("shopId") REFERENCES "Shop" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "VariantCache" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shopId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "variantId" TEXT NOT NULL,
    "sku" TEXT,
    "barcode" TEXT,
    "price" REAL,
    "compareAtPrice" REAL,
    "inventoryItemId" TEXT,
    "inventoryQty" INTEGER,
    "image" TEXT,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "VariantCache_shopId_fkey" FOREIGN KEY ("shopId") REFERENCES "Shop" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "FeedRun" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "shopId" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "rows" INTEGER NOT NULL,
    "excluded" INTEGER NOT NULL,
    "warnings" INTEGER NOT NULL,
    "url" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FeedRun_shopId_fkey" FOREIGN KEY ("shopId") REFERENCES "Shop" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Shop_domain_key" ON "Shop"("domain");

-- CreateIndex
CREATE INDEX "Session_shopId_idx" ON "Session"("shopId");

-- CreateIndex
CREATE UNIQUE INDEX "WebhookDelivery_deliveryId_key" ON "WebhookDelivery"("deliveryId");

-- CreateIndex
CREATE INDEX "WebhookDelivery_shopId_topic_createdAt_idx" ON "WebhookDelivery"("shopId", "topic", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "AppConfig_shopId_key" ON "AppConfig"("shopId");

-- CreateIndex
CREATE INDEX "ProductCache_shopId_handle_idx" ON "ProductCache"("shopId", "handle");

-- CreateIndex
CREATE UNIQUE INDEX "ProductCache_shopId_productId_key" ON "ProductCache"("shopId", "productId");

-- CreateIndex
CREATE INDEX "VariantCache_shopId_productId_idx" ON "VariantCache"("shopId", "productId");

-- CreateIndex
CREATE UNIQUE INDEX "VariantCache_shopId_variantId_key" ON "VariantCache"("shopId", "variantId");

-- CreateIndex
CREATE INDEX "FeedRun_shopId_channel_createdAt_idx" ON "FeedRun"("shopId", "channel", "createdAt");
