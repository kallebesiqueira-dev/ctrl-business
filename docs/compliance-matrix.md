# CTRL Business — Matrice di Conformità

Riferimento: "Checklist di Conformità per App e SaaS in Europa — Italia e Svizzera — Dicembre 2026" e European Privacy & Security Master Specification.

Stati: **Conforme** · **Parziale** · **Non conforme** · **Non applicabile (N/A)**

> Questa matrice è un'autovalutazione tecnica con evidenze nel codice. Non sostituisce una verifica legale professionale. Ultima verifica: 2026-12-21 (kallebesiqueira-dev).

## 1. Security Architecture

| ID | Controllo | Stato | Evidenza / Note |
|---|---|---|---|
| SEC-01 | Autenticazione sicura (hash password moderni) | Conforme | Better Auth (scrypt) — `src/lib/auth.ts` |
| SEC-02 | OAuth/OIDC sicuro | Conforme | Google OAuth con `state` CSRF — `api/google-calendar/*` |
| SEC-03 | MFA per account amministrativi | Non conforme | Da pianificare (plugin Better Auth `twoFactor`) — **blocco release commerciale per account admin** |
| SEC-04 | RBAC | Parziale | Ruoli owner/admin/member in `organization_members`; enforcement su delete account; da estendere alle altre azioni |
| SEC-05 | Isolamento tenant | Conforme | `requireOrg()` in ogni action; query sempre filtrate per `organization_id` — `src/server/context.ts` |
| SEC-06 | Cifratura TLS | Conforme | HSTS header; TLS gestito da piattaforma hosting (Vercel/Neon) |
| SEC-07 | Cifratura dati sensibili a riposo | Conforme | Token OAuth AES-256-GCM — `src/server/crypto.ts` + test |
| SEC-08 | Protezione SQL injection | Conforme | Drizzle ORM parametrizzato, nessuna query raw con input utente |
| SEC-09 | Protezione XSS | Conforme | React escaping; popup mappa con DOM sicuro (no innerHTML) |
| SEC-10 | Protezione CSRF | Conforme | Better Auth same-site cookies; server actions con origin check Next.js |
| SEC-11 | Protezione clickjacking | Conforme | `X-Frame-Options: DENY` — `next.config.ts` + test E2E |
| SEC-12 | Rate limiting | Parziale | Limiter su endpoint pubblici (`rate-limit.ts`); per-istanza, non globale — nota nel codice |
| SEC-13 | Protezione brute-force login | Parziale | Rate limiting integrato Better Auth (attivo in produzione); da verificare configurazione al deploy |
| SEC-14 | Validazione input server-side | Conforme | Zod su ogni server action |
| SEC-15 | Gestione sessioni / revoca token | Conforme | Sessioni Better Auth 7gg con refresh; logout revoca |
| SEC-16 | Segreti non esposti nel frontend | Conforme | Tutte le chiavi solo server-side; scraper chiamato via server action |

## 2. GDPR

| ID | Controllo | Stato | Evidenza / Note |
|---|---|---|---|
| GDPR-01 | Privacy by design/default | Conforme | Tenant isolation, minimizzazione campi lead, suppression strutturale |
| GDPR-02 | Diritto di accesso | Conforme | Privacy Center → panoramica account — `/app/settings` |
| GDPR-03 | Diritto alla portabilità | Conforme | Export JSON completo audit-loggato — `/api/privacy/export` |
| GDPR-04 | Diritto alla cancellazione | Conforme | Eliminazione account+tenant con cascade e audit — `src/server/privacy.ts` |
| GDPR-05 | Diritto di rettifica | Parziale | Lead modificabili; modifica profilo utente (nome) da aggiungere in Impostazioni |
| GDPR-06 | Diritto di opposizione (marketing) | Conforme | Suppression list permanente sul lead; blocco invii manuali e campagne |
| GDPR-07 | Gestione consenso cookie | Conforme | Banner, preferenze e `/cookies`; consenso versionato in `ctrl_cookie_consent` (180 giorni). Cookie tecnici sempre attivi; preferenze e analitici solo dopo consenso |
| GDPR-08 | Informative privacy | Non conforme | Testi legali (privacy policy, ToS) da redigere con supporto legale — **blocco release** |
| GDPR-09 | Registro trattamenti | Parziale | Struttura dati documentata (schema + questa matrice); registro formale da compilare |
| GDPR-10 | Audit log | Conforme | `audit_logs` su provisioning, campagne, export, cancellazione |
| GDPR-11 | Minimizzazione dati scraping | Conforme | Solo dati aziendali pubblici necessari; fonte+data registrate — `scraper/jobs.ts` |
| GDPR-12 | Data retention configurabile | Non conforme | Policy di retention automatica da implementare (cron cancellazione/anonimizzazione) |

