"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * Build-up / tear-down navigation for dashboard sections, inspired by CTRL Quotes.
 *
 * - Entering: every visit to a view gets a new `visit` number so cards fly in again
 *   even when Next reveals a route it kept hidden (back/forward, or a tab seen before).
 * - Leaving: plain left clicks on in-app links flag `leaving`, wait SECTION_EXIT_MS,
 *   then call router.push. Modified clicks keep the browser's default behaviour.
 * - Rapid clicks cancel the in-flight exit timer and navigate to the newest target.
 */

export const SECTION_EXIT_MS = 220;

type Ctx = { path: string; visit: number; leaving: boolean; navigate: (href: string) => void };

const SectionTransitionContext = createContext<Ctx>({
  path: "",
  visit: 0,
  leaving: false,
  navigate: () => {},
});

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function pathOf(href: string) {
  return href.split("?")[0]?.split("#")[0] ?? href;
}

/**
 * `interceptLinks`: tear down before any plain click on an in-app /app/* link
 * (sidebar, topbar, in-app buttons). Capture-phase preventDefault lets next/link
 * skip its own navigation while other handlers still run.
 */
export function SectionTransitionProvider({
  children,
  interceptLinks = false,
}: {
  children: ReactNode;
  interceptLinks?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [nav, setNav] = useState({ path: pathname, visit: 0 });
  const [leavingFrom, setLeavingFrom] = useState<string | null>(null);
  if (nav.path !== pathname) {
    setNav({ path: pathname, visit: nav.visit + 1 });
    setLeavingFrom(null);
  }
  const leaving = leavingFrom === pathname;
  const timer = useRef<number | undefined>(undefined);
  const pendingHref = useRef<string | null>(null);

  const clearLeaveTimer = useCallback(() => {
    if (timer.current !== undefined) {
      window.clearTimeout(timer.current);
      timer.current = undefined;
    }
  }, []);

  const resetLeaving = useCallback(() => {
    clearLeaveTimer();
    pendingHref.current = null;
    setLeavingFrom(null);
  }, [clearLeaveTimer]);

  useEffect(() => () => clearLeaveTimer(), [clearLeaveTimer]);

  useEffect(() => {
    // Any completed route change (click, search, back/forward) must drop a stale exit timer
    // so a late router.push cannot yank the user to an older target.
    clearLeaveTimer();
    pendingHref.current = null;
  }, [pathname, clearLeaveTimer]);

  useEffect(() => {
    const onPopState = () => {
      resetLeaving();
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [resetLeaving]);

  useEffect(() => {
    if (!leavingFrom) return;
    const safety = window.setTimeout(() => {
      setLeavingFrom((current) => (current === leavingFrom ? null : current));
    }, SECTION_EXIT_MS + 1400);
    return () => window.clearTimeout(safety);
  }, [leavingFrom]);

  const navigate = useCallback(
    (href: string) => {
      const nextPath = pathOf(href);
      const currentPath = pathname;
      if (nextPath === currentPath) {
        resetLeaving();
        return;
      }
      if (prefersReducedMotion()) {
        resetLeaving();
        router.push(href);
        return;
      }

      const alreadyLeaving = timer.current !== undefined || leavingFrom === currentPath;
      clearLeaveTimer();
      pendingHref.current = href;
      router.prefetch(href);
      setLeavingFrom(currentPath);

      if (alreadyLeaving) {
        pendingHref.current = null;
        router.push(href);
        return;
      }

      timer.current = window.setTimeout(() => {
        timer.current = undefined;
        const target = pendingHref.current ?? href;
        pendingHref.current = null;
        router.push(target);
      }, SECTION_EXIT_MS);
    },
    [clearLeaveTimer, leavingFrom, pathname, resetLeaving, router],
  );

  useEffect(() => {
    if (!interceptLinks) return;
    const onClick = (event: globalThis.MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement) || anchor.closest("dialog") || anchor.getAttribute("aria-disabled") === "true") {
        return;
      }
      if ((anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download") || anchor.origin !== window.location.origin) {
        return;
      }
      const href = `${anchor.pathname}${anchor.search}${anchor.hash}`;
      if (!anchor.pathname.startsWith("/app") || anchor.pathname === pathname) return;
      event.preventDefault();
      navigate(href);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [interceptLinks, navigate, pathname]);

  return (
    <SectionTransitionContext.Provider value={{ path: nav.path, visit: nav.visit, leaving, navigate }}>
      {children}
    </SectionTransitionContext.Provider>
  );
}

export function useSectionTransition(): Ctx {
  return useContext(SectionTransitionContext);
}
