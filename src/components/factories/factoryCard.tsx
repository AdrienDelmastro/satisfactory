import Image from "next/image";
import Link from "next/link";
import { HiMiniCube } from "react-icons/hi2";
import { MdChevronRight, MdFactory } from "react-icons/md";
import type { FactoryStatus } from "@/generated/prisma/enums";
import { FACTORY_STATUS_CLASSES, FACTORY_STATUS_LABELS } from "@/lib/factory";

type Factory = {
  id: number;
  name: string;
  description: string | null;
  status: FactoryStatus;
};

export function FactoryCard({ factory }: { factory: Factory }) {
  return (
    <Link
      href={`/usines/${factory.id}`}
      prefetch={false}
      className="flex flex-col overflow-hidden rounded-2xl border-2 border-white/15 bg-linear-to-b from-white/6 to-white/3 font-title transition-colors hover:border-accent"
    >
      <div className="relative h-32 border-b border-white/15">
        <Image
          src="/img/entete.png"
          alt=""
          fill
          sizes="(min-width: 1344px) 33vw, (min-width: 896px) 50vw, 100vw"
          className="object-cover object-right"
        />
      </div>
      <div className="flex flex-1 items-end justify-between gap-4 p-4">
        <div className="flex min-w-0 flex-col items-start gap-2.5 self-stretch">
          <h4 className="flex max-w-full items-center gap-3 text-xl font-bold">
            <MdFactory
              aria-hidden
              className="shrink-0 -translate-y-0.5 text-2xl"
            />
            <span className="min-w-0 wrap-break-word">{factory.name}</span>
          </h4>
          {factory.description && (
            <p className="flex max-w-full items-start gap-2 text-slate-300">
              <HiMiniCube
                aria-hidden
                className="mt-0.5 shrink-0 text-xl text-slate-400"
              />
              <span className="line-clamp-2 min-w-0 wrap-break-word">
                {factory.description}
              </span>
            </p>
          )}
          <span
            className={`mt-auto flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ${FACTORY_STATUS_CLASSES[factory.status]}`}
          >
            <span aria-hidden className="size-2.5 rounded-full bg-current" />
            {FACTORY_STATUS_LABELS[factory.status]}
          </span>
        </div>
        <MdChevronRight aria-hidden className="shrink-0 text-3xl" />
      </div>
    </Link>
  );
}