## 3. E-mail & WhatsApp compliance

| ID | Controllo | Stato | Evidenza / Note |
|---|---|---|---|
| COM-01 | Disiscrizione one-click | Conforme | RFC 8058, link firmato HMAC + header List-Unsubscribe — test unit |
| COM-02 | Suppression list | Conforme | Blocco strutturale su lead soppressi in campagne e messaggi |
| COM-03 | Identificazione mittente | Conforme | EMAIL_FROM configurato; footer disiscrizione in ogni campagna |
| COM-04 | API ufficiali WhatsApp | Conforme | Solo WhatsApp Business Platform (Graph v21); nessuna libreria non ufficiale |
| COM-05 | Base giuridica invii B2B | Parziale | Piattaforma blocca opposizioni; valutazione legittimo interesse per primo contatto B2B a carico del titolare — da documentare nelle informative |
| COM-06 | AI non invia senza autorizzazione | Conforme | Agenti producono solo bozze; invio sempre azione utente |

## 4. AI Governance

| ID | Controllo | Stato | Evidenza / Note |
|---|---|---|---|
| AI-01 | Registro agenti | Conforme | Tabella `ai_agents` (nome, finalità, modello, provider, versione prompt, costo) |
| AI-02 | Tracciabilità esecuzioni | Conforme | `ai_executions` con input/output/crediti/errori |
| AI-03 | Crediti reali, non fittizi | Conforme | Ledger `credit_transactions`; decremento atomico; refund su errore — `credits.ts` |
| AI-04 | Supervisione umana | Conforme | Output = suggerimenti; decisioni commerciali all'utente |
| AI-05 | Separazione dati tra tenant | Conforme | Input agenti costruito solo da dati dell'organizzazione chiamante |
| AI-06 | Protezione prompt injection | Parziale | Prompt di sistema vincolano formato output + parsing JSON difensivo; nessun tool-use esposto agli agenti; test adversarial da aggiungere |

## 5. Pagamenti e abbonamenti

| ID | Controllo | Stato | Evidenza / Note |
|---|---|---|---|
| PAY-01 | Nessun dato carta memorizzato | Conforme | Nessun pagamento online: upgrade via contatto vendite (nessun checkout finto) |
| PAY-02 | Prezzi trasparenti | Conforme | Landing + pagina piani: 0/27/47 € IVA da definire nelle condizioni |
| PAY-03 | Provider pagamenti autorizzato | N/A (attuale) | Da valutare (es. Stripe) prima dell'attivazione checkout — con DPA e SCA |

## 6. Blocchi al rilascio commerciale

1. **GDPR-08** — Informative privacy e termini di servizio mancanti.
2. **SEC-03** — MFA per amministratori non attiva.
3. **GDPR-12** — Retention automatica non implementata.
4. Test di isolamento tenant automatizzati su database reale (oggi garantito dal code path `requireOrg`, verificato manualmente ma senza suite dedicata su DB).

Fino alla chiusura di questi punti il prodotto è idoneo a beta privata, non a vendita al pubblico.
