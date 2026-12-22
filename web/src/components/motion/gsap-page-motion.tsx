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
    className.includes("rounded-xl2") ||
    className.includes("bg-white")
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
    idleId = window.requestIdleCallback(scheduleFrame, { timeout: 320 });
  } else {
    timeout = window.setTimeout(scheduleFrame, 80);
  }
  return () => {
    cancelled = true;
    if (idleId) window.cancelIdleCallback(idleId);
    if (frame) window.cancelAnimationFrame(frame);
    if (timeout) window.clearTimeout(timeout);
  };
}

function settle(targets: HTMLElement[]) {
  if (targets.length === 0) return;
  gsap.set(targets, { clearProps: "transform" });
  for (const target of targets) {
    target.style.opacity = "1";
  }
}

function playEntrance(root: HTMLElement) {
  const { hero, kpis, cards } = collectMotionTargets(root);
  const all = [...hero, ...kpis, ...cards];
  root.dataset.motion = "entering";

  if (hero.length) {
    gsap.fromTo(
      hero,
      { y: -26, opacity: 0, scale: 0.985 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.52,
        ease: "power3.out",
        clearProps: "transform",
      },
    );
  }

  if (kpis.length) {
    gsap.fromTo(
      kpis,
      { y: 24, opacity: 0, scale: 0.97 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        stagger: 0.05,
        duration: 0.48,
        ease: "back.out(1.08)",
        clearProps: "transform",
      },
    );
  }

  cards.forEach((card, index) => {
    const lane = index % 3;
    const fromX = lane === 0 ? -28 : lane === 1 ? 28 : 0;
    const fromY = lane === 2 ? 28 : 0;
    gsap.fromTo(
      card,
      { x: fromX, y: fromY, opacity: 0, scale: 0.98 },
      {
        x: 0,
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.52,
        delay: index * 0.065,
        ease: "power3.out",
        clearProps: "transform",
      },
    );
  });

  const total = 0.52 + Math.max(0, cards.length - 1) * 0.065;
  window.setTimeout(() => {
    settle(all);
    root.dataset.motion = "settled";
  }, Math.ceil(total * 1000) + 40);
}

function playExit(root: HTMLElement) {
  const { hero, kpis, cards } = collectMotionTargets(root);
  const all = [...hero, ...kpis, ...cards];
  if (all.length === 0) return;
  root.dataset.motion = "leaving";
  gsap.to(all, {
    opacity: 0,
    y: 18,
    scale: 0.985,
    duration: 0.28,
    stagger: { each: 0.025, from: "end" },
    ease: "power2.in",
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
      el.dataset.motion = "settled";
      return;
    }

    let ctx: gsap.Context | undefined;
    // Wait until after hydration so GSAP inline styles never fight SSR markup.
    const cancel = afterHydration(() => {
      ctx = gsap.context(() => {
        playEntrance(el);
      }, el);
    });

    return () => {
      cancel();
      ctx?.revert();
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
    };
  }, [leaving]);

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
        gsap.fromTo(
          el,
          { y: 22, opacity: 0, scale: 0.985 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.52,
            ease: "power3.out",
            clearProps: "transform",
          },
        );
      }, el);
    });
    return () => {
      cancel();
      ctx?.revert();
    };
  }, []);

  return (
    <div ref={root} className="auth-motion mx-auto w-full max-w-[400px]">
      {children}
    </div>
  );
}
