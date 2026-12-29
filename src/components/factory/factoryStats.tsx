import { HiMiniSquare3Stack3D } from "react-icons/hi2";
import { MdBolt, MdListAlt, MdSettings } from "react-icons/md";
import { StatCard } from "@/components/shared/stat-card";
import type { FactoryWithDetails } from "@/lib/get-factory";
import { getGroupPower } from "@/lib/power";

// Les mêmes chiffres que l'accueil, mais pour une seule usine.
export function FactoryStats({ factory }: { factory: FactoryWithDetails }) {
  const producedIds = new Set<string>();
  let machineCount = 0;
  let power = 0;

  for (const { recipe, machineGroups } of factory.productionLines) {
    for (const { direction, itemId } of recipe.items) {
      if (direction === "OUTPUT") producedIds.add(itemId);
    }
    for (const { count, clockSpeed } of machineGroups) {
      machineCount += count;
      power += getGroupPower(recipe.power, count, clockSpeed);
    }
  }

  return (
    <div className="flex w-full flex-wrap gap-6">
      <StatCard icon={MdListAlt} label="Nombre de recettes">
        {factory.productionLines.length.toLocaleString("fr-FR")}
      </StatCard>
      <StatCard icon={MdSettings} label="Nombre de machines">
        {machineCount.toLocaleString("fr-FR")}
      </StatCard>
      <StatCard icon={HiMiniSquare3Stack3D} label="Produits différents">
        {producedIds.size.toLocaleString("fr-FR")}
      </StatCard>
      <StatCard icon={MdBolt} label="Consommation">
        {power.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} MW
      </StatCard>
    </div>
  );
}
