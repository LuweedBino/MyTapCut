-- CreateTable
CREATE TABLE "Creator" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Creator_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VaultItem" (
    "id" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "contentType" TEXT NOT NULL DEFAULT 'application/octet-stream',
    "size" INTEGER NOT NULL DEFAULT 0,
    "kind" TEXT NOT NULL DEFAULT 'other',
    "source" TEXT NOT NULL DEFAULT 'upload',
    "folderId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VaultItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VaultFolder" (
    "id" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VaultFolder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PhoneShoot" (
    "id" TEXT NOT NULL,
    "creatorId" TEXT NOT NULL,
    "scenes" JSONB NOT NULL DEFAULT '[]',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PhoneShoot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PhoneTake" (
    "id" TEXT NOT NULL,
    "shootId" TEXT NOT NULL,
    "scene" INTEGER NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'clip',
    "meta" JSONB,
    "vaultItemId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PhoneTake_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Creator_email_key" ON "Creator"("email");
CREATE UNIQUE INDEX "VaultItem_key_key" ON "VaultItem"("key");
CREATE INDEX "VaultItem_creatorId_createdAt_idx" ON "VaultItem"("creatorId", "createdAt");
CREATE INDEX "VaultItem_folderId_idx" ON "VaultItem"("folderId");
CREATE INDEX "VaultFolder_creatorId_idx" ON "VaultFolder"("creatorId");
CREATE INDEX "PhoneShoot_creatorId_idx" ON "PhoneShoot"("creatorId");
CREATE INDEX "PhoneTake_shootId_idx" ON "PhoneTake"("shootId");

-- AddForeignKey
ALTER TABLE "VaultItem" ADD CONSTRAINT "VaultItem_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "Creator"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VaultItem" ADD CONSTRAINT "VaultItem_folderId_fkey" FOREIGN KEY ("folderId") REFERENCES "VaultFolder"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "VaultFolder" ADD CONSTRAINT "VaultFolder_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "Creator"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PhoneShoot" ADD CONSTRAINT "PhoneShoot_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "Creator"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PhoneTake" ADD CONSTRAINT "PhoneTake_shootId_fkey" FOREIGN KEY ("shootId") REFERENCES "PhoneShoot"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PhoneTake" ADD CONSTRAINT "PhoneTake_vaultItemId_fkey" FOREIGN KEY ("vaultItemId") REFERENCES "VaultItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;
