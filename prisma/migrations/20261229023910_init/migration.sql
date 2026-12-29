-- CreateEnum
CREATE TYPE "TypeObjet" AS ENUM ('MINERAI', 'LINGOT', 'PRODUIT');

-- CreateEnum
CREATE TYPE "Sens" AS ENUM ('ENTREE', 'SORTIE');

-- CreateTable
CREATE TABLE "Objet" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "imageUrl" TEXT,
    "type" "TypeObjet" NOT NULL,

    CONSTRAINT "Objet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Recette" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,

    CONSTRAINT "Recette_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecetteObjet" (
    "recetteId" TEXT NOT NULL,
    "objetId" TEXT NOT NULL,
    "sens" "Sens" NOT NULL,
    "quantite" DOUBLE PRECISION NOT NULL,
    "principal" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "RecetteObjet_pkey" PRIMARY KEY ("recetteId","objetId","sens")
);

-- CreateTable
CREATE TABLE "Usine" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Usine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LigneProduction" (
    "id" TEXT NOT NULL,
    "usineId" TEXT NOT NULL,
    "recetteId" TEXT NOT NULL,
    "quantite" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "LigneProduction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RecetteObjet_objetId_idx" ON "RecetteObjet"("objetId");

-- CreateIndex
CREATE INDEX "LigneProduction_recetteId_idx" ON "LigneProduction"("recetteId");

-- CreateIndex
CREATE UNIQUE INDEX "LigneProduction_usineId_recetteId_key" ON "LigneProduction"("usineId", "recetteId");

-- AddForeignKey
ALTER TABLE "RecetteObjet" ADD CONSTRAINT "RecetteObjet_recetteId_fkey" FOREIGN KEY ("recetteId") REFERENCES "Recette"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecetteObjet" ADD CONSTRAINT "RecetteObjet_objetId_fkey" FOREIGN KEY ("objetId") REFERENCES "Objet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LigneProduction" ADD CONSTRAINT "LigneProduction_usineId_fkey" FOREIGN KEY ("usineId") REFERENCES "Usine"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LigneProduction" ADD CONSTRAINT "LigneProduction_recetteId_fkey" FOREIGN KEY ("recetteId") REFERENCES "Recette"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
