import { cacheLife } from "next/cache";
import { HiMiniSquare3Stack3D } from "react-icons/hi2";
import {
  MdBolt,
  MdFactory,
  MdSettings,
  MdSignalCellularAlt,
} from "react-icons/md";
import { BalanceCard } from "@/components/overview/balance-card";
import { StatCard } from "@/components/shared/stat-card";
import { getGroupPower } from "@/lib/power";
import { prisma } from "@/lib/prisma";

// Seules les usines en fonctionnement comptent sur cette page.
// Page statique : refaite quand une action appelle revalidatePath("/").
export default async function Home() {
  "use cache";
  cacheLife("max");

  return (
    <div className="flex flex-col w-full gap-6">
      <h3 className="flex items-center gap-3 text-3xl font-bold">
        <MdSignalCellularAlt
          aria-hidden
          strokeWidth={1.75}
          strokeLinejoin="round"
          viewBox="4 3 17 18"
          className="text-[1.7rem]"
        />
        Vue d&apos;ensemble
      </h3>
      <div className="@container flex flex-col gap-6">
        <div className="flex w-full flex-wrap gap-6">
          <StatCard icon={MdFactory} label="Nombre d'usines">
            <FactoryCount />
          </StatCard>
          <StatCard icon={MdSettings} label="Nombre de machines">
            <MachineCount />
          </StatCard>
          <StatCard icon={HiMiniSquare3Stack3D} label="Produits différents">
            <ProducedItemsCount />
          </StatCard>
          <StatCard icon={MdBolt} label="Consommation">
            <PowerConsumption />
          </StatCard>
        </div>
        <div className="flex w-full flex-wrap gap-6">
          <BalanceCard title="Surplus" kind="surplus" />
          <BalanceCard title="Équilibre ou déficit" kind="deficit" />
        </div>
      </div>
    </div>
  );
}

async function FactoryCount() {
  const count = await prisma.factory.count({ where: { status: "RUNNING" } });
  return count.toLocaleString("fr-FR");
}

async function MachineCount() {
  const { _sum } = await prisma.machineGroup.aggregate({
    where: { productionLine: { factory: { status: "RUNNING" } } },
    _sum: { count: true },
  });
  return (_sum.count ?? 0).toLocaleString("fr-FR");
}

async function ProducedItemsCount() {
  const count = await prisma.item.count({
    where: {
      recipes: {
        some: {
          direction: "OUTPUT",
          recipe: {
            productionLines: { some: { factory: { status: "RUNNING" } } },
          },
        },
      },
    },
  });
  return count.toLocaleString("fr-FR");
}

async function PowerConsumption() {
  const groups = await prisma.machineGroup.findMany({
    where: { productionLine: { factory: { status: "RUNNING" } } },
    select: {
      count: true,
      clockSpeed: true,
      productionLine: { select: { recipe: { select: { power: true } } } },
    },
  });
  const total = groups.reduce(
    (sum, { count, clockSpeed, productionLine }) =>
      sum + getGroupPower(productionLine.recipe.power, count, clockSpeed),
    0,
  );
  return `${total.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} MW`;
}
