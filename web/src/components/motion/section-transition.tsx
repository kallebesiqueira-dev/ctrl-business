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
 */

export const SECTION_EXIT_MS = 340;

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

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const navigate = useCallback(
    (href: string) => {
      const nextPath = href.split("?")[0]?.split("#")[0] ?? href;
      if (nextPath === pathname) return;
      if (prefersReducedMotion()) {
        router.push(href);
        return;
      }
      if (timer.current !== undefined) return;
      router.prefetch(href);
      setLeavingFrom(pathname);
      timer.current = window.setTimeout(() => {
        timer.current = undefined;
        router.push(href);
      }, SECTION_EXIT_MS);
    },
    [pathname, router],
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
  }, [interceptLinks, pathname, navigate]);

  return (
    <SectionTransitionContext.Provider value={{ path: nav.path, visit: nav.visit, leaving, navigate }}>
      {children}
    </SectionTransitionContext.Provider>
  );
}

export function useSectionTransition(): Ctx {
  return useContext(SectionTransitionContext);
}
