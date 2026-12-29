import "server-only";
import { cacheLife } from "next/cache";
import { prisma } from "@/lib/prisma";

export async function getFactory(id: number) {
  "use cache";
  cacheLife("max");

  return prisma.factory.findUnique({
    where: { id },
    include: {
      manager: { select: { id: true, name: true } },
      productionLines: {
        include: {
          machineGroups: { orderBy: { clockSpeed: "desc" } },
          recipe: {
            include: {
              machine: true,
              items: { include: { item: true } },
            },
          },
        },
        orderBy: { recipe: { name: "asc" } },
      },
    },
  });
}

export type FactoryWithDetails = NonNullable<
  Awaited<ReturnType<typeof getFactory>>
>;
