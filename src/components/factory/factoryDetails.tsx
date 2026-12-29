import { FactoryBalance } from "@/components/factory/factoryBalanceCard";
import { FactoryReceips } from "@/components/factory/factoryReceips";
import { FactoryStats } from "@/components/factory/factoryStats";
import type { FactoryWithDetails } from "@/lib/get-factory";

export function FactoryDetails({ factory }: { factory: FactoryWithDetails }) {
  return (
    <div className="flex flex-col gap-6">
      <FactoryStats factory={factory} />
      <div className="flex flex-col items-start gap-6 xl:flex-row">
        <FactoryReceips factory={factory} />
        <FactoryBalance factory={factory} />
      </div>
    </div>
  );
}
