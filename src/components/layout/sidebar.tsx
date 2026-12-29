"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MdFactory, MdHome, MdSettings } from "react-icons/md";

const links = [
  { href: "/", label: "Accueil", icon: MdHome },
  { href: "/usines", label: "Usines", icon: MdFactory },
  { href: "/parametres", label: "Paramètres", icon: MdSettings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1 pr-2 font-title">
      {links.map(({ href, label, icon: Icon }) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`);

        return (
          <Link
            key={href}
            href={href}
            prefetch={false}
            aria-current={isActive ? "page" : undefined}
            className={`flex items-center gap-3 rounded-r-xl border-l-6 py-3.5 px-5 text-lg transition-colors ${
              isActive
                ? "border-accent bg-accent/30 font-bold text-white"
                : "border-transparent text-slate-300 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Icon
              aria-hidden
              className={`shrink-0 text-2xl ${isActive ? "text-accent" : ""}`}
            />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
