"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { LandingLangSwitch } from "./lang-switch";
import { LandingMobileNav } from "./mobile-nav";

export function LandingNav({
  links,
  login,
  cta,
  menuLabel,
  closeLabel,
}: {
  links: Array<{ href: string; label: string }>;
  login: string;
  cta: string;
  menuLabel: string;
  closeLabel: string;
}) {
  const navRef = useRef<HTMLElement>(null);
  const clusterRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [widths, setWidths] = useState<{ open: number; closed: number } | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY >= 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const observer = new IntersectionObserver(
      ([entry]) => setHidden(Boolean(entry?.isIntersecting)),
      { rootMargin: "120px 0px 0px 0px", threshold: 0 },
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const cluster = clusterRef.current;
    if (!nav || !cluster) return;

    const measure = () => {
      if (window.innerWidth < 981) {
        setWidths(null);
        nav.style.width = "";
        return;
      }
      const shell = nav.parentElement;
      const wasCollapsed = shell?.classList.contains("is-collapsed") ?? false;
      const previous = nav.style.width;
      shell?.classList.remove("is-collapsed");
      nav.style.width = "max-content";
      cluster.style.display = "none";
      const closed = Math.ceil(Math.max(nav.getBoundingClientRect().width, nav.scrollWidth));
      cluster.style.display = "";
      nav.style.width = "100%";
      const open = Math.ceil(nav.getBoundingClientRect().width);
      nav.style.width = previous;
      if (wasCollapsed) shell?.classList.add("is-collapsed");
      setWidths({ open, closed });
    };

    measure();
    const image = nav.querySelector("img");
    image?.addEventListener("load", measure);
    window.addEventListener("resize", measure);
    return () => {
      image?.removeEventListener("load", measure);
      window.removeEventListener("resize", measure);
    };
  }, [links, login, cta]);

  const collapsed = scrolled && !engaged && !hidden;
  const width = widths ? (collapsed ? widths.closed : widths.open) : undefined;

  return (
    <div className={`lp-nav-shell${collapsed ? " is-collapsed" : ""}${hidden ? " is-hidden" : ""}`}>
      <header
        ref={navRef}
        className="lp-nav"
        style={width ? { width } : undefined}
        onMouseEnter={() => setEngaged(true)}
        onMouseLeave={() => setEngaged(false)}
        onFocusCapture={() => setEngaged(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setEngaged(false);
        }}
      >
        <Link href="#top" className="lp-nav-logo" aria-label="CTRL Business">
          <span className="lp-logo-chip">
            <Logo />
          </span>
        </Link>
        <div className="lp-nav-cluster" ref={clusterRef}>
          <nav aria-label="Sezioni">
            {links.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </nav>
          <LandingLangSwitch />
        </div>
        <div className="lp-nav-actions">
          <Link href="/login" className="lp-nav-login" data-lp-leave="">
            {login}
          </Link>
          <Link href="/register" className="lp-btn lp-btn-violet lp-btn-sm" data-lp-leave="">
            <span>{cta}</span>
            <span className="lp-btn-icon" aria-hidden="true">
              <ArrowUpRight size={16} strokeWidth={2.4} />
            </span>
          </Link>
        </div>
        <LandingMobileNav
          links={links}
          login={login}
          cta={cta}
          menuLabel={menuLabel}
          closeLabel={closeLabel}
        />
      </header>
    </div>
  );
}
