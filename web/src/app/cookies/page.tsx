import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { CookiePreferencesButton } from "@/components/cookies/cookie-preferences-button";
import { cookieCopy } from "@/components/cookies/cookie-copy";

export const metadata: Metadata = {
  title: "Informativa sui Cookie — CTRL Business",
  description:
    "Informativa sui cookie di CTRL Business: titolare CTRL Agency, categorie, durata e gestione del consenso.",
};

const COOKIE_ROWS = [
  {
    name: "better-auth.session_token",
    type: "Tecnico",
    purpose: "Mantiene la sessione autenticata Better Auth.",
    duration: "7 giorni",
    storage: "Cookie HTTP",
  },
  {
    name: "better-auth.session_data",
    type: "Tecnico",
    purpose: "Cache tecnica della sessione, quando emessa da Better Auth.",
    duration: "7 giorni",
    storage: "Cookie HTTP",
  },
  {
    name: "ctrl_cookie_consent",
    type: "Tecnico",
    purpose: "Memorizza versione, data e scelte di consenso cookie.",
    duration: "180 giorni",
    storage: "Cookie + localStorage",
  },
  {
    name: "ctrl_locale",
    type: "Tecnico",
    purpose: "Ricorda la lingua scelta esplicitamente dall'utente (IT/EN).",
    duration: "365 giorni",
    storage: "Cookie HTTP",
  },
  {
    name: "gcal_oauth_state",
    type: "Tecnico",
    purpose: "Protegge il collegamento Google Calendar da richieste CSRF.",
    duration: "10 minuti",
    storage: "Cookie HTTP",
  },
  {
    name: "ctrl-sidebar-collapsed",
    type: "Preferenze",
    purpose: "Ricorda se la sidebar dell'app è compressa.",
    duration: "Fino a revoca",
    storage: "localStorage",
  },
  {
    name: "ctrl-calendar-reminders / ctrl-calendar-meet",
    type: "Preferenze",
    purpose: "Memorizza le preferenze di promemoria e Meet nel calendario.",
    duration: "Fino a revoca",
    storage: "localStorage",
  },
  {
    name: "ctrl-results-revenue-target / ctrl-results-customers-target",
    type: "Preferenze",
    purpose: "Salva gli obiettivi mensili impostati nella schermata Risultati.",
    duration: "Fino a revoca",
    storage: "localStorage",
  },
] as const;

export default function CookiesPage() {
  return (
    <main className="cookie-policy">
      <div className="cookie-policy-inner">
        <Link href="/" className="cookie-policy-logo">
          <Logo />
        </Link>
        <p className="cookie-policy-kicker">CTRL Business · Documento legale</p>
        <h1>Informativa sui Cookie</h1>
        <p className="cookie-policy-lead">
          Questa informativa descrive come CTRL Business utilizza cookie e strumenti di
          memorizzazione locale, in conformità al Regolamento (UE) 2016/679 (GDPR), alla
          Direttiva ePrivacy, al D.Lgs. 196/2003 come modificato dal D.Lgs. 101/2018 e alle
          Linee guida cookie del Garante per la protezione dei dati personali.
        </p>
        <p className="cookie-policy-meta">Ultimo aggiornamento: 23 dicembre 2026</p>

        <section className="cookie-policy-card">
          <h2>Titolare del trattamento</h2>
          <p>
            Il titolare è <strong>CTRL Agency</strong>, Aosta, Italia. Sito:{" "}
            <a href="https://ctrlagency.dev" target="_blank" rel="noopener noreferrer">
              https://ctrlagency.dev
            </a>
            . Per richieste privacy:{" "}
            <a href="mailto:vendite@ctrlagency.dev">vendite@ctrlagency.dev</a> e{" "}
            <a href="mailto:amministrazione@ctrlagency.dev">amministrazione@ctrlagency.dev</a>.
          </p>
        </section>

        <section className="cookie-policy-card">
          <h2>Cosa sono cookie e storage locale</h2>
          <p>
            I cookie sono piccoli file di testo salvati sul dispositivo. CTRL Business usa anche
            <code> localStorage </code>
            per alcune preferenze di interfaccia. I cookie tecnici sono necessari a erogare il
            servizio richiesto. I cookie di preferenze e quelli analitici vengono attivati solo
            dopo un consenso libero, specifico, informato e revocabile.
          </p>
        </section>

        <section className="cookie-policy-card">
          <h2>Categorie utilizzate</h2>
          <ul>
            <li>
              <strong>Tecnici e strettamente necessari.</strong> Sessione Better Auth, sicurezza,
              lingua scelta e memorizzazione del consenso. Sempre attivi.
            </li>
            <li>
              <strong>Preferenze e funzionalità.</strong> Stato dell&apos;interfaccia, come sidebar
              compressa, layout e obiettivi mensili. Attivi solo con consenso.
            </li>
            <li>
              <strong>Analitici e di performance.</strong> Statistiche aggregate. Nessuno strumento
              di analisi è attualmente installato; la categoria resta disponibile per un eventuale
              uso futuro solo previo consenso.
            </li>
          </ul>
        </section>

        <section className="cookie-policy-card">
          <h2>Elenco dei cookie e delle chiavi utilizzate</h2>
          <div className="cookie-policy-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Tipo</th>
                  <th>Finalità</th>
                  <th>Durata</th>
                  <th>Supporto</th>
                </tr>
              </thead>
              <tbody>
                {COOKIE_ROWS.map((row) => (
                  <tr key={row.name}>
                    <td>
                      <code>{row.name}</code>
                    </td>
                    <td>{row.type}</td>
                    <td>{row.purpose}</td>
                    <td>{row.duration}</td>
                    <td>{row.storage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="cookie-policy-card">
          <h2>Durata del consenso</h2>
          <p>
            Le scelte di consenso sono conservate per 180 giorni, in linea con l&apos;indicazione
            del Garante Privacy di rinnovare la richiesta dopo sei mesi, oppure fino a revoca o
            modifica da parte tua. Alla scadenza il banner viene riproposto.
          </p>
        </section>

        <section className="cookie-policy-card">
          <h2>Come gestire o revocare il consenso</h2>
          <p>
            Puoi cambiare idea in qualsiasi momento da questa pagina, dal footer del sito
            (Preferenze Cookie) o cancellando i cookie dal browser. La revoca non pregiudica la
            liceità del trattamento basato sul consenso prestato prima della revoca.
          </p>
          <CookiePreferencesButton className="cookie-btn cookie-btn-primary ui-lift" label={cookieCopy.managePreferences} />
        </section>

        <section className="cookie-policy-card">
          <h2>Gestione dal browser</h2>
          <p>
            Puoi bloccare o cancellare i cookie dalle impostazioni del browser. La disattivazione
            dei cookie tecnici può impedire l&apos;accesso all&apos;area riservata. Guide utili:
            Chrome, Firefox, Safari ed Edge mettono a disposizione una sezione Privacy o Cookie
            nelle rispettive impostazioni.
          </p>
        </section>

        <section className="cookie-policy-card">
          <h2>Diritti e informative collegate</h2>
          <p>
            Per i diritti GDPR (accesso, rettifica, cancellazione, portabilità, opposizione) consulta
            l&apos;
            <Link href="/privacy">informativa privacy</Link> e il Privacy Center nell&apos;area
            riservata. I termini di servizio sono disponibili alla pagina{" "}
            <Link href="/termini">Termini</Link>.
          </p>
        </section>

        <Link href="/" className="cookie-policy-back">
          Torna alla home
        </Link>
      </div>
    </main>
  );
}
