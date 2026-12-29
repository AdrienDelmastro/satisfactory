import { cache } from "react";
import type { Direction } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

export type ItemBalance = {
  id: string;
  name: string;
  imageUrl: string | null;
  net: number; // produit - consommé, par minute
  isProduced: boolean; // false : seulement consommé
};

type Line = {
  quantity: number;
  recipe: {
    items: {
      direction: Direction;
      quantity: number;
      isPrimary: boolean;
      item: { id: string; name: string; imageUrl: string | null };
    }[];
  };
};

// Bilan de chaque objet produit, toutes usines en fonctionnement confondues.
// cache() : une seule requête par page, même si plusieurs composants l'appellent.
export const getProductionBalance = cache(async () => {
  const lines = await prisma.productionLine.findMany({
    where: { factory: { status: "RUNNING" } },
    select: {
      quantity: true,
      recipe: {
        select: {
          items: {
            select: {
              direction: true,
              quantity: true,
              isPrimary: true,
              item: { select: { id: true, name: true, imageUrl: true } },
            },
          },
        },
      },
    },
  });

  return computeBalance(lines).filter(({ isProduced }) => isProduced);
});

// Produit moins consommé, pour chaque objet produit ou consommé par ces lignes.
export function computeBalance(lines: Line[]): ItemBalance[] {
  const balances = new Map<string, ItemBalance>();

  for (const { quantity, recipe } of lines) {
    const primary = recipe.items.find(({ isPrimary }) => isPrimary);
    if (!primary || quantity <= 0) continue;
    // Les quantités de la recette sont celles d'une machine à 100 %.
    const ratio = quantity / primary.quantity;

    for (const { item, direction, quantity: rate } of recipe.items) {
      const { id, name, imageUrl } = item;
      const balance = balances.get(id) ?? {
        id,
        name,
        imageUrl,
        net: 0,
        isProduced: false,
      };
      balances.set(id, balance);
      if (direction === "OUTPUT") {
        balance.net += rate * ratio;
        balance.isProduced = true;
      } else {
        balance.net -= rate * ratio;
      }
    }
  }

  // L'arrondi évite qu'un équilibre passe pour un surplus de 0,0000001.
  return [...balances.values()].map((balance) => ({
    ...balance,
    net: Math.round(balance.net * 100) / 100,
  }));
}
