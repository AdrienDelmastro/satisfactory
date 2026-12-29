import { notFound } from "next/navigation";
import { DeleteFactoryButton } from "@/components/factory/deleteFactoryButton";
import { FactoryDetails } from "@/components/factory/factoryDetails";
import { FactoryStatusSelect } from "@/components/factory/factoryStatusSelect";
import { getFactory } from "@/lib/get-factory";
import { prisma } from "@/lib/prisma";
import { MdFactory } from "react-icons/md";

type Props = PageProps<"/usines/[id]">;

export const instant = false;

export async function generateStaticParams() {
  const factories = await prisma.factory.findMany({ select: { id: true } });
  if (factories.length === 0) return [{ id: "0" }];
  return factories.map(({ id }) => ({ id: String(id) }));
}

export default async function FactoryPage({ params }: Props) {
  const { id } = await params;
  const factory = /^\d{1,9}$/.test(id) ? await getFactory(Number(id)) : null;
  if (!factory) notFound();

  return (
    <div className="flex flex-col w-full gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="flex items-center gap-3 text-3xl font-bold">
          <MdFactory aria-hidden className="-translate-y-1 text-4xl" />
          {factory.name}
        </h3>
        <div className="flex items-center gap-3">
          <FactoryStatusSelect id={factory.id} status={factory.status} />
          <DeleteFactoryButton id={factory.id} name={factory.name} />
        </div>
      </div>
      <div className="@container">
        <FactoryDetails factory={factory} />
      </div>
    </div>
  );
}
