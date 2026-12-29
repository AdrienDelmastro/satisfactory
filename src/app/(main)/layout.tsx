import { Suspense } from "react";
import { HeaderTab, ProfileBanner } from "@/components/layout/header";
import { LiveRefresh } from "@/components/layout/live-refresh";
import { Sidebar } from "@/components/layout/sidebar";

export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative flex min-h-screen bg-primary-dark text-white">
      <LiveRefresh />
      <HeaderTab />
      <aside className="w-60 shrink-0 border-r border-white/10 bg-primary pt-36 hidden sm:flex">
        <Suspense>
          <Sidebar />
        </Suspense>
      </aside>
      <main className="min-w-0 flex-1">
        <ProfileBanner />
        <div className="px-10 py-8">{children}</div>
      </main>
    </div>
  );
}
