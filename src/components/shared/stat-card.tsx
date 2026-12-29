import type { ReactNode } from "react";
import type { IconType } from "react-icons";

export function StatCard({
  icon: Icon,
  label,
  children,
}: {
  icon: IconType;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-wrap w-full @sm:w-[calc((100%-1.5rem)/2)] @4xl:w-[calc((100%-4.5rem)/4)] items-start gap-5 rounded-2xl border-2 border-white/15 bg-linear-to-b from-white/6 to-white/3 px-6 py-5 font-title">
      <Icon aria-hidden className="text-5xl text-slate-400 shrink-0" />
      <div>
        <p>{label}</p>
        <p className="mt-1 text-4xl font-bold">{children}</p>
      </div>
    </div>
  );
}
