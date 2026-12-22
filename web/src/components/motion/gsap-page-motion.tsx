"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useSectionTransition } from "@/components/motion/section-transition";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function isVisible(el: HTMLElement) {
  const style = window.getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden") return false;
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function looksLikeCard(el: HTMLElement) {
  if (el.classList.contains("home-stat-card") || el.classList.contains("elev-card")) return true;
  const className = el.className;
  if (typeof className !== "string") return false;
  return (
    className.includes("rounded-[22px]") ||
    className.includes("rounded-[24px]") ||
    className.includes("rounded-[28px]") ||
    className.includes("rounded-3xl") ||
    className.includes("rounded-xl2")
  );
}

function isGrid(el: HTMLElement) {
  return window.getComputedStyle(el).display.includes("grid");
}

function isKpiCard(el: HTMLElement) {
  if (el.classList.contains("home-stat-card")) return true;
  const className = typeof el.className === "string" ? el.className : "";
  return className.includes("rounded-[22px]");
}

type MotionTargets = {
  hero: HTMLElement[];
  kpis: HTMLElement[];
  cards: HTMLElement[];
};

function collectMotionTargets(root: HTMLElement): MotionTargets {
  const page = (root.firstElementChild as HTMLElement | null) ?? root;
  const topLevel = Array.from(page.children).filter(
    (node): node is HTMLElement => node instanceof HTMLElement && isVisible(node),
  );

  const hero: HTMLElement[] = [];
  const kpis: HTMLElement[] = [];
  const cards: HTMLElement[] = [];

  for (const child of topLevel) {
    if (hero.length === 0 && (child.querySelector("h1") || child.matches("section.relative.overflow-hidden"))) {
      hero.push(child);
      continue;
    }

    if (isGrid(child)) {
      const items = Array.from(child.children).filter(
        (node): node is HTMLElement => node instanceof HTMLElement && isVisible(node),
      );
      if (items.length >= 2) {
        if (items.some(isKpiCard)) kpis.push(...items);
        else cards.push(...items.filter((item) => looksLikeCard(item) || item.tagName === "SECTION" || item.tagName === "ARTICLE" || item.tagName === "ASIDE"));
        if (items.some(isKpiCard) || items.some(looksLikeCard)) continue;
      }
    }

    if (looksLikeCard(child) || child.tagName === "SECTION" || child.tagName === "ARTICLE" || child.tagName === "ASIDE") {
      cards.push(child);
      continue;
    }

    const nested = Array.from(child.children).filter(
      (node): node is HTMLElement => node instanceof HTMLElement && isVisible(node) && (looksLikeCard(node) || isGrid(node)),
    );
    for (const item of nested) {
      if (isGrid(item)) {
        const gridItems = Array.from(item.children).filter(
          (node): node is HTMLElement => node instanceof HTMLElement && isVisible(node),
        );
        if (gridItems.some(isKpiCard)) kpis.push(...gridItems);
        else cards.push(...gridItems);
      } else {
        cards.push(item);
      }
    }
  }

  if (hero.length === 0 && kpis.length === 0 && cards.length === 0) {
    cards.push(...topLevel);
  }

  return { hero, kpis, cards };
}

function afterHydration(callback: () => void) {
  let cancelled = false;
  let idleId = 0;
  let frame = 0;
  let timeout = 0;
  const run = () => {
    if (!cancelled) callback();
  };
  const scheduleFrame = () => {
    frame = window.requestAnimationFrame(run);
  };
  if (typeof window.requestIdleCallback === "function") {
    idleId = window.requestIdleCallback(scheduleFrame, { timeout: 180 });
  } else {
    timeout = window.setTimeout(scheduleFrame, 40);
  }
  return () => {
    cancelled = true;
    if (idleId) window.cancelIdleCallback(idleId);
    if (frame) window.cancelAnimationFrame(frame);
    if (timeout) window.clearTimeout(timeout);
  };
}

const CLEAR_PROPS = "transform,opacity,willChange";

function settle(targets: HTMLElement[]) {
  if (targets.length === 0) return;
  gsap.killTweensOf(targets);
  gsap.set(targets, { clearProps: CLEAR_PROPS, opacity: 1, x: 0, y: 0, scale: 1 });
  gsap.set(targets, { clearProps: CLEAR_PROPS });
}

