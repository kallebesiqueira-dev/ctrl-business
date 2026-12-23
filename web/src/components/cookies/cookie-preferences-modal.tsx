"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cookieCopy } from "./cookie-copy";
import { useCookieConsent } from "./cookie-consent-provider";

function ConsentToggle({
  checked,
  disabled,
  labelledBy,
  onChange,
}: {
  checked: boolean;
  disabled?: boolean;
  labelledBy: string;
  onChange?: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={`cookie-toggle${checked ? " is-on" : ""}${disabled ? " is-locked" : ""}`}
    >
      <span className="cookie-toggle-thumb" />
    </button>
  );
}

export function CookiePreferencesModal() {
  const { preferencesOpen, consent, closePreferences, savePreferences, acceptAll, rejectOptional } =
    useCookieConsent();
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const [draftPreferences, setDraftPreferences] = useState<boolean | null>(null);
  const [draftAnalytics, setDraftAnalytics] = useState<boolean | null>(null);
  const preferences = draftPreferences ?? consent?.preferences ?? false;
  const analytics = draftAnalytics ?? consent?.analytics ?? false;

  function resetDrafts() {
    setDraftPreferences(null);
    setDraftAnalytics(null);
  }

  function handleClose() {
    resetDrafts();
    closePreferences();
  }

  useEffect(() => {
    if (!preferencesOpen) return;
    previouslyFocused.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = dialogRef.current;
    const focusable = dialog?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    focusable?.[0]?.focus();

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setDraftPreferences(null);
        setDraftAnalytics(null);
        closePreferences();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const items = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
      );
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = originalOverflow;
      previouslyFocused.current?.focus();
    };
  }, [closePreferences, preferencesOpen]);

  if (!preferencesOpen) return null;

  return (
    <div className="cookie-modal-root">
      <button
        type="button"
        className="cookie-modal-backdrop"
        aria-label={cookieCopy.close}
        onClick={handleClose}
      />
      <div
        ref={dialogRef}
        className="cookie-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="cookie-modal-head">
          <h2 id={titleId}>{cookieCopy.modalTitle}</h2>
          <button type="button" className="cookie-modal-close" onClick={handleClose}>
            {cookieCopy.close}
          </button>
        </div>
        <p className="cookie-modal-lead">{cookieCopy.modalLead}</p>

        <div className="cookie-category">
          <div className="cookie-category-copy">
            <h3 id="cookie-cat-necessary">{cookieCopy.necessaryTitle}</h3>
            <p>{cookieCopy.necessaryBody}</p>
            <span className="cookie-locked-label">{cookieCopy.necessaryLocked}</span>
          </div>
          <ConsentToggle checked disabled labelledBy="cookie-cat-necessary" />
        </div>

        <div className="cookie-category">
          <div className="cookie-category-copy">
            <h3 id="cookie-cat-preferences">{cookieCopy.preferencesTitle}</h3>
            <p>{cookieCopy.preferencesBody}</p>
          </div>
          <ConsentToggle
            checked={preferences}
            labelledBy="cookie-cat-preferences"
            onChange={setDraftPreferences}
          />
        </div>

        <div className="cookie-category">
          <div className="cookie-category-copy">
            <h3 id="cookie-cat-analytics">{cookieCopy.analyticsTitle}</h3>
            <p>{cookieCopy.analyticsBody}</p>
          </div>
          <ConsentToggle
            checked={analytics}
            labelledBy="cookie-cat-analytics"
            onChange={setDraftAnalytics}
          />
        </div>

        <div className="cookie-modal-actions">
          <button
            type="button"
            className="cookie-btn cookie-btn-primary ui-lift"
            onClick={() => {
              resetDrafts();
              savePreferences({ preferences, analytics });
            }}
          >
            {cookieCopy.savePreferences}
          </button>
          <button
            type="button"
            className="cookie-btn cookie-btn-primary ui-lift"
            onClick={() => {
              resetDrafts();
              rejectOptional();
            }}
          >
            {cookieCopy.rejectOptional}
          </button>
          <button
            type="button"
            className="cookie-btn cookie-btn-outline ui-lift"
            onClick={() => {
              resetDrafts();
              acceptAll();
            }}
          >
            {cookieCopy.acceptAll}
          </button>
        </div>
      </div>
    </div>
  );
}
