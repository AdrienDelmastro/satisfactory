import { Suspense } from "react";
import { HeaderTab, ProfileBanner } from "@/components/layout/header";
import { LiveRefresh } from "@/components/layout/live-refresh";
import { Sidebar } from "@/components/layout/sidebar";

export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative flex min-h-screen bg-primary-dark text-white">
      <LiveRefresh />
      <HeaderTab />
      <aside className="fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-primary sm:static sm:z-auto sm:w-60 sm:shrink-0 sm:border-t-0 sm:border-r sm:pt-36">
        <Suspense>
          <Sidebar />
        </Suspense>
      </aside>
      <main className="min-w-0 flex-1 pb-16 sm:pb-0">
        <ProfileBanner />
        <div className="px-10 py-8">{children}</div>
      </main>
    </div>
  );
}