function settleRoot(root: HTMLElement) {
  const { hero, kpis, cards } = collectMotionTargets(root);
  settle([...hero, ...kpis, ...cards]);
  root.dataset.motion = "settled";
}

function playEntrance(root: HTMLElement) {
  const { hero, kpis, cards } = collectMotionTargets(root);
  const all = [...hero, ...kpis, ...cards];
  gsap.killTweensOf(all);
  root.dataset.motion = "entering";

  if (hero.length) {
    gsap.fromTo(
      hero,
      { y: -18, opacity: 0, force3D: true },
      {
        y: 0,
        opacity: 1,
        duration: 0.4,
        ease: "power3.out",
        force3D: true,
        overwrite: "auto",
        clearProps: CLEAR_PROPS,
      },
    );
  }

  if (kpis.length) {
    gsap.fromTo(
      kpis,
      { y: 20, opacity: 0, force3D: true },
      {
        y: 0,
        opacity: 1,
        stagger: 0.04,
        duration: 0.38,
        ease: "power3.out",
        force3D: true,
        overwrite: "auto",
        clearProps: CLEAR_PROPS,
      },
    );
  }

  cards.forEach((card, index) => {
    const lane = index % 3;
    const fromX = lane === 0 ? -20 : lane === 1 ? 20 : 0;
    const fromY = lane === 2 ? 18 : 0;
    gsap.fromTo(
      card,
      { x: fromX, y: fromY, opacity: 0, force3D: true },
      {
        x: 0,
        y: 0,
        opacity: 1,
        duration: 0.42,
        delay: index * 0.045,
        ease: "power3.out",
        force3D: true,
        overwrite: "auto",
        clearProps: CLEAR_PROPS,
      },
    );
  });

  const total = 0.42 + Math.max(0, cards.length - 1) * 0.045;
  const timeout = window.setTimeout(() => {
    settle(all);
    root.dataset.motion = "settled";
  }, Math.ceil(total * 1000) + 40);
  return timeout;
}

function playExit(root: HTMLElement) {
  const { hero, kpis, cards } = collectMotionTargets(root);
  const all = [...hero, ...kpis, ...cards];
  if (all.length === 0) return;
  gsap.killTweensOf(all);
  root.dataset.motion = "leaving";
  gsap.to(all, {
    opacity: 0,
    y: 18,
    duration: 0.2,
    stagger: { each: 0.018, from: "end" },
    ease: "power2.in",
    force3D: true,
    overwrite: "auto",
  });
}

/** Directional GSAP build-up / tear-down for every dashboard screen. */
export function GsapPageMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const { visit, leaving } = useSectionTransition();

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      settleRoot(el);
      return;
    }

    let ctx: gsap.Context | undefined;
    let settleTimer = 0;
    // Always wait until after hydration so GSAP inline styles never fight SSR markup,
    // including React Strict Mode remounts and App Router client navigations.
    const cancel = afterHydration(() => {
      ctx = gsap.context(() => {
        settleTimer = playEntrance(el);
      }, el);
    });

    return () => {
      cancel();
      window.clearTimeout(settleTimer);
      ctx?.revert();
      settleRoot(el);
    };
  }, [visit]);

  useEffect(() => {
    const el = root.current;
    if (!el || !leaving || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      playExit(el);
    }, el);
    return () => {
      ctx.revert();
      settleRoot(el);
    };
  }, [leaving]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onPageShow = () => settleRoot(el);
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  return (
    <div ref={root} className="gsap-page-motion min-w-0" data-visit={visit}>
      {children}
    </div>
  );
}

/** Lightweight entrance for the login / register form column. */
export function AuthMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    let ctx: gsap.Context | undefined;
    const cancel = afterHydration(() => {
      ctx = gsap.context(() => {
        gsap.killTweensOf(el);
        gsap.fromTo(
          el,
          { y: 18, opacity: 0, force3D: true },
          {
            y: 0,
            opacity: 1,
            duration: 0.4,
            ease: "power3.out",
            force3D: true,
            clearProps: CLEAR_PROPS,
          },
        );
      }, el);
    });
    return () => {
      cancel();
      ctx?.revert();
      gsap.set(el, { clearProps: CLEAR_PROPS, opacity: 1 });
    };
  }, []);

  return (
    <div ref={root} className="auth-motion mx-auto w-full max-w-[400px]">
      {children}
    </div>
  );
}
