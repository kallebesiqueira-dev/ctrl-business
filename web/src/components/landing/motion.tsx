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

      if (reduce) {
        html.classList.remove("lp-motion");
        gsap.set(q("[data-reveal], .lp-line > span, .lp-word"), { clearProps: "all", opacity: 1, y: 0 });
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
        lenis.scrollTo(node as HTMLElement, { offset: -12, duration: 1.2 });
        history.replaceState(null, "", target);
      };
      el.addEventListener("click", onAnchor);

      const intro = gsap.timeline({
        defaults: { ease: "expo.out" },
        onStart: () => html.classList.remove("lp-motion"),
      });
      intro
        .from(q(".lp-nav"), { y: -40, opacity: 0, duration: 0.9 }, 0)
        .from(q(".lp-hero-kicker"), { y: 20, opacity: 0, duration: 0.8 }, 0.1)
        .from(q(".lp-hero h1 .lp-line > span"), { yPercent: 110, duration: 1.1, stagger: 0.08 }, 0.12)
        .from(q(".lp-hero-sub, .lp-hero-actions, .lp-hero-proof"), { y: 24, opacity: 0, duration: 0.9, stagger: 0.07 }, 0.45)
        .from(q(".lp-float"), { y: 80, opacity: 0, rotate: (i) => (i % 2 ? 8 : -8), duration: 1.2, stagger: 0.09 }, 0.3);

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
        const tilt = el.querySelector<HTMLElement>(".lp-hero-stage .lp-tilt");
        const onMove = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          movers.forEach((m) => {
            m.x(nx * 26 * m.depth);
            m.y(ny * 20 * m.depth);
          });
          if (tilt) {
            gsap.to(tilt, {
              rotateY: nx * 10,
              rotateX: ny * -8,
              transformPerspective: 1400,
              duration: 0.6,
              ease: "power3",
              overwrite: "auto",
            });
          }
        };
        hero?.addEventListener("pointermove", onMove);

        gsap.to(q(".lp-hero-copy"), {
          yPercent: 16,
          opacity: 0.25,
          ease: "none",
          scrollTrigger: { trigger: ".lp-hero", start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(q(".lp-hero-stage"), {
          yPercent: -8,
          ease: "none",
          scrollTrigger: { trigger: ".lp-hero", start: "top top", end: "bottom top", scrub: true },
        });

        const cards = q<HTMLElement>(".lp-showcase .lp-tilt");
        const onCardMove = (event: PointerEvent) => {
          const card = (event.currentTarget as HTMLElement) ?? null;
          if (!card) return;
          const rect = card.getBoundingClientRect();
          const nx = (event.clientX - rect.left) / rect.width - 0.5;
          const ny = (event.clientY - rect.top) / rect.height - 0.5;
          gsap.to(card, { rotateY: nx * 8, rotateX: ny * -6, transformPerspective: 1200, duration: 0.45, ease: "power3" });
        };
        const onCardLeave = (event: PointerEvent) => {
          gsap.to(event.currentTarget as HTMLElement, { rotateY: 0, rotateX: 0, duration: 0.5, ease: "power3" });
        };
        cards.forEach((card) => {
          card.addEventListener("pointermove", onCardMove);
          card.addEventListener("pointerleave", onCardLeave);
        });

        return () => {
          hero?.removeEventListener("pointermove", onMove);
          cards.forEach((card) => {
            card.removeEventListener("pointermove", onCardMove);
            card.removeEventListener("pointerleave", onCardLeave);
          });
        };
      });

      const reveals = q<HTMLElement>("[data-reveal]");
      gsap.set(reveals, { y: 48, opacity: 0 });
      ScrollTrigger.batch(reveals, {
        start: "top 88%",
        once: true,
        onEnter: (batch) => gsap.to(batch, { y: 0, opacity: 1, duration: 1, ease: "expo.out", stagger: 0.08, overwrite: true }),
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

      q<HTMLElement>("[data-speed]").forEach((node) => {
        const speed = Number(node.dataset.speed);
        gsap.to(node, {
          yPercent: speed * -30,
          ease: "none",
          scrollTrigger: { trigger: node.parentElement ?? node, start: "top bottom", end: "bottom top", scrub: true },
        });
      });

      const bands = q<HTMLElement>(".lp-band-track");
      const skew = gsap.quickTo(bands, "skewX", { duration: 0.5, ease: "power3" });
      ScrollTrigger.create({
        onUpdate: (self) => skew(gsap.utils.clamp(-8, 8, self.getVelocity() / -260)),
      });

      const pulses = q<SVGCircleElement>(".lp-uml-pulse");
      pulses.forEach((pulse, index) => {
        gsap.fromTo(
          pulse,
          { attr: { cx: 12 } },
          { attr: { cx: 60 }, duration: 2.2, repeat: -1, ease: "none", delay: index * 0.28 },
        );
      });

      requestAnimationFrame(() => ScrollTrigger.refresh());

      const failsafe = window.setTimeout(() => {
        html.classList.remove("lp-motion");
        gsap.set(q("[data-reveal]"), { opacity: 1, y: 0 });
      }, 4000);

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
