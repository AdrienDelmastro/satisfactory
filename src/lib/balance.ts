import { cache } from "react";
import type { Direction } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

export type ItemBalance = {
  id: string;
  name: string;
  imageUrl: string | null;
  net: number;
  isProduced: boolean;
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

export function computeBalance(lines: Line[]): ItemBalance[] {
  const balances = new Map<string, ItemBalance>();

  for (const { quantity, recipe } of lines) {
    const primary = recipe.items.find(({ isPrimary }) => isPrimary);
    if (!primary || quantity <= 0) continue;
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

  return [...balances.values()].map((balance) => ({
    ...balance,
    net: Math.round(balance.net * 100) / 100,
  }));
}
