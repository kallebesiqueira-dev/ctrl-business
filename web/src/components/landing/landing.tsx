import type { ReactNode } from "react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowUpRight, Check, Mail } from "lucide-react";
import { AmbientWaves } from "@/components/background/ambient-waves";
import { Logo } from "@/components/brand/logo";
import { LandingMotion, landingBootScript } from "./motion";
import { LandingLangSwitch } from "./lang-switch";
import { FeatureShowcase } from "./feature-showcase";
import { EngineeringFlow } from "./engineering-flow";
import { PricingPlans } from "./pricing";
import { Faq } from "./faq";
import { FooterWordmark } from "./footer-wordmark";

function Lines({ lines }: { lines: ReactNode[] }) {
  return (
    <>
      {lines.map((line, i) => (
        <span className="lp-line" key={i}>
          <span>{line}</span>
        </span>
      ))}
    </>
  );
}

function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((word, i) => (
        <span className="lp-word" key={`${word}-${i}`}>
          {word}{" "}
        </span>
      ))}
    </>
  );
}

const BAND_COPIES = 8;

function Squiggle() {
  return (
    <svg className="lp-squiggle" viewBox="0 0 180 120" fill="none" aria-hidden="true">
      <path d="M8 20c30-14 62 2 58 26-3 22-36 24-34 6 3-24 52-22 78-4 18 12 30 34 34 56" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      <path d="M128 96l17 12 9-20" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function FaqStamp({ text }: { text: string }) {
  return (
    <div className="lp-badge lp-badge-faq" aria-hidden="true">
      <svg viewBox="0 0 200 200" className="lp-badge-ring">
        <defs>
          <path id="lp-faq-ring" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <text>
          <textPath href="#lp-faq-ring" startOffset="0">
            {text}
          </textPath>
        </text>
      </svg>
      <span className="lp-badge-core">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/ctrl-business-icon.png" alt="" width={72} height={72} />
      </span>
    </div>
  );
}

function Band({ items, tone, reverse = false }: { items: string[]; tone: "plain" | "violet"; reverse?: boolean }) {
  const row = (hidden: boolean, copy: number) => (
    <div className="lp-band-row" aria-hidden={hidden || undefined}>
      {items.map((item, index) => (
        <span key={`${copy}-${item}`} className={`is-wave-${index % 6}`}>
          {item}
          <i>✺</i>
        </span>
      ))}
    </div>
  );
  return (
    <div className={`lp-band is-${tone}${reverse ? " is-reverse" : ""}`}>
      <div className="lp-band-track">
        <div className="lp-band-inner">
          {Array.from({ length: BAND_COPIES }, (_, copy) => row(copy > 0, copy))}
        </div>
      </div>
    </div>
  );
}

const SHOTS = {
  home: "/images/landing/dashboard-home.webp",
  prospecting: "/images/landing/dashboard-prospecting.webp",
  leads: "/images/landing/dashboard-leads.webp",
  messages: "/images/landing/dashboard-messages.webp",
  results: "/images/landing/dashboard-results.webp",
} as const;

export async function Landing() {
  const t = await getTranslations("landing");
  const tc = await getTranslations("common");
  const year = new Date().getFullYear();

  const showcaseTabs = (t.raw("showcase.tabs") as Array<{ id: keyof typeof SHOTS; label: string; title: string; text: string }>).map(
    (tab) => ({
      ...tab,
      src: SHOTS[tab.id],
    }),
  );

  const plans = (["free", "pro", "premium"] as const).map((id) => ({
    id,
    name: t(`pricing.${id}.name`),
    price: t(`pricing.${id}.price`),
    duration: id === "free" ? t("pricing.free.duration") : undefined,
    features: t.raw(`pricing.${id}.features`) as string[],
    cta: t(`pricing.${id}.cta`),
  }));

  return (
    <LandingMotion>
      <script dangerouslySetInnerHTML={{ __html: landingBootScript }} />
      <a className="skip-link visually-hidden" href="#contenuto">
        {t("skip")}
      </a>
      <div className="lp-page" id="top">
        <section className="lp-hero" aria-labelledby="lp-hero-title">
          <div className="lp-hero-waves">
            <AmbientWaves variant="landing" />
          </div>
          <header className="lp-nav">
            <Link href="#top" className="lp-nav-logo" aria-label="CTRL Business">
              <span className="lp-logo-chip">
                <Logo />
              </span>
            </Link>
            <nav aria-label="Sezioni">
              <a href="#funzionalita">{t("nav.features")}</a>
              <a href="#architettura">{t("nav.engineering")}</a>
              <a href="#come-funziona">{t("nav.how")}</a>
              <a href="#pricing">{t("nav.pricing")}</a>
              <a href="#faq">{t("nav.faq")}</a>
            </nav>
            <div className="lp-nav-actions">
              <LandingLangSwitch />
              <Link href="/login" className="lp-nav-login" data-lp-leave="">
                {tc("login")}
              </Link>
              <Link href="/register" className="lp-btn lp-btn-violet lp-btn-sm" data-lp-leave="">
                <span>{tc("getStarted")}</span>
                <span className="lp-btn-icon" aria-hidden="true">
                  <ArrowUpRight size={16} strokeWidth={2.4} />
                </span>
              </Link>
            </div>
          </header>

          <div className="lp-hero-inner" id="contenuto">
            <div className="lp-hero-stage">
              <div className="lp-float lp-float-shot" data-depth="1">
                <div className="lp-tilt lp-frame">
                  <div className="lp-frame-sheen" aria-hidden="true" />
                  <div className="lp-frame-bar">
                    <span />
                    <span />
                    <span />
                    <p>business.ctrl / home</p>
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={SHOTS.home} alt="" width={1440} height={900} />
                </div>
              </div>
              <div className="lp-float lp-float-chip" data-depth="1.8">
                <div className="lp-toast">
                  <span className="lp-toast-ico">
                    <Check size={16} strokeWidth={3} />
                  </span>
                  <div>
                    <p>Lead qualificati</p>
                    <span>Score IA · live</span>
                  </div>
                </div>
              </div>
              <div className="lp-float lp-float-kpi" data-depth="2.2">
                <div className="lp-toast">
                  <span className="lp-toast-ico">
                    <Check size={16} strokeWidth={3} />
                  </span>
                  <div>
                    <p>Pipeline attiva</p>
                    <span>Kanban · CRM</span>
                  </div>
                </div>
              </div>
              <div className="lp-float lp-float-score" data-depth="1.5">
                <div className="lp-toast">
                  <span className="lp-toast-ico">
                    <Check size={16} strokeWidth={3} />
                  </span>
                  <div>
                    <p>Score IA</p>
                    <span>Qualificazione live</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="lp-hero-copy">
              <p className="lp-hero-kicker">
                <span className="lp-dot" /> {t("hero.kicker")}
              </p>
              <h1 id="lp-hero-title">
                <span className="lp-line">
                  <span>{t("hero.line1")}</span>
                </span>{" "}
                <span className="lp-line">
                  <span className="lp-serif">{t("hero.line2")}</span>
                </span>
              </h1>
              <p className="lp-hero-sub">{t("hero.subtitle")}</p>
              <div className="lp-hero-actions">
                <Link href="/register" className="lp-btn lp-btn-violet" data-lp-leave="">
                  <span>{tc("getStarted")}</span>
                  <span className="lp-btn-icon" aria-hidden="true">
                    <ArrowUpRight size={18} strokeWidth={2.4} />
                  </span>
                </Link>
                <a href="#come-funziona" className="lp-btn lp-btn-ghost">
                  {tc("seeHow")}
                </a>
              </div>
              <ul className="lp-hero-proof">
                {(t.raw("hero.proof") as string[]).map((item) => (
                  <li key={item}>
                    <Check size={15} strokeWidth={3} /> {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <div className="lp-bands" aria-hidden="true">
          <Band items={t.raw("bands.a") as string[]} tone="plain" />
          <Band items={t.raw("bands.b") as string[]} tone="violet" reverse />
        </div>

        <section className="lp-manifesto" aria-label={t("manifesto.eyebrow")}>
          <div className="lp-wrap is-center">
            <p className="lp-eyebrow">
              <span>01</span> {t("manifesto.eyebrow")}
            </p>
            <p className="lp-manifesto-text">
              <Words text={t("manifesto.text")} />{" "}
              <span className="lp-pill is-violet">
                <Words text={t("manifesto.pillA")} />
              </span>{" "}
              <Words text={t("manifesto.mid")} />{" "}
              <span className="lp-pill is-soft">
                <Words text={t("manifesto.pillB")} />
              </span>{" "}
              <Words text={t("manifesto.end")} />{" "}
              <em>
                <Words text={t("manifesto.close")} />
              </em>
            </p>
          </div>
        </section>

        <section className="lp-features" id="funzionalita" aria-labelledby="lp-feat-title">
          <div className="lp-wrap">
            <div className="lp-section-head is-row">
              <div>
              <p className="lp-eyebrow">
                <span>02</span> {t("showcase.eyebrow")}
              </p>
              <h2 id="lp-feat-title" className="lp-display" data-split="">
                <Lines
                  lines={[
                    t("showcase.title1"),
                    <>
                      {t("showcase.title2")} <span className="lp-pill is-violet">{t("showcase.titleAccent")}</span>
                    </>,
                  ]}
                />
              </h2>
              </div>
              <p className="lp-lead">{t("hero.subtitle")}</p>
            </div>
            <div className="lp-bento">
              <article className="lp-tile is-dark is-wide is-phone" data-reveal="">
                <p className="lp-tile-tag">{t("maps.title")}</p>
                <h3>{t("qualification.title")}</h3>
                <p>{t("maps.text")}</p>
                <div className="lp-phone" aria-hidden="true">
                  <span className="lp-phone-island" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/landing-mobile-app.png" alt="" width={390} height={844} />
                </div>
              </article>
              <article className="lp-tile is-violet is-narrow is-portrait" data-reveal="">
                <p className="lp-tile-tag">{t("communication.title")}</p>
                <h3>{t("segments.title")}</h3>
                <p>{t("communication.text")}</p>
                <div className="lp-tile-portrait">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/landing-bento-woman.webp" alt="" width={1278} height={1231} />
                </div>
              </article>
              {(
                [
                  { title: t("results.title"), text: t("results.text") },
                  { title: t("agents.title"), text: t("agents.subtitle") },
                  { title: t("flow.title"), text: t("flow.subtitle") },
                ] as const
              ).map((card, index) => (
                <article key={card.title} className="lp-tile is-third lp-feature-card" data-reveal="">
                  <div className="lp-feature-top">
                    <span className={`lp-num is-${index + 1}`}>{String(index + 1).padStart(2, "0")}</span>
                    <span className="lp-tilt-pill">
                      <i />
                      {(t.raw("bentoCards") as Array<{ tag: string }>)[index]?.tag}
                    </span>
                  </div>
                  <h3>{card.title}</h3>
                  <p>{card.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-showcase" aria-labelledby="lp-show-title">
          <div className="lp-wrap">
            <div className="lp-section-head">
              <p className="lp-eyebrow">
                <span>03</span> Dashboard
              </p>
              <h2 id="lp-show-title" className="lp-display is-sm" data-split="">
                <Lines lines={[t("results.title")]} />
              </h2>
            </div>
            <FeatureShowcase tabs={showcaseTabs} />
          </div>
        </section>

        <section className="lp-engineering" id="architettura" aria-labelledby="lp-eng-title">
          <div className="lp-wrap">
            <div className="lp-section-head is-center">
              <p className="lp-eyebrow">
                <span>04</span> {t("engineering.eyebrow")}
              </p>
              <h2 id="lp-eng-title" className="lp-display is-sm" data-split="">
                <Lines
                  lines={[
                    t("engineering.title1"),
                    <>
                      {t("engineering.title2")} <span className="lp-serif">{t("engineering.titleAccent")}</span>
                    </>,
                  ]}
                />
              </h2>
              <p className="lp-lead" style={{ marginInline: "auto" }}>{t("engineering.lead")}</p>
            </div>
            <EngineeringFlow
              nodes={t.raw("engineering.nodes") as Array<{ id: string; tag: string; title: string; summary: string; detail: string }>}
              live={t("engineering.live")}
              input={t("engineering.input")}
              output={t("engineering.output")}
            />
          </div>
        </section>

        <section className="lp-steps" id="come-funziona" aria-labelledby="lp-steps-title">
          <div className="lp-wrap">
            <div className="lp-section-head lp-steps-head">
              <div>
                <p className="lp-eyebrow">
                  <span>05</span> {t("howEditorial.eyebrow")}
                </p>
                <h2 id="lp-steps-title" className="lp-display" data-split="">
                  <Lines
                    lines={[
                      t("howEditorial.title1"),
                      <>
                        {t("howEditorial.title2")} <span className="lp-pill is-violet">{t("howEditorial.titleAccent")}</span>
                      </>,
                    ]}
                  />
                </h2>
              </div>
              <Squiggle />
            </div>
            <ol className="lp-step-grid">
              {[0, 1, 2].map((i) => (
                <li key={i} className="lp-step" data-reveal="">
                  <div className="lp-feature-top">
                    <span className={`lp-num is-${i + 1}`}>{String(i + 1).padStart(2, "0")}</span>
                    <span className="lp-tilt-pill">
                      <i />
                      {(t.raw("howEditorial.tags") as string[])[i]}
                    </span>
                  </div>
                  <h3>{t(`how.steps.${i}.title`)}</h3>
                  <p>{t(`how.steps.${i}.text`)}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="lp-pricing" id="pricing" aria-labelledby="lp-price-title">
          <div className="lp-wrap">
            <div className="lp-section-head is-center">
              <p className="lp-eyebrow is-light">
                <span>06</span> {t("pricingEditorial.eyebrow")}
              </p>
              <h2 id="lp-price-title" className="lp-display" data-split="">
                <Lines lines={[t("pricingEditorial.title1"), t("pricingEditorial.title2")]} />
              </h2>
              <p className="lp-lead" style={{ marginInline: "auto", color: "rgb(255 255 255 / 0.72)" }}>
                {t("pricing.subtitle")}
              </p>
            </div>
            <PricingPlans plans={plans} perMonth={tc("perMonth")} popular={tc("mostPopular")} />
          </div>
        </section>

        <section className="lp-faq" id="faq" aria-labelledby="lp-faq-title">
          <div className="lp-wrap lp-faq-grid">
            <div className="lp-faq-side">
              <p className="lp-eyebrow">
                <span>07</span> {t("faqEditorial.eyebrow")}
              </p>
              <h2 id="lp-faq-title" className="lp-display is-sm" data-split="">
                <Lines
                  lines={[
                    t("faqEditorial.title1"),
                    <span className="lp-pill is-violet" key="faq-accent">
                      {t("faqEditorial.titleAccent")}
                    </span>,
                  ]}
                />
              </h2>
              <p className="lp-faq-lead">
                {t("faqEditorial.lead")} <a href="mailto:vendite@ctrlagency.dev">vendite@ctrlagency.dev</a>.
              </p>
              <FaqStamp text={t("faqEditorial.stamp")} />
            </div>
            <Faq items={t.raw("faq.items") as Array<{ q: string; a: string }>} />
          </div>
        </section>

        <section className="lp-final" aria-labelledby="lp-final-title">
          <div className="lp-wrap lp-final-inner is-center">
            <span className="lp-sticker">{t("finalEditorial.sticker")}</span>
            <h2 id="lp-final-title" className="lp-display is-xl" data-split="">
              <Lines
                lines={[
                  t("finalEditorial.title1"),
                  <>
                    {t("finalEditorial.title2")} <span className="lp-serif">{t("finalEditorial.titleAccent")}</span>
                  </>,
                ]}
              />
            </h2>
            <p>{t("finalCta.subtitle")}</p>
            <div className="lp-hero-actions">
              <Link href="/register" className="lp-btn lp-btn-violet lp-btn-lg" data-lp-leave="">
                <span>{t("finalCta.cta")}</span>
                <span className="lp-btn-icon" aria-hidden="true">
                  <ArrowUpRight size={18} strokeWidth={2.4} />
                </span>
              </Link>
            </div>
          </div>
        </section>

        <footer className="lp-footer">
          <div className="lp-wrap lp-footer-inner">
            <div className="lp-footer-brand">
              <span className="lp-logo-chip">
                <Logo />
              </span>
              <a className="lp-footer-mail" href="mailto:vendite@ctrlagency.dev">
                <Mail size={16} /> vendite@ctrlagency.dev
              </a>
            </div>
            <nav aria-label="Footer" className="lp-footer-links">
              <a href="/login" data-lp-leave="">
                {tc("login")}
              </a>
              <a href="/termini">{t("footer.terms")}</a>
              <a href="/privacy">{t("footer.privacy")}</a>
            </nav>
          </div>
          <div className="lp-wrap lp-footer-bottom">
            <span>
              © {year} CTRL® Business. {tc("allRightsReserved")}
            </span>
          </div>
          <FooterWordmark />
        </footer>
      </div>
    </LandingMotion>
  );
}
