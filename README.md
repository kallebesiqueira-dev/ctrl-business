# CTRL® Business

**Find. Qualify. Connect. Grow.**

CTRL Business è una piattaforma SaaS per l'acquisizione intelligente di clienti: ricerca aziende, Google Maps scraping, qualificazione AI dei lead, comunicazione WhatsApp/e-mail, automazioni e analisi dei risultati.

Un prodotto [CTRL Agency](https://ctrlagency.dev). Developed by **kallebesiqueira-dev**.

## Struttura del repository

```
ctrl_business/
├── web/                    # Applicazione Next.js (frontend + API)
│   ├── src/app/            # Route: landing, (auth), app/ (piattaforma)
│   ├── src/components/     # UI, brand, landing, app shell
│   ├── src/db/             # Schema Drizzle multi-tenant + seed
│   ├── src/i18n/           # Internazionalizzazione (it default, en)
│   ├── src/lib/            # Better Auth, utilities
│   ├── src/server/         # Logica server (onboarding tenant)
│   ├── src/config/         # Definizioni piani (seed)
│   └── drizzle/            # Migrazioni SQL generate
└── mockup ctrl business/   # Mockup ufficiali (riferimento design)
```

## Stack

Next.js 16 · TypeScript · Tailwind CSS 4 · Drizzle ORM · Neon PostgreSQL · Better Auth · next-intl · Framer Motion

## Setup

```bash
cd web
npm install
cp .env.example .env.local   # configura DATABASE_URL (Neon) e BETTER_AUTH_SECRET
npm run db:push              # applica lo schema al database
npm run db:seed              # piani (Free/Pro/Premium) + registro agenti AI
npm run dev
```

## Piani

| Piano | Prezzo | Note |
|---|---|---|
| Free | 0 € | 3 giorni di prova, limiti ridotti |
| Pro | 27 €/mese | Prospezione, scraper, campagne, automazioni |
| Premium | 47 €/mese | Più crediti AI, priorità, reportistica avanzata |

I limiti per piano sono nella tabella `plans` (colonna `limits`, JSONB) e sono modificabili senza cambiare codice.

## Servizi esterni (tutti opzionali in sviluppo, errori chiari se assenti)

| Variabile | Servizio | Usata per |
|---|---|---|
| `DATABASE_URL` | Neon PostgreSQL | tutto il data layer |
| `BETTER_AUTH_SECRET` | — | sessioni, cifratura token, firme HMAC |
| `ANTHROPIC_API_KEY` | Anthropic | agenti IA (qualificazione, comunicazione, follow-up) |
| `SCRAPER_API_URL` | gosom/google-maps-scraper (Docker) | prospezione Google Maps |
| `RESEND_API_KEY` + `EMAIL_FROM` | Resend | e-mail transazionali e campagne |
| `WHATSAPP_*` | Meta WhatsApp Business Platform | canale WhatsApp + webhook |
| `GOOGLE_CLIENT_ID/SECRET` | Google Cloud | login Google + Google Calendar |
| `ADMIN_EMAILS` | — | gestione Centro Assistenza |

## Redesign visivo

Il redesign procede schermata per schermata. La prima è **Login** (e lo shell auth condiviso con Registrati): pannello brand a sinistra, form a destra, selettore lingua IT/EN e logo compatto solo su mobile. La seconda è **Home** con lo shell condiviso (sidebar + topbar): ricerca, lingua, notifiche, menu utente e dashboard con dati reali dell'organizzazione. La terza è **Prospezione IA**: hero, KPI reali, percorso di ricerca, ultimi lead e pannello per avviare la prospezione, mantenendo job, mappa e salvataggio lead.

## Test

```bash
npm test          # unit (Vitest): crypto, token HMAC, CSV parser, rate limiter, embed
npm run test:e2e  # Playwright: landing, i18n, auth pages, security headers (desktop + mobile)
```

## Stato sviluppo (spec §25)

- [x] **FASE 1 — Foundation**: repo, design system, database multi-tenant, auth, i18n, landing, piani
- [x] **FASE 2 — Core Platform**: Prospezione IA, scraper adapter, mappa MapLibre, Lead e Clienti, qualificazione
- [x] **FASE 3 — Communication**: Messaggi, WhatsApp, E-mail Marketing, Segmenti, disiscrizione/suppression
- [x] **FASE 4 — Automation**: motore automazioni, Google Calendar (token cifrati), Follow-up Agent
- [x] **FASE 5 — Analytics**: Risultati con metriche reali e grafici SVG
- [x] **FASE 6 — Support**: pulsante supporto, ticket, Centro Assistenza amministrabile
- [x] **FASE 7 — Security & Release**: Impostazioni + Privacy Center (export/cancellazione), security headers, rate limiting, test, matrice di conformità

### Blocchi noti al rilascio commerciale

Vedi [docs/compliance-matrix.md](docs/compliance-matrix.md) §6: informative legali, MFA admin, retention automatica, suite tenant-isolation su DB reale. Lo stato attuale è idoneo a **beta privata**.
