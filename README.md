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

Next.js 16 · TypeScript · Tailwind CSS 4 · Drizzle ORM · Neon PostgreSQL · Better Auth · next-intl · Framer Motion · GSAP · React Bits LineWaves

## Setup

```bash
cd web
npm install
cp .env.example .env.local   # configura DATABASE_URL (Neon) e BETTER_AUTH_SECRET
npm run db:push              # applica lo schema al database
npm run db:seed              # piani (Free/Pro/Premium) + registro agenti AI
npm run dev
```

## Deploy su Vercel

1. Crea un database Neon e imposta `DATABASE_URL` con `sslmode=require`.
2. Imposta `APP_URL`, `BETTER_AUTH_URL` e `NEXT_PUBLIC_APP_URL` sull'URL pubblico `https://...`.
3. Imposta `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET`.
4. Per l'IA iniziale usa Groq: `AI_PROVIDER=auto` (o `groq`), `GROQ_API_KEY` e `GROQ_MODEL=llama-3.3-70b-versatile`. I model id `claude-*` salvati nel database vengono rimappati automaticamente su `GROQ_MODEL`.
5. In Google Cloud aggiungi l'origine `APP_URL` e i redirect `${APP_URL}/api/auth/callback/google` e `${APP_URL}/api/google-calendar/callback`.
6. Dopo il deploy esegui `npm run db:push` e `npm run db:seed` contro il database Neon.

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
| `APP_URL` / `BETTER_AUTH_URL` / `NEXT_PUBLIC_APP_URL` | — | URL pubblico, cookie Better Auth e redirect OAuth |
| `BETTER_AUTH_SECRET` | — | sessioni, cifratura token, firme HMAC |
| `AI_PROVIDER` | — | `auto` (default), `groq` o `anthropic` |
| `GROQ_API_KEY` + `GROQ_MODEL` | Groq | provider IA iniziale (`llama-3.3-70b-versatile`) |
| `ANTHROPIC_API_KEY` | Anthropic | provider IA alternativo |
| `SCRAPER_API_URL` | gosom/google-maps-scraper (Docker) | prospezione Google Maps |
| `RESEND_API_KEY` + `EMAIL_FROM` | Resend | e-mail transazionali e campagne |
| `WHATSAPP_*` | Meta WhatsApp Business Platform | canale WhatsApp + webhook |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google Cloud | login Google + Google Calendar |
| `ADMIN_EMAILS` | — | gestione Centro Assistenza |

## Landing page

La home pubblica (`/`) adotta il ritmo editoriale di CTRL® Quotes, adattato a CTRL Business: header flottante con logo ufficiale, hero tipografico, showcase 3D della dashboard reale, sezioni narrative, prezzi, FAQ, CTA e wordmark finale `CTRL® BUSINESS`.

- **Palette** — viola `#7c3aed` / `#6d28d9`, inchiostro `#111827`, bianco e carta `#f8f7fc`. Niente fondi a griglia o quadratini; l'hero scuro usa React Bits `LineWaves` (`AmbientWaves` `variant="landing"`, glow basso).
- **Niente neon** — bordi hairline `1px`, ombre neutre, hover tattile sulle CTA.
- **Screenshot reali** — Home, Prospezione IA, Lead e Clienti, Messaggi e Risultati in `web/public/images/landing/*.webp`, inseriti nell'hero 3D e nelle tab della vetrina, con copy editoriale e tre highlight per tab.
- **Movimento GSAP** — Lenis, ScrollTrigger, tilt 3D con sollevamento e bordo hairline, bobbing dei chip, parallax, reveal a stagger, marquee e cleanup con `gsap.context()`. `prefers-reduced-motion: reduce` salta tween e Lenis; un failsafe toglie `html.lp-motion` se il JS non parte.
- **Bento in tasca** — sezione 02 con fondo perla `#f0eff7` / `#eef0f6`, bordi a onda nel colore della sezione adiacente (manifesto `#fbfbfe` in alto, carta `#f8f7fc` in basso) e mockup iPhone 16 Pro dell'app mobile.
- **Prezzi** — trittico Quotes: Free bianca, Pro viola, Premium ossidiana, con tessere isometriche, due barre quota, icone circolari e CTA allineate.
- **Movimento** — manifesto a scrub parola per parola, chip e telefono in float, reveal a stagger su bento, passi e prezzi.
- **Navbar** — pillola fissa in alto. In cima resta aperta; dopo lo scroll si chiude su logo, Accedi e Inizia gratis, si riapre al passaggio del mouse o al focus, e scompare vicino al footer.
- **Mobile** — menu hamburger sotto i 980px, hero in colonna, pipeline UML verticale e sezioni impilate senza overflow orizzontale. La barra resta fissa e si nasconde vicino al footer.
- **Architettura UML** — sezione `#architettura` con cinque nodi (Prospezione IA → CRM & Segmenti → Motore Automazioni → Omnichannel & Calendar → Risultati & ROI), linee SVG tratteggiate, impulsi in movimento, ciclo automatico del modulo attivo ogni 3,5s e dettaglio tecnico al hover/click. Il dettaglio `04 · Omnichannel` è una card più stretta, centrata nella riga, con testo centrato sulle due righe bilanciate.
- **Wordmark** — knockout SVG `CTRL® BUSINESS` con riempimento liquido viola (gradiente CSS + shader WebGL2), nello stesso impianto di CTRL Quotes.
- **Ritmo editoriale** — hero con showcase 3D a sinistra e copy a destra; manifesto e UML centrati; bento e vetrina dashboard in split; passi allineati a destra; prezzi e CTA centrati; FAQ a due colonne invertite.
- **i18n** — italiano predefinito, inglese dal selettore IT/EN. Titolo hero: `TROVA` / `nuovi clienti` (EN: `FIND` / `new clients`).
- **Cookie e consenso** — banner al primo accesso con Accetta tutti, Rifiuta non essenziali e Personalizza; preferenze versionate in `ctrl_cookie_consent` (cookie SameSite=Lax, 180 giorni) e `localStorage`. Informativa dedicata su `/cookies`.

