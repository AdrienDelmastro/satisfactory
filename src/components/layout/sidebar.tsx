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
    <nav className="flex font-title sm:flex-col sm:gap-1 sm:pr-2">
      {links.map(({ href, label, icon: Icon }) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`);

        return (
          <Link
            key={href}
            href={href}
            prefetch={false}
            aria-current={isActive ? "page" : undefined}
            className={`flex flex-1 flex-col items-center gap-1 border-t-3 py-2 text-xs transition-colors sm:flex-row sm:gap-3 sm:rounded-r-xl sm:border-t-0 sm:border-l-6 sm:px-5 sm:py-3.5 sm:text-lg ${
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
