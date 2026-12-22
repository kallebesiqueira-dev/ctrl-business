import type { ReactNode } from "react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowUpRight, BellRing, Check, Mail, Smartphone, Zap, type LucideIcon } from "lucide-react";
import { AmbientWaves } from "@/components/background/ambient-waves";
import { Logo } from "@/components/brand/logo";
import { LandingMotion, landingBootScript } from "./motion";
import { LandingLangSwitch } from "./lang-switch";
import { FeatureShowcase } from "./feature-showcase";
import { EngineeringFlow } from "./engineering-flow";
import { PricingPlans } from "./pricing";
import { Faq } from "./faq";
import { FooterWordmark } from "./footer-wordmark";
import { Phone3D } from "./phone-3d";
import { Tilt3D } from "./tilt-3d";
import { WaveMarquee } from "./wave-marquee";
import { LandingMobileNav } from "./mobile-nav";

const FLAGSHIP_ICONS: Record<string, LucideIcon> = {
  zap: Zap,
  phone: Smartphone,
  bell: BellRing,
};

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

function SectionWave({ edge }: { edge: "top" | "bottom" }) {
  const d =
    edge === "top"
      ? "M0 0H1440V28C1260 92 1080 4 900 40C720 96 540 8 360 46C180 98 90 18 0 52Z"
      : "M0 104H1440V70C1260 8 1080 98 900 58C720 6 540 96 360 54C180 4 90 86 0 48Z";
  return (
    <svg className={`lp-features-wave is-${edge}`} viewBox="0 0 1440 104" preserveAspectRatio="none" aria-hidden="true">
      <path d={d} />
    </svg>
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

  const showcaseTabs = (t.raw("showcase.tabs") as Array<{
    id: keyof typeof SHOTS;
    label: string;
    eyebrow: string;
    icon: string;
    titleLead: string;
    titleAccent: string;
    text: string;
    highlights: Array<{ icon: string; label: string }>;
  }>).map(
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
    line: t(`pricing.${id}.line`),
    billing: t(`pricing.${id}.billing`),
    limits: t.raw(`pricing.${id}.limits`) as string[],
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
            <LandingMobileNav
              links={[
                { href: "#funzionalita", label: t("nav.features") },
                { href: "#architettura", label: t("nav.engineering") },
                { href: "#come-funziona", label: t("nav.how") },
                { href: "#pricing", label: t("nav.pricing") },
                { href: "#faq", label: t("nav.faq") },
              ]}
              login={tc("login")}
              cta={tc("getStarted")}
              menuLabel={t("nav.menu")}
              closeLabel={t("nav.close")}
            />
          </header>

          <div className="lp-hero-inner" id="contenuto">
            <div className="lp-hero-stage">
              <div className="lp-float lp-float-shot" data-depth="1">
                <Tilt3D className="lp-tilt lp-frame" max={7}>
                  <div className="lp-frame-bar">
                    <span />
                    <span />
                    <span />
                    <p>business.ctrl / home</p>
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={SHOTS.home} alt="" width={1440} height={900} />
                </Tilt3D>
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
          <svg className="lp-bands-floor" viewBox="0 0 1600 200" preserveAspectRatio="none">
            <path d="M0 200V140.3L20 140.7L40 139.9L60 138.1L80 135.4L100 132L120 128.1L140 124L160 128.1L180 132L200 135.4L220 138.1L240 139.9L260 140.7L280 140.3L300 138.5L320 135.2L340 130.4L360 124L380 131L400 137.5L420 143.5L440 148.9L460 153.7L480 157.8L500 161.3L520 164L540 165.9L560 167.1L580 167.5L600 167.1L620 165.9L640 164L660 161.3L680 157.8L700 153.7L720 148.9L740 143.5L760 137.5L780 131L800 124L820 131L840 137.5L860 143.5L880 148.9L900 153.7L920 157.8L940 161.3L960 164L980 165.9L1000 167.1L1020 167.5L1040 167.1L1060 165.9L1080 164L1100 161.3L1120 157.8L1140 153.7L1160 148.9L1180 143.5L1200 137.5L1220 131L1240 124L1260 131L1280 137.5L1300 143.5L1320 148.9L1340 153.7L1360 157.8L1380 161.3L1400 164L1420 165.9L1440 167.1L1460 167.5L1480 167.1L1500 165.9L1520 164L1540 161.3L1560 157.8L1580 153.7L1600 148.9V200Z" />
          </svg>
          <WaveMarquee items={t.raw("bands.a") as string[]} tone="plain" />
          <WaveMarquee items={t.raw("bands.b") as string[]} tone="violet" reverse />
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
          <SectionWave edge="top" />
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
              <p className="lp-lead">{t("showcase.lead")}</p>
            </div>
            <div className="lp-flagship" data-reveal="">
              <Phone3D src="/images/landing-mobile-app.png" pills={t.raw("bentoShowcase.pills") as string[]} />
              <div className="lp-flagship-copy">
                <p className="lp-live-pill">
                  <i />
                  {t("bentoShowcase.kicker")}
                </p>
                <h3>
                  {t("bentoShowcase.titleLead")} <em>{t("bentoShowcase.titleAccent")}</em>
                </h3>
                <p>{t("bentoShowcase.text")}</p>
                <ul className="lp-flagship-chips">
                  {(t.raw("bentoShowcase.chips") as Array<{ icon: string; label: string }>).map((chip) => {
                    const Icon = FLAGSHIP_ICONS[chip.icon] ?? Zap;
                    return (
                      <li key={chip.label}>
                        <span aria-hidden="true">
                          <Icon size={13} strokeWidth={2.4} />
                        </span>
                        {chip.label}
                      </li>
                    );
                  })}
                </ul>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/landing-bento-woman.webp" alt="" width={1278} height={1231} />
              </div>
            </div>
            <div className="lp-bento">
              {(
                [
                  { title: t("results.title"), text: t("results.text") },
                  { title: t("agents.title"), text: t("agents.subtitle") },
                  { title: t("flow.title"), text: t("flow.subtitle") },
                ] as const
              ).map((card, index) => (
                <Tilt3D key={card.title} className="lp-tile is-third lp-feature-card" >
                  <article data-reveal="">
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
                </Tilt3D>
              ))}
            </div>
          </div>
          <SectionWave edge="bottom" />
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
                <li key={i} className="lp-step-slot">
                  <Tilt3D className="lp-step">
                    <div data-reveal="">
                      <div className="lp-feature-top">
                        <span className={`lp-num is-${i + 1}`}>{String(i + 1).padStart(2, "0")}</span>
                        <span className="lp-tilt-pill">
                          <i />
                          {(t.raw("howEditorial.tags") as string[])[i]}
                        </span>
                      </div>
                      <h3>{t(`how.steps.${i}.title`)}</h3>
                      <p>{t(`how.steps.${i}.text`)}</p>
                    </div>
                  </Tilt3D>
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
