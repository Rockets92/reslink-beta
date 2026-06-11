# Architettura ResLink

## Obiettivo architetturale
Massimizzare la semplicità per l'utente finale mantenendo una UX mobile premium.

## Panorama componenti

1. Frontend comune (Cloudflare Pages)
- Una sola app condivisa da tutti gli utenti.
- Non contiene dati utente centralizzati.
- Salva in locale solo il riferimento al Worker personale del dispositivo.

2. Worker personale utente (Cloudflare Worker)
- Ogni utente ha il proprio endpoint backend.
- Espone API semplici e stabili.
- Gestisce dati link personali dell'utente.

3. Storage Worker
- Default consigliato: KV binding RESLINK_KV (semplice e persistente).
- Fallback: memoria volatile in-process se KV non presente.
- Opzione futura: D1/R2 per use case avanzati.

## Flusso utente dispositivo
1. Primo accesso: input URL Worker personale.
2. Frontend valida URL e chiama GET /api/bootstrap.
3. Se OK, salva workerUrl in localStorage.
4. Carica contenuti con GET /api/links.
5. Accessi successivi: riuso automatico workerUrl salvato.
6. Scollega: rimuove localStorage e torna onboarding.

## Flusso dati editing
1. Utente attiva modalita modifica.
2. Crea/aggiorna righe e sottolink via API CRUD.
3. Riordino via drag & drop (dnd-kit) e POST /api/reorder.
4. UI aggiorna stato ottimisticamente.

## Contratto frontend-worker
Documentato in docs/API_CONTRACT.md.

Principi:
- payload JSON coerenti
- validazione input lato Worker
- errori leggibili con code + message
- CORS permissivo per frontend condiviso su domini diversi

## Scelte di design mobile-first
- layout a blocchi modulari verticali
- tile quadrate stondate con immagini prominenti
- CTA principali nella zona inferiore (thumb-zone)
- drag activation con soglie touch dedicate
- overlay/modal ottimizzati con safe-area mobile

## Sicurezza di base
- validazione URL e campi testo lato Worker
- limite upload immagini (450KB) per contenere abuso
- endpoint CORS only JSON

## Estensioni future
1. Modalita avanzata D1 per query e consistenza maggiore.
2. R2 per immagini esterne non inline.
3. Token di accesso opzionale per proteggere API private.
4. PWA offline/cache selettivo frontend.

## Perche questa architettura
Questa soluzione privilegia la priorita assoluta richiesta:
1. semplicità reale creazione Worker da dashboard,
2. compatibilita deploy gratuito,
3. UX mobile curata,
4. complessita backend ridotta.
