<div align="center">

# CTRL® Business

**Find. Qualify. Connect. Grow.**

Piattaforma SaaS di acquisizione clienti con Intelligenza Artificiale: ricerca aziende su Google Maps, qualificazione AI dei lead, WhatsApp ed e-mail, automazioni, Google Calendar e analisi dei risultati — in un unico posto.

Un prodotto [CTRL Agency](https://ctrlagency.dev) · Developed by **kallebesiqueira-dev**

</div>

---

![Landing page](docs/screenshots/landing-hero.png)

## ✨ La piattaforma

| | |
|---|---|
| ![Home](web/public/images/landing/dashboard-home.webp) | ![Prospezione](web/public/images/landing/dashboard-prospecting.webp) |
| 🏠 **Home** — il tuo hub di crescita con KPI reali | 🔮 **Prospezione IA** — descrivi il cliente ideale, l'IA cerca su Google Maps |
| ![Lead](web/public/images/landing/dashboard-leads.webp) | ![Messaggi](web/public/images/landing/dashboard-messages.webp) |
| 👥 **Lead e Clienti** — pipeline a 8 stati con punteggio AI | 💬 **Messaggi** — WhatsApp ed e-mail con risposte suggerite dall'IA |

![Risultati](web/public/images/landing/dashboard-results.webp)

![Login](docs/screenshots/login.png)

## 🚀 Funzionalità

- 🔍 **Prospezione IA** — richiesta in linguaggio naturale → parametri di ricerca → [gosom/google-maps-scraper](https://github.com/gosom/google-maps-scraper) via REST → import con deduplicazione per organizzazione
- 🗺️ **Mappa interattiva** — MapLibre GL + OpenStreetMap, cluster e popup collegati ai lead
- 🤖 **7 agenti AI** (Research, Qualification, Website Analysis, Communication, Follow-up, Sales Assistant, Marketing) con crediti reali, logging in `ai_executions` e refund automatico su errore. Provider adapter Groq/Anthropic (`AI_PROVIDER`)
- 💬 **Messaggi** — WhatsApp Business Platform (Graph v21, webhook `hub.challenge`) ed e-mail Resend; l'IA suggerisce, **l'utente approva sempre l'invio**
- 📧 **E-mail Marketing** — campagne su segmenti dinamici, `{{azienda}}`, disiscrizione one-click RFC 8058 firmata HMAC, suppression list permanente
- ⚡ **Automazioni** — trigger sul ciclo di vita del lead, condizioni tipizzate, azioni sicure, cronologia esecuzioni
- 📅 **Google Calendar** — OAuth con CSRF state, token cifrati AES-256-GCM, eventi Meet collegati ai lead
- 📊 **Risultati** — KPI, andamento 6 mesi, origine lead, campagne, attività agenti: solo query reali, zero dati finti
- 🔐 **Privacy Center** (GDPR) — esportazione JSON, cancellazione account+tenant, consenso cookie versionato, audit log
- 🎓 **Centro Assistenza** — tutorial YouTube/Vimeo amministrabili + supporto flottante con ticket
- 🌍 **i18n** — Italiano (predefinito) e English

## 🏗️ Architettura

```mermaid
flowchart LR
  subgraph Client["🖥️ Browser"]
    UI[Next.js UI<br/>GSAP · MapLibre · i18n]
  end
  subgraph Server["⚙️ Next.js Server (Vercel)"]
    SA[Server Actions<br/>requireOrg → tenant isolation]
    AUTH[Better Auth]
    CR[Credit Ledger]
    AG[AI Agents<br/>provider adapter]
    CAMP[Campaign Engine]
    AUTO[Automation Engine]
  end
  subgraph External["☁️ Servizi esterni"]
    DB[(PostgreSQL<br/>Neon / Docker)]
    SCR[Google Maps Scraper<br/>worker REST]
    AIP[Groq / Anthropic]
    RES[Resend]
    WA[WhatsApp Cloud API]
    GCAL[Google Calendar]
  end
  UI --> SA
  UI --> AUTH
  SA --> DB
  AUTH --> DB
  SA --> CR --> DB
  SA --> AG --> AIP
  SA --> SCR
  CAMP --> RES
  SA --> CAMP --> DB
  SA --> AUTO --> AG
  SA --> WA
  SA --> GCAL
  WA -. webhook .-> SA
```

### 🔄 Flusso di prospezione

```mermaid
sequenceDiagram
  actor U as 👤 Utente
  participant P as Prospezione IA
  participant AI as Research Agent
  participant S as Scraper Worker
  participant DB as PostgreSQL
  participant Q as Qualification Agent
  U->>P: "studi commercialisti a Milano"
  P->>AI: interpreta richiesta
  AI-->>P: keywords + città
  P->>S: POST /api/v1/jobs
  loop polling (5s)
    P->>S: GET /api/v1/jobs/id
  end
  S-->>P: CSV risultati
  P->>DB: import + dedup → leads (fonte, data)
  U->>Q: Qualifica con IA
  Q->>DB: consume crediti (ledger atomico)
  Q-->>U: punteggio 0-100 + motivazione
  Note over Q,DB: errore → refund automatico
```

### 🗃️ Modello dati (nucleo multi-tenant)

```mermaid
erDiagram
  USERS ||--o{ ORGANIZATION_MEMBERS : has
  ORGANIZATIONS ||--o{ ORGANIZATION_MEMBERS : has
  ORGANIZATIONS ||--|| SUBSCRIPTIONS : subscribes
  PLANS ||--o{ SUBSCRIPTIONS : defines
  ORGANIZATIONS ||--|| CREDIT_BALANCES : holds
  ORGANIZATIONS ||--o{ CREDIT_TRANSACTIONS : ledger
  ORGANIZATIONS ||--o{ LEADS : owns
  LEAD_SOURCES ||--o{ LEADS : originates
  LEADS ||--o{ LEAD_ACTIVITIES : history
  LEADS ||--o{ CONVERSATIONS : linked
  CONVERSATIONS ||--o{ MESSAGES : contains
  SEGMENTS ||--o{ CAMPAIGNS : targets
  CAMPAIGNS ||--o{ CAMPAIGN_RECIPIENTS : sends
  LEADS ||--o{ CAMPAIGN_RECIPIENTS : receives
  ORGANIZATIONS ||--o{ AUTOMATIONS : configures
  AUTOMATIONS ||--o{ AUTOMATION_EXECUTIONS : runs
  ORGANIZATIONS ||--o{ SCRAPING_JOBS : launches
  SCRAPING_JOBS ||--o{ SCRAPING_RESULTS : yields
  AI_AGENTS ||--o{ AI_EXECUTIONS : executes
  ORGANIZATIONS ||--o{ AI_EXECUTIONS : consumes
  ORGANIZATIONS ||--o{ CALENDAR_CONNECTIONS : connects
  CALENDAR_CONNECTIONS ||--o{ CALENDAR_EVENTS : syncs
  ORGANIZATIONS ||--o{ AUDIT_LOGS : records
```

30 tabelle totali: FK con cascade, indici compositi `(organization_id, …)`, enum tipizzati. Isolamento tenant applicato nel data layer (`requireOrg()`), mai nel frontend.

## 🧰 Stack

Next.js 16 · TypeScript · Tailwind CSS 4 · GSAP · Drizzle ORM · PostgreSQL (Neon / Docker) · Better Auth · next-intl · MapLibre GL · Resend

```
ctrl_business/
├── web/                  # App Next.js (frontend + API + server actions)
│   ├── src/app/          # Landing, (auth), app/ (10 moduli), api/
│   ├── src/components/   # UI, landing GSAP, moduli dashboard
│   ├── src/server/       # Tenant context, crediti, agenti AI, scraper,
│   │                     # campagne, calendar, automazioni, privacy
│   ├── src/db/           # Schema multi-tenant + seed idempotente
│   └── tests/            # Vitest unit + Playwright E2E
├── docs/                 # Matrice di conformità, screenshot
└── mockup ctrl business/ # Mockup ufficiali di riferimento
```

## ⚡ Avvio rapido

```bash
cd web
npm install
cp .env.example .env.local     # vedi tabella sotto
npm run db:push && npm run db:seed
npm run dev                    # porta a piacere: npx next dev -p 4455
```

Database locale senza account cloud:

```bash
docker run -d --name ctrl-business-db -e POSTGRES_PASSWORD=ctrlbusiness \
  -e POSTGRES_DB=ctrl_business -p 5455:5432 postgres:16-alpine
```

### 🔑 Variabili d'ambiente

| Variabile | Servizio | Abilita |
|---|---|---|
| `DATABASE_URL` | Neon o Postgres locale | tutto il data layer |
| `BETTER_AUTH_SECRET` | — | sessioni, cifratura token, firme HMAC |
| `GROQ_API_KEY` / `ANTHROPIC_API_KEY` | Groq / Anthropic | agenti AI (`AI_PROVIDER=auto\|groq\|anthropic`) |
| `SCRAPER_API_URL` | gosom scraper (Docker) | prospezione Google Maps |
| `RESEND_API_KEY` + `EMAIL_FROM` | Resend | e-mail transazionali e campagne |
| `WHATSAPP_*` | Meta Cloud API | canale WhatsApp + webhook |
| `GOOGLE_CLIENT_ID/SECRET` | Google Cloud | login Google + Calendar |
| `ADMIN_EMAILS` | — | gestione Centro Assistenza |

Ogni modulo non configurato mostra un errore chiaro e tradotto — mai integrazioni simulate.

### ▲ Deploy su Vercel

1. Importa il repo su Vercel con root directory `web/`.
2. Imposta le variabili d'ambiente (produzione: `APP_URL`/`BETTER_AUTH_URL` = dominio https).
3. `npm run db:push && npm run db:seed` contro il database Neon di produzione.

## 🧪 Test e CI

```bash
npm test          # Vitest: crypto AES-GCM, token HMAC, CSV RFC-4180, rate limiter…
npm run test:e2e  # Playwright: landing, i18n, auth, app shell, motion GSAP (desktop+mobile)
```

GitHub Actions su ogni push/PR: lint → unit → build → E2E. I test che richiedono il database si auto-saltano in CI con motivazione esplicita.

## 🔐 Sicurezza e conformità

Isolamento tenant nel data layer, ledger crediti atomico, security headers globali, rate limiting, token OAuth cifrati AES-256-GCM, suppression list strutturale, audit log.

La [matrice di conformità](docs/compliance-matrix.md) documenta ~40 controlli (GDPR, nLPD, AI governance, e-mail compliance) con evidenze nel codice e i **blocchi espliciti al rilascio commerciale** (informative legali, MFA admin, retention automatica). Stato attuale: **beta privata**.

## 📬 Contatti

CTRL Business è un prodotto **CTRL® Agency** — [ctrlagency.dev](https://ctrlagency.dev)
· vendite: [vendita@ctrlagency.dev](mailto:vendita@ctrlagency.dev)
· amministrazione: [amministrazione@ctrlagency.dev](mailto:amministrazione@ctrlagency.dev)

---

<div align="center">

**CTRL Business — Find. Qualify. Connect. Grow.**

© 2026 CTRL® Agency. Tutti i diritti riservati.

</div>
