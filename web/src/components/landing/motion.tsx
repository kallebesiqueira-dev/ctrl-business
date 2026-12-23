"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, useGSAP);

declare global {
  interface Window {
    __lpReady?: boolean;
  }
}

export function LandingMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      window.__lpReady = true;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const html = document.documentElement;
      const q = gsap.utils.selector(el);

      const curtain = el.querySelector<HTMLElement>(".lp-curtain");
      const onLeave = (event: MouseEvent) => {
        const link = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>("a[data-lp-leave]");
        if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (reduce || !curtain) return;
        event.preventDefault();
        gsap
          .timeline({ onComplete: () => window.location.assign(link.href) })
          .to(q(".lp-page"), { y: -60, duration: 0.6, ease: "power3.inOut" }, 0)
          .fromTo(curtain, { y: 0, yPercent: 100, visibility: "visible" }, { yPercent: 0, duration: 0.6, ease: "power3.inOut" }, 0);
      };
      el.addEventListener("click", onLeave);

      const onShow = (e: PageTransitionEvent) => {
        if (!e.persisted) return;
        gsap.set(q(".lp-page"), { clearProps: "all" });
        if (curtain) gsap.set(curtain, { yPercent: 100, visibility: "hidden" });
      };
      window.addEventListener("pageshow", onShow);

      const settle = () => {
        html.classList.remove("lp-motion");
        gsap.set(q("[data-reveal], .lp-plan article, .lp-line > span, .lp-word, .lp-float, .lp-hero-copy, .lp-manifesto .lp-pill"), {
          clearProps: "opacity,transform,visibility",
          opacity: 1,
        });
      };

      if (reduce) {
        settle();
        return () => {
          el.removeEventListener("click", onLeave);
          window.removeEventListener("pageshow", onShow);
        };
      }

      const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1 });
      lenis.on("scroll", ScrollTrigger.update);
      const raf = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      const onAnchor = (event: MouseEvent) => {
        const link = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
        if (!link) return;
        const target = link.getAttribute("href");
        if (!target || target === "#") return;
        const node = document.querySelector(target);
        if (!node) return;
        event.preventDefault();
        lenis.scrollTo(node as HTMLElement, { offset: -96, duration: 1.2 });
        history.replaceState(null, "", target);
      };
      el.addEventListener("click", onAnchor);

      const intro = gsap.timeline({
        defaults: { ease: "expo.out" },
        onStart: () => html.classList.remove("lp-motion"),
      });
      intro
        .from(q(".lp-nav"), { y: -40, opacity: 0, duration: 0.9, clearProps: "transform" }, 0)
        .from(q(".lp-hero-kicker"), { y: 20, opacity: 0, duration: 0.8 }, 0.1)
        .from(q(".lp-hero h1 .lp-line > span"), { yPercent: 110, duration: 1.15, stagger: 0.1 }, 0.12)
        .from(q(".lp-hero h1 .lp-serif"), { scale: 0.86, rotate: -6, opacity: 0, duration: 0.9, ease: "back.out(1.8)" }, 0.42)
        .from(q(".lp-hero-sub"), { y: 24, opacity: 0, duration: 0.85 }, 0.48)
        .from(q(".lp-hero-actions"), { y: 22, opacity: 0, duration: 0.8 }, 0.56)
        .from(q(".lp-hero-proof li"), { y: 14, opacity: 0, duration: 0.7, stagger: 0.06 }, 0.64)
        .from(q(".lp-float-shot"), { y: 90, opacity: 0, rotate: -4, duration: 1.25 }, 0.28)
        .from(q(".lp-float-chip, .lp-float-kpi, .lp-float-score"), { scale: 0.7, opacity: 0, y: 18, duration: 0.75, stagger: 0.1, ease: "back.out(2)" }, 0.72);

      const chips = q<HTMLElement>(".lp-float-chip, .lp-float-kpi, .lp-float-score");
      chips.forEach((chip, index) => {
        gsap.to(chip, {
          y: index % 2 ? 10 : -10,
          duration: 2.4 + index * 0.25,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
          delay: 1.1,
        });
      });

      const mm = gsap.matchMedia();
      mm.add("(min-width: 900px)", () => {
        const floats = q<HTMLElement>(".lp-float");
        const movers = floats.map((node) => {
          const depth = Number(node.dataset.depth ?? 1);
          return {
            x: gsap.quickTo(node, "x", { duration: 0.9, ease: "power3" }),
            y: gsap.quickTo(node, "y", { duration: 0.9, ease: "power3" }),
            depth,
          };
        });
        const hero = el.querySelector<HTMLElement>(".lp-hero");
        const onMove = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          movers.forEach((m) => {
            m.x(nx * 22 * m.depth);
            m.y(ny * 16 * m.depth);
          });
        };
        hero?.addEventListener("pointermove", onMove);

        gsap.to(q(".lp-hero-copy"), {
          yPercent: 14,
          opacity: 0.28,
          ease: "none",
          scrollTrigger: { trigger: ".lp-hero", start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(q(".lp-hero-stage"), {
          yPercent: -10,
          ease: "none",
          scrollTrigger: { trigger: ".lp-hero", start: "top top", end: "bottom top", scrub: true },
        });

        return () => {
          hero?.removeEventListener("pointermove", onMove);
        };
      });

      const reveals = q<HTMLElement>("[data-reveal]");
      gsap.set(reveals, { y: 36, opacity: 0, scale: 0.98 });
      ScrollTrigger.batch(reveals, {
        start: "top 88%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 1,
            ease: "expo.out",
            stagger: 0.08,
            overwrite: true,
            clearProps: "transform",
          }),
      });

      q<HTMLElement>("[data-split]").forEach((heading) => {
        gsap.from(heading.querySelectorAll(".lp-line > span"), {
          yPercent: 110,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.08,
          scrollTrigger: { trigger: heading, start: "top 85%", once: true },
        });
      });

      const words = q<HTMLElement>(".lp-manifesto .lp-word");
      if (words.length) {
        gsap.fromTo(
          words,
          { opacity: 0.14 },
          {
            opacity: 1,
            stagger: 0.05,
            ease: "none",
            scrollTrigger: { trigger: ".lp-manifesto", start: "top 75%", end: "bottom 55%", scrub: true },
          },
        );
      }

      const manifestoPills = q<HTMLElement>(".lp-manifesto .lp-pill");
      if (manifestoPills.length) {
        gsap.fromTo(
          manifestoPills,
          { opacity: 0.28, scale: 0.94 },
          {
            opacity: 1,
            scale: 1,
            stagger: 0.12,
            ease: "none",
            scrollTrigger: { trigger: ".lp-manifesto", start: "top 72%", end: "bottom 58%", scrub: true },
          },
        );
      }

      const planCards = q<HTMLElement>(".lp-plan article");
      if (planCards.length) {
        gsap.set(planCards, { y: 52, rotateX: 10, opacity: 0, transformPerspective: 900 });
        ScrollTrigger.batch(planCards, {
          start: "top 86%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              y: 0,
              rotateX: 0,
              opacity: 1,
              duration: 1,
              ease: "expo.out",
              stagger: 0.12,
              overwrite: true,
              clearProps: "transform",
            }),
        });
      }

      q<HTMLElement>("[data-speed]").forEach((node) => {
        const speed = Number(node.dataset.speed);
        gsap.to(node, {
          yPercent: speed * -28,
          ease: "none",
          scrollTrigger: { trigger: node.parentElement ?? node, start: "top bottom", end: "bottom top", scrub: true },
        });
      });

      q<HTMLElement>(".lp-showcase, .lp-engineering, .lp-steps, .lp-pricing").forEach((section) => {
        gsap.fromTo(
          section,
          { scale: 0.985 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: section, start: "top 92%", end: "top 55%", scrub: true },
          },
        );
      });

      const features = q<HTMLElement>(".lp-features")[0];
      const featuresWrap = q<HTMLElement>(".lp-features .lp-wrap")[0];
      if (features && featuresWrap) {
        gsap.fromTo(
          featuresWrap,
          { scale: 0.985 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: features, start: "top 92%", end: "top 55%", scrub: true },
          },
        );
      }

      const waves = q<HTMLElement>(".lp-wave");
      waves.forEach((wave, index) => {
        gsap.to(wave, {
          y: index % 2 ? 8 : -8,
          duration: 3.2,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
      });

      const pulses = q<SVGCircleElement>(".lp-uml-pulse");
      pulses.forEach((pulse, index) => {
        const vertical = pulse.classList.contains("is-down");
        gsap.fromTo(
          pulse,
          { attr: vertical ? { cy: 12 } : { cx: 12 } },
          {
            attr: vertical ? { cy: 44 } : { cx: 60 },
            duration: 1.8,
            repeat: -1,
            ease: "none",
            delay: (index % 4) * 0.22,
          },
        );
      });

      requestAnimationFrame(() => ScrollTrigger.refresh());

      const failsafe = window.setTimeout(settle, 4000);

      return () => {
        window.clearTimeout(failsafe);
        el.removeEventListener("click", onLeave);
        el.removeEventListener("click", onAnchor);
        window.removeEventListener("pageshow", onShow);
        gsap.ticker.remove(raf);
        lenis.destroy();
        mm.revert();
        html.classList.remove("lp-motion");
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className="lp">
      {children}
      <div className="lp-curtain" aria-hidden="true">
        <span>CTRL Business</span>
      </div>
    </div>
  );
}

export const landingBootScript = `(function(){try{var d=document.documentElement;if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.classList.add('lp-motion');setTimeout(function(){if(!window.__lpReady)d.classList.remove('lp-motion')},3000)}catch(e){}})();`;
