import Image from "next/image";
import { Suspense } from "react";
import { requireUser } from "@/lib/session";

const TAB_SHAPE =
  "[clip-path:polygon(0_0,100%_0,calc(100%-3.5rem)_100%,0_100%)]";

function Stripes({ count, className }: { count: number; className: string }) {
  return (
    <div aria-hidden className="flex gap-1.5">
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className={`-skew-x-30 bg-accent ${className}`} />
      ))}
    </div>
  );
}
export function HeaderTab() {
  return (
    <header
      className={`absolute top-0 left-0 z-10 h-28 bg-white/20 pb-px ${TAB_SHAPE}`}
    >
      <div
        className={`flex h-full items-center gap-6 bg-primary pr-24 pl-6 ${TAB_SHAPE}`}
      >
        <Image
          src="/img/Satisfactory_logo.png"
          alt="Satisfactory"
          width={300}
          height={59}
          loading="eager"
          className="hidden sm:block"
        />
        <span className="font-title text-2xl font-light whitespace-nowrap text-white">
          Factory Manager
        </span>
        <Stripes count={2} className="h-7 w-2.5" />
      </div>
    </header>
  );
}

export function ProfileBanner() {
  return (
    <section className="relative overflow-hidden bg-linear-to-br from-slate-700 to-indigo-300/60">
      <Image
        src="/img/entete.png"
        alt=""
        fill
        sizes="100vw"
        loading="eager"
        className="object-cover object-right"
      />
      <div className="absolute inset-0 bg-linear-to-r from-primary-dark from-15% to-transparent to-65%" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent from-1% to-white/20 to-38%" />
      <div className="relative flex items-center gap-8 px-10 pt-36 pb-8">
        <Image
          src="/img/pp.png"
          alt=""
          width={152}
          height={152}
          loading="eager"
          className="rounded-2xl border-2 border-slate-400"
        />
        <div className="font-title">
          <p className="text-xl text-slate-300">Manager d&apos;usine</p>
          <p className="text-5xl leading-tight font-bold text-white">
            <Suspense fallback="Pionnier">
              <UserName />
            </Suspense>
          </p>
          <div className="mt-3 flex w-80 pl-1.5">
            <Stripes count={4} className="h-5 w-3" />
            <div className="-ml-1.5 h-5 flex-1 bg-linear-to-r from-accent/20 from-40% to-transparent [clip-path:polygon(0.72rem_0,100%_0,100%_100%,0_100%)]" />
          </div>
        </div>
      </div>
    </section>
  );
}

async function UserName() {
  const user = await requireUser();
  return user.name;
}
