import Image from "next/image";
import { MdSignalCellularAlt } from "react-icons/md";
import { type ItemBalance, computeBalance } from "@/lib/balance";
import type { FactoryWithDetails } from "@/lib/get-factory";

// Ce que l'usine produit, puis ce qui doit venir d'ailleurs.
export function FactoryBalance({ factory }: { factory: FactoryWithDetails }) {
  const balance = computeBalance(factory.productionLines);

  return (
    <div className="flex w-full flex-col gap-6 xl:w-1/2">
      <FactoryBalanceCard
        title="Balance"
        items={balance.filter(({ isProduced }) => isProduced)}
      />
      <FactoryBalanceCard
        title="À fournir"
        items={balance.filter(({ isProduced }) => !isProduced)}
      />
    </div>
  );
}

function FactoryBalanceCard({
  title,
  items,
}: {
  title: string;
  items: ItemBalance[];
}) {
  // Les plus gros manques en premier.
  const rows = items.toSorted(
    (a, b) => a.net - b.net || a.name.localeCompare(b.name, "fr"),
  );

  return (
    <div className="flex w-full flex-col rounded-2xl border-2 border-white/15 bg-linear-to-b from-white/6 to-white/3 px-6 py-5 font-title">
      <div className="flex items-center gap-4 border-b border-white/10 pb-4">
        <MdSignalCellularAlt
          aria-hidden
          strokeWidth={1.75}
          strokeLinejoin="round"
          viewBox="4 3 17 18"
          className="shrink-0 text-[1.7rem]"
        />
        <h4 className="text-xl text-slate-300">
          <span className="font-bold text-white">{title}</span> (par minute)
        </h4>
      </div>
      {rows.length === 0 ? (
        <p className="pt-4 text-slate-400">Rien pour le moment</p>
      ) : (
        <ul className="divide-y divide-white/10">
          {rows.map(({ id, name, imageUrl, net }) => (
            <li key={id} className="flex items-center gap-4 py-2">
              {imageUrl && (
                <Image
                  src={imageUrl}
                  alt=""
                  width={36}
                  height={36}
                  unoptimized
                />
              )}
              <span className="min-w-0 flex-1">{name}</span>
              <span className={net < 0 ? "text-red-400" : "text-slate-300"}>
                {net.toLocaleString("fr-FR", { signDisplay: "exceptZero" })} /
                min
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
