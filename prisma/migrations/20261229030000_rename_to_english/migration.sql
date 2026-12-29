-- Renommage écrit à la main : Prisma supprimerait et recréerait les tables.

-- Enums
ALTER TYPE "TypeObjet" RENAME TO "ItemType";
ALTER TYPE "ItemType" RENAME VALUE 'MINERAI' TO 'RAW';
ALTER TYPE "ItemType" RENAME VALUE 'LINGOT' TO 'INGOT';
ALTER TYPE "ItemType" RENAME VALUE 'PRODUIT' TO 'PRODUCT';
ALTER TYPE "Sens" RENAME TO "Direction";
ALTER TYPE "Direction" RENAME VALUE 'ENTREE' TO 'INPUT';
ALTER TYPE "Direction" RENAME VALUE 'SORTIE' TO 'OUTPUT';

-- Objet -> Item
ALTER TABLE "Objet" RENAME TO "Item";
ALTER TABLE "Item" RENAME COLUMN "nom" TO "name";
ALTER TABLE "Item" RENAME CONSTRAINT "Objet_pkey" TO "Item_pkey";

-- Recette -> Recipe
ALTER TABLE "Recette" RENAME TO "Recipe";
ALTER TABLE "Recipe" RENAME COLUMN "nom" TO "name";
ALTER TABLE "Recipe" RENAME CONSTRAINT "Recette_pkey" TO "Recipe_pkey";

-- RecetteObjet -> RecipeItem
ALTER TABLE "RecetteObjet" RENAME TO "RecipeItem";
ALTER TABLE "RecipeItem" RENAME COLUMN "recetteId" TO "recipeId";
ALTER TABLE "RecipeItem" RENAME COLUMN "objetId" TO "itemId";
ALTER TABLE "RecipeItem" RENAME COLUMN "sens" TO "direction";
ALTER TABLE "RecipeItem" RENAME COLUMN "quantite" TO "quantity";
ALTER TABLE "RecipeItem" RENAME COLUMN "principal" TO "isPrimary";
ALTER TABLE "RecipeItem" RENAME CONSTRAINT "RecetteObjet_pkey" TO "RecipeItem_pkey";
ALTER TABLE "RecipeItem" RENAME CONSTRAINT "RecetteObjet_recetteId_fkey" TO "RecipeItem_recipeId_fkey";
ALTER TABLE "RecipeItem" RENAME CONSTRAINT "RecetteObjet_objetId_fkey" TO "RecipeItem_itemId_fkey";
ALTER INDEX "RecetteObjet_objetId_idx" RENAME TO "RecipeItem_itemId_idx";

-- User
ALTER TABLE "User" RENAME COLUMN "nom" TO "name";
ALTER INDEX "User_nom_key" RENAME TO "User_name_key";

-- Usine -> Factory
ALTER TABLE "Usine" RENAME TO "Factory";
ALTER TABLE "Factory" RENAME COLUMN "nom" TO "name";
ALTER TABLE "Factory" RENAME CONSTRAINT "Usine_pkey" TO "Factory_pkey";

-- LigneProduction -> ProductionLine
ALTER TABLE "LigneProduction" RENAME TO "ProductionLine";
ALTER TABLE "ProductionLine" RENAME COLUMN "usineId" TO "factoryId";
ALTER TABLE "ProductionLine" RENAME COLUMN "recetteId" TO "recipeId";
ALTER TABLE "ProductionLine" RENAME COLUMN "quantite" TO "quantity";
ALTER TABLE "ProductionLine" RENAME CONSTRAINT "LigneProduction_pkey" TO "ProductionLine_pkey";
ALTER TABLE "ProductionLine" RENAME CONSTRAINT "LigneProduction_usineId_fkey" TO "ProductionLine_factoryId_fkey";
ALTER TABLE "ProductionLine" RENAME CONSTRAINT "LigneProduction_recetteId_fkey" TO "ProductionLine_recipeId_fkey";
ALTER INDEX "LigneProduction_recetteId_idx" RENAME TO "ProductionLine_recipeId_idx";
ALTER INDEX "LigneProduction_usineId_recetteId_key" RENAME TO "ProductionLine_factoryId_recipeId_key";
