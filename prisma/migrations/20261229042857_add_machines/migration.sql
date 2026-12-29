-- Les recettes viennent du jeu : on les vide, puis `npx prisma db seed` les remet avec leur machine.
-- Si une usine utilise déjà une recette, la clé étrangère bloque et rien n'est supprimé.
DELETE FROM "Recipe";

-- CreateTable
CREATE TABLE "Machine" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "imageUrl" TEXT,

    CONSTRAINT "Machine_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "Recipe" ADD COLUMN "machineId" TEXT NOT NULL,
ADD COLUMN "power" DOUBLE PRECISION NOT NULL;

-- CreateTable
CREATE TABLE "MachineGroup" (
    "id" TEXT NOT NULL,
    "productionLineId" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "clockSpeed" DOUBLE PRECISION NOT NULL DEFAULT 100,

    CONSTRAINT "MachineGroup_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Recipe_machineId_idx" ON "Recipe"("machineId");

-- CreateIndex
CREATE INDEX "MachineGroup_productionLineId_idx" ON "MachineGroup"("productionLineId");

-- AddForeignKey
ALTER TABLE "Recipe" ADD CONSTRAINT "Recipe_machineId_fkey" FOREIGN KEY ("machineId") REFERENCES "Machine"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MachineGroup" ADD CONSTRAINT "MachineGroup_productionLineId_fkey" FOREIGN KEY ("productionLineId") REFERENCES "ProductionLine"("id") ON DELETE CASCADE ON UPDATE CASCADE;
