import Image from "next/image";
import { MdSignalCellularAlt } from "react-icons/md";
import { getProductionBalance } from "@/lib/balance";

type BalanceKind = "surplus" | "deficit";

export function BalanceCard({
  title,
  kind,
}: {
  title: string;
  kind: BalanceKind;
}) {
  return (
    <div className="flex flex-col w-full @4xl:w-[calc((100%-1.5rem)/2)] rounded-2xl border-2 border-white/15 bg-linear-to-b from-white/6 to-white/3 px-6 py-5 font-title">
      <div className="flex items-center gap-4 border-b border-white/10 pb-4">
        <MdSignalCellularAlt
          aria-hidden
          strokeWidth={1.75}
          strokeLinejoin="round"
          viewBox="4 3 17 18"
          className="text-[1.7rem] shrink-0"
        />
        <h4 className="text-xl text-slate-300">
          <span className="font-bold text-white">{title}</span> (par minute)
        </h4>
      </div>
      <BalanceRows kind={kind} />
    </div>
  );
}

// "surplus" : produit > consommé. "deficit" : équilibre ou manque.
async function BalanceRows({ kind }: { kind: BalanceKind }) {
  const rows = (await getProductionBalance())
    .filter(({ net }) => (kind === "surplus" ? net > 0 : net <= 0))
    .sort(
      (a, b) =>
        Math.abs(b.net) - Math.abs(a.net) || a.name.localeCompare(b.name, "fr"),
    );

  if (rows.length === 0) {
    return <p className="pt-4 text-slate-400">Rien pour le moment</p>;
  }

  return (
    <ul className="divide-y divide-white/10">
      {rows.map(({ id, name, imageUrl, net }) => (
        <li key={id} className="flex items-center gap-4 py-2">
          {imageUrl && (
            <Image src={imageUrl} alt="" width={36} height={36} unoptimized />
          )}
          <span className="min-w-0 flex-1">{name}</span>
          <span className={net < 0 ? "text-red-400" : "text-slate-300"}>
            {net.toLocaleString("fr-FR", { signDisplay: "exceptZero" })} / min
          </span>
        </li>
      ))}
    </ul>
  );
}
