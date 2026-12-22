"use client";

import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { LandingLangSwitch } from "./lang-switch";

export function LandingMobileNav({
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
  const [open, setOpen] = useState(false);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="lp-nav-mobile">
      <Link href="/register" className="lp-btn lp-btn-violet lp-btn-sm lp-nav-cta-compact" data-lp-leave="">
        <span>{cta}</span>
      </Link>
      <button
        type="button"
        className="lp-nav-burger"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? closeLabel : menuLabel}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X size={20} strokeWidth={2.4} /> : <Menu size={20} strokeWidth={2.4} />}
      </button>
      {open
        ? createPortal(
            <div className="lp-mobile-menu" id={panelId}>
              <button type="button" className="lp-mobile-backdrop" aria-label={closeLabel} onClick={() => setOpen(false)} />
              <div className="lp-mobile-panel" role="dialog" aria-modal="true" aria-label={menuLabel}>
                <nav aria-label={menuLabel}>
                  {links.map((link) => (
                    <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
                      {link.label}
                    </a>
                  ))}
                </nav>
                <div className="lp-mobile-tools">
                  <LandingLangSwitch />
                  <Link href="/login" className="lp-nav-login" data-lp-leave="" onClick={() => setOpen(false)}>
                    {login}
                  </Link>
                </div>
                <Link href="/register" className="lp-btn lp-btn-violet lp-btn-block" data-lp-leave="" onClick={() => setOpen(false)}>
                  <span>{cta}</span>
                  <span className="lp-btn-icon" aria-hidden="true">
                    ↗
                  </span>
                </Link>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
