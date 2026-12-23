"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { Sidebar } from "@/components/app/sidebar";
import { AppHeader } from "@/components/app/header";
import { SupportButton } from "@/components/support/support-button";
import { AmbientWaves } from "@/components/background/ambient-waves";
import { GsapPageMotion } from "@/components/motion/gsap-page-motion";
import { SectionTransitionProvider } from "@/components/motion/section-transition";
import { canPersistPreferences, COOKIE_CONSENT_EVENT } from "@/lib/cookie-consent";

const SIDEBAR_COLLAPSED_KEY = "ctrl-sidebar-collapsed";
const SIDEBAR_EVENT = "ctrl-sidebar-collapsed-change";
let memoryCollapsed = false;

function subscribeCollapsed(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(SIDEBAR_EVENT, onStoreChange);
  window.addEventListener(COOKIE_CONSENT_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(SIDEBAR_EVENT, onStoreChange);
    window.removeEventListener(COOKIE_CONSENT_EVENT, onStoreChange);
  };
}

function getCollapsedSnapshot() {
  if (!canPersistPreferences()) return memoryCollapsed;
  try {
    return window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1";
  } catch {
    return memoryCollapsed;
  }
}

function getCollapsedServerSnapshot() {
  return false;
}

export function AppShell({
  userName,
  userEmail,
  userImage,
  unreadMessages,
  children,
}: {
  userName: string;
  userEmail: string;
  userImage?: string;
  unreadMessages: number;
  children: React.ReactNode;
}) {
  const collapsed = useSyncExternalStore(
    subscribeCollapsed,
    getCollapsedSnapshot,
    getCollapsedServerSnapshot
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleCollapsed = useCallback(() => {
    const next = !getCollapsedSnapshot();
    memoryCollapsed = next;
    if (canPersistPreferences()) {
      try {
        window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? "1" : "0");
      } catch {
        /* private mode / blocked storage */
      }
    }
    window.dispatchEvent(new Event(SIDEBAR_EVENT));
  }, []);

  return (
    <SectionTransitionProvider interceptLinks>
      <div className="relative min-h-screen">
        <AmbientWaves variant="panel" />
        <div className="relative z-[1] flex min-h-screen gap-3 p-3 lg:gap-4 lg:p-4">
          <div className="sticky top-4 hidden h-[calc(100vh-2rem)] shrink-0 lg:block">
            <Sidebar
              collapsed={collapsed}
              unreadMessages={unreadMessages}
              onToggleCollapsed={toggleCollapsed}
            />
          </div>

          {mobileOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <button
                type="button"
                className="absolute inset-0 bg-[#17141f]/40"
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
              />
              <div className="absolute inset-y-3 left-3 w-[min(84vw,280px)]">
                <Sidebar
                  collapsed={false}
                  unreadMessages={unreadMessages}
                  onToggleCollapsed={() => setMobileOpen(false)}
                  onNavigate={() => setMobileOpen(false)}
                />
              </div>
            </div>
          )}

          <div className="flex min-w-0 flex-1 flex-col gap-3 lg:gap-4">
            <AppHeader
              userName={userName}
              userEmail={userEmail}
              userImage={userImage}
              unreadMessages={unreadMessages}
              onOpenMobileNav={() => setMobileOpen(true)}
            />
            <main className="relative z-[1] min-w-0 flex-1">
              <GsapPageMotion>{children}</GsapPageMotion>
            </main>
          </div>
          <SupportButton />
        </div>
      </div>
    </SectionTransitionProvider>
  );
}
