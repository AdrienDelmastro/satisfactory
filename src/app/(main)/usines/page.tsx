import { cacheLife } from "next/cache";
import { CreateFactoryButton } from "@/components/factories/create-factory-button";
import { FactoryCard } from "@/components/factories/factoryCard";
import { prisma } from "@/lib/prisma";
import { MdFactory } from "react-icons/md";

export default async function Home() {
  "use cache";
  cacheLife("max");

  return (
    <div className="flex flex-col w-full gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="flex items-center gap-3 text-3xl font-bold">
          <MdFactory aria-hidden className="-translate-y-1 text-4xl" />
          Nos usines
        </h3>
        <CreateFactoryButton />
      </div>
      <div className="@container">
        <FactoryList />
      </div>
    </div>
  );
}

async function FactoryList() {
  const factories = await getFactories();

  if (factories.length === 0) {
    return <p className="text-slate-400">Aucune usine pour le moment</p>;
  }

  return (
    <div className="grid gap-6 @xl:grid-cols-2 @5xl:grid-cols-3">
      {factories.map((factory) => (
        <FactoryCard key={factory.id} factory={factory} />
      ))}
    </div>
  );
}

async function getFactories() {
  return prisma.factory.findMany({
    select: {
      id: true,
      name: true,
      description: true,
      status: true,
      manager: { select: { name: true } },
    },
    orderBy: { name: "asc" },
  });
}
