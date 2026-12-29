import "server-only";
import { cacheLife } from "next/cache";
import { prisma } from "@/lib/prisma";

export type RecipeOption = {
  id: string;
  name: string;
  machineName: string;
  imageUrl: string | null; // image de l'objet principal produit
  rate: number; // ce qu'une machine à 100 % en produit par minute
};

// Toutes les recettes du jeu, celles de base avant les alternatives.
export async function getRecipes(): Promise<RecipeOption[]> {
  "use cache";
  cacheLife("max");

  const recipes = await prisma.recipe.findMany({
    select: {
      id: true,
      name: true,
      isAlternate: true,
      machine: { select: { name: true } },
      items: {
        where: { isPrimary: true },
        select: { quantity: true, item: { select: { imageUrl: true } } },
      },
    },
  });

  return recipes
    .sort(
      (a, b) =>
        Number(a.isAlternate) - Number(b.isAlternate) ||
        a.name.localeCompare(b.name, "fr"),
    )
    .map(({ id, name, machine, items }) => ({
      id,
      name,
      machineName: machine.name,
      imageUrl: items[0]?.item.imageUrl ?? null,
      rate: items[0]?.quantity ?? 1,
    }));
}