## Redesign visivo

Il redesign copre le 10 schermate principali, con shell condiviso, dati reali e i18n IT/EN.

1. **Login / Registrati** — pannello brand, form, selettore lingua e logo compatto su mobile.
2. **Home** — dashboard con dati reali dell'organizzazione.
3. **Prospezione IA** — hero a sfere viola, KPI reali, ricerca, ultimi lead e avvio job.
4. **Lead e Clienti** — pipeline, tabella, ricerca, creazione lead e attività.
5. **Messaggi** — inbox a 3 pannelli, Plugin e Canali per WhatsApp ed e-mail.
6. **E-mail Marketing** — campagne, composer, andamento e segmenti di pubblico.
7. **Google Calendar** — calendario mensile, appuntamenti, Meet e sincronizzazione.
8. **Automazioni** — elenco, editor del flusso, template e log esecuzioni.
9. **Segmenti** — elenco, dettaglio, criteri e azioni verso campagne e messaggi.
10. **Risultati** — KPI, andamento, origine lead, performance campagne e obiettivi mensili.

Shell condiviso: sidebar bianca con collasso persistente (`[|<]`), topbar con `⌘ K`, selettore IT/EN, avatar con anello viola e widget **Assistente CTRL IA** in basso a destra.

## Tutorial video nella Guida

Il walkthrough guidato della piattaforma è disponibile direttamente nella dashboard, senza uscire dall'app.

- **Asset** — `web/public/videos/ctrl-business-tutorial-it.mp4` (walkthrough v2, 1920×1080, ~1:47), servito come file statico.
- **Widget Guida (`?`)** — nel pannello Assistente CTRL IA compare l'opzione **Tutorial / Video Tutorial**. Il click apre un modale accessibile (Escape, backdrop, focus trap) con player HTML5 nativo in 16:9, pillole dei capitoli (`0:08` Home → `1:36` Centro Assistenza) e il link **Apri Centro Assistenza** verso `/app/help`.
- **Capitoli** — `0:08` Home, `0:22` Prospezione IA, `0:40` Lead e Clienti, `0:57` Messaggi & E-mail Marketing, `1:10` Google Calendar & Automazioni, `1:23` Segmenti & Risultati, `1:36` Centro Assistenza.
- **Centro Assistenza (`/app/help`)** — card in evidenza **Video Tutorial · Guida passo dopo passo** con lo stesso player e gli stessi salti di capitolo. Articoli e tutorial già pubblicati restano sotto.
- **i18n** — testi IT/EN in `web/src/messages/it.json` e `en.json` (`support.chat.tutorial`, `help.videoTutorial`).

### Movimento e sfondo

