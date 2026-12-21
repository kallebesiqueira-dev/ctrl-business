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

## Stato sviluppo (spec §25)

- [x] **FASE 1 — Foundation**: repo, design system, database multi-tenant, auth, i18n, landing, login/registrazione, piani
- [ ] FASE 2 — Core Platform (Prospezione IA, scraper, mappa, lead)
- [ ] FASE 3 — Communication
- [ ] FASE 4 — Automation
- [ ] FASE 5 — Analytics
- [ ] FASE 6 — Support
- [ ] FASE 7 — Security & Release
