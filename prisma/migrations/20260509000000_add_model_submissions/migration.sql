CREATE TABLE "ModelSubmission" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "targetModelId" TEXT,
    "submitterId" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'create',
    "reviewStatus" TEXT NOT NULL DEFAULT 'pending',
    "reviewNote" TEXT,
    "reviewedAt" DATETIME,
    "reviewedBy" TEXT,
    "archiveNumber" TEXT,
    "name" TEXT NOT NULL,
    "nameEn" TEXT,
    "brand" TEXT NOT NULL,
    "manufacturerId" TEXT,
    "scale" TEXT NOT NULL,
    "grade" TEXT NOT NULL,
    "series" TEXT NOT NULL,
    "releaseYear" INTEGER NOT NULL,
    "releaseMonth" INTEGER,
    "releasePrice" INTEGER,
    "productCode" TEXT,
    "originalPriceJPY" INTEGER,
    "originalPriceCNY" INTEGER,
    "currentPriceMinCNY" INTEGER,
    "currentPriceMaxCNY" INTEGER,
    "reprintPlan" TEXT,
    "reprintDate" TEXT,
    "reprintPriceJPY" INTEGER,
    "boxDimensions" TEXT,
    "ageRating" TEXT,
    "requiresBattery" BOOLEAN NOT NULL DEFAULT false,
    "piecesCount" INTEGER,
    "runnerCount" INTEGER,
    "height" TEXT,
    "weight" TEXT,
    "material" TEXT,
    "paintDifficulty" TEXT,
    "customizationLevel" TEXT,
    "assemblyDifficulty" TEXT,
    "distributionType" TEXT,
    "rarity" TEXT,
    "markingType" TEXT,
    "instructionManual" TEXT,
    "partsListUrl" TEXT,
    "boxArtUrl" TEXT,
    "description" TEXT,
    "specifications" TEXT,
    "status" TEXT NOT NULL DEFAULT 'released',
    "tags" TEXT,
    "images" TEXT,
    "thumbnail" TEXT,
    "changeReason" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

CREATE INDEX "ModelSubmission_submitterId_idx" ON "ModelSubmission"("submitterId");
CREATE INDEX "ModelSubmission_targetModelId_idx" ON "ModelSubmission"("targetModelId");
CREATE INDEX "ModelSubmission_reviewStatus_idx" ON "ModelSubmission"("reviewStatus");

PRAGMA foreign_keys=OFF;
PRAGMA defer_foreign_keys=ON;

CREATE TABLE "new_ModelSubmission" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "targetModelId" TEXT,
    "submitterId" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'create',
    "reviewStatus" TEXT NOT NULL DEFAULT 'pending',
    "reviewNote" TEXT,
    "reviewedAt" DATETIME,
    "reviewedBy" TEXT,
    "archiveNumber" TEXT,
    "name" TEXT NOT NULL,
    "nameEn" TEXT,
    "brand" TEXT NOT NULL,
    "manufacturerId" TEXT,
    "scale" TEXT NOT NULL,
    "grade" TEXT NOT NULL,
    "series" TEXT NOT NULL,
    "releaseYear" INTEGER NOT NULL,
    "releaseMonth" INTEGER,
    "releasePrice" INTEGER,
    "productCode" TEXT,
    "originalPriceJPY" INTEGER,
    "originalPriceCNY" INTEGER,
    "currentPriceMinCNY" INTEGER,
    "currentPriceMaxCNY" INTEGER,
    "reprintPlan" TEXT,
    "reprintDate" TEXT,
    "reprintPriceJPY" INTEGER,
    "boxDimensions" TEXT,
    "ageRating" TEXT,
    "requiresBattery" BOOLEAN NOT NULL DEFAULT false,
    "piecesCount" INTEGER,
    "runnerCount" INTEGER,
    "height" TEXT,
    "weight" TEXT,
    "material" TEXT,
    "paintDifficulty" TEXT,
    "customizationLevel" TEXT,
    "assemblyDifficulty" TEXT,
    "distributionType" TEXT,
    "rarity" TEXT,
    "markingType" TEXT,
    "instructionManual" TEXT,
    "partsListUrl" TEXT,
    "boxArtUrl" TEXT,
    "description" TEXT,
    "specifications" TEXT,
    "status" TEXT NOT NULL DEFAULT 'released',
    "tags" TEXT,
    "images" TEXT,
    "thumbnail" TEXT,
    "changeReason" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ModelSubmission_targetModelId_fkey" FOREIGN KEY ("targetModelId") REFERENCES "Model" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "ModelSubmission_submitterId_fkey" FOREIGN KEY ("submitterId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO "new_ModelSubmission" (
    "id","targetModelId","submitterId","type","reviewStatus","reviewNote","reviewedAt","reviewedBy",
    "archiveNumber","name","nameEn","brand","manufacturerId","scale","grade","series","releaseYear",
    "releaseMonth","releasePrice","productCode","originalPriceJPY","originalPriceCNY","currentPriceMinCNY",
    "currentPriceMaxCNY","reprintPlan","reprintDate","reprintPriceJPY","boxDimensions","ageRating",
    "requiresBattery","piecesCount","runnerCount","height","weight","material","paintDifficulty",
    "customizationLevel","assemblyDifficulty","distributionType","rarity","markingType","instructionManual",
    "partsListUrl","boxArtUrl","description","specifications","status","tags","images","thumbnail",
    "changeReason","createdAt","updatedAt"
)
SELECT
    "id","targetModelId","submitterId","type","reviewStatus","reviewNote","reviewedAt","reviewedBy",
    "archiveNumber","name","nameEn","brand","manufacturerId","scale","grade","series","releaseYear",
    "releaseMonth","releasePrice","productCode","originalPriceJPY","originalPriceCNY","currentPriceMinCNY",
    "currentPriceMaxCNY","reprintPlan","reprintDate","reprintPriceJPY","boxDimensions","ageRating",
    "requiresBattery","piecesCount","runnerCount","height","weight","material","paintDifficulty",
    "customizationLevel","assemblyDifficulty","distributionType","rarity","markingType","instructionManual",
    "partsListUrl","boxArtUrl","description","specifications","status","tags","images","thumbnail",
    "changeReason","createdAt","updatedAt"
FROM "ModelSubmission";

DROP TABLE "ModelSubmission";
ALTER TABLE "new_ModelSubmission" RENAME TO "ModelSubmission";

CREATE INDEX "ModelSubmission_submitterId_idx" ON "ModelSubmission"("submitterId");
CREATE INDEX "ModelSubmission_targetModelId_idx" ON "ModelSubmission"("targetModelId");
CREATE INDEX "ModelSubmission_reviewStatus_idx" ON "ModelSubmission"("reviewStatus");

PRAGMA defer_foreign_keys=OFF;
PRAGMA foreign_keys=ON;