- **Transizioni GSAP** — ogni visita a una sezione di `/app` (anche tornando indietro o riaprendo una tab già vista) fa entrare hero, KPI e card con una coreografia direzionale; al cambio sezione le stesse superfici escono in reverse-stagger (~220 ms) prima di `router.push`. I link interni `/app/*` sono intercettati dallo shell; un secondo click durante l'uscita annulla il timer e naviga subito verso la destinazione più recente. Back/forward (`popstate`) azzera lo stato `leaving`. `prefers-reduced-motion: reduce` salta ritardo e tween. A riposo `clearProps: "transform,opacity,willChange"` lascia intatti `position: fixed`, modali, drag-and-drop della pipeline, tooltip e dropdown. GSAP anima solo `transform` e `opacity` (`force3D`).
- **Sfondo React Bits `LineWaves`** — canvas WebGL2 dietro login/registrazione (`variant="auth"`), dietro lo shell `/app` (`variant="panel"`) e dietro l'hero della landing (`variant="landing"`), nello stesso impianto di Agenda Easy: idle callback, supporto WebGL2, pausa in background, `prefers-reduced-motion`, tinta viola CTRL `#7c3aed`, glow basso (`0.18`) per linee editoriali. Il pixel ratio è limitato (`1.5` auth / `1.25` panel e landing) e panel/landing non registrano listener di puntatore, così lo sfondo non compete con le transizioni GSAP.
- **Niente neon** — niente aloni viola, orbs sfocati o `box-shadow` luminosi. Card, sidebar, hero e modali usano bordo hairline `1px` e ombra neutra. CTA, pillole auth, sidebar e card interattive rispondono con lift `translateY(-2px)`, press `scale(0.985)`, nudge dell'icona e sheen diagonale sul primario.
- **Bordo cobrinha** — l'avatar in alto e il pulsante `?` dell'Assistente CTRL IA hanno un anello viola nitido che ruota (`snake-ring-trail`), senza alone sfocato.
- **Logo ufficiale** — lockup `CTRL® Business` con icona `$` su squircle scuro. Superfici chiare usano `ctrl-business-logo-light.png`, superfici scure `ctrl-business-logo-dark.png`, sidebar compressa e favicon usano `ctrl-business-icon.png`.

## Cookie e privacy

CTRL Business mostra un banner di consenso conforme a GDPR e alle Linee guida cookie del Garante Privacy. Il banner compare al primo accesso e resta nascosto dopo una scelta salvata.

- **Azioni di pari dignità** — `Accetta tutti`, `Rifiuta non essenziali` e `Personalizza`. Nessuna categoria facoltativa è preselezionata.
- **Categorie** — tecnici sempre attivi (sessione Better Auth, sicurezza, `ctrl_cookie_consent`); preferenze (sidebar, layout, obiettivi UI) e analitici solo con consenso.
- **Persistenza** — payload versionato e datato nel cookie first-party `ctrl_cookie_consent` (`SameSite=Lax`, 180 giorni) e in `localStorage`, con idratazione sicura lato client.
- **Preferenze** — il modale si apre da Personalizza, dal footer (`Preferenze Cookie`) e dalla pagina `/cookies`. Escape chiude il dialogo; i cookie tecnici restano bloccati su attivo.
- **Informativa** — `/cookies` documenta titolare CTRL Agency (`https://ctrlagency.dev`, Aosta, Italia), basi normative, tabella dei cookie/chiavi reali, durate e revoca del consenso.
- **Footer** — la riga centrata `© 2027 CTRL® Business. Tutti i diritti riservati. · By CTRL Agency` resta invariata; `Cookie Policy` e `Preferenze Cookie` sono nei link del footer.

Hook e provider: `CookieConsentRoot` nel layout radice, `useCookieConsent()` per leggere il consenso nei componenti.

## Test

```bash
npm run lint      # ESLint
npm test          # unit (Vitest)
npm run build     # build di produzione Next.js
npm run test:e2e  # Playwright: landing, i18n, auth, shell (desktop + mobile)
```

## Stato sviluppo (spec §25)

- [x] **FASE 1 — Foundation**: repo, design system, database multi-tenant, auth, i18n, landing, piani
- [x] **FASE 2 — Core Platform**: Prospezione IA, scraper adapter, mappa MapLibre, Lead e Clienti, qualificazione
- [x] **FASE 3 — Communication**: Messaggi, WhatsApp, E-mail Marketing, Segmenti, disiscrizione/suppression
- [x] **FASE 4 — Automation**: motore automazioni, Google Calendar (token cifrati), Follow-up Agent
- [x] **FASE 5 — Analytics**: Risultati con metriche reali e grafici SVG
- [x] **FASE 6 — Support**: Assistente CTRL IA, ticket, Centro Assistenza amministrabile, video tutorial guidato nel widget Guida e in `/app/help`
- [x] **FASE 7 — Security & Release**: Impostazioni + Privacy Center (export/cancellazione), security headers, rate limiting, test, matrice di conformità

### Blocchi noti al rilascio commerciale

Vedi [docs/compliance-matrix.md](docs/compliance-matrix.md) §6: informative legali, MFA admin, retention automatica, suite tenant-isolation su DB reale. Lo stato attuale è idoneo a **beta privata**.
