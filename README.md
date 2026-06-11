# ResLink

ResLink e una web app multiutente per organizzare link personali in stile home screen smartphone.

## Modello di distribuzione (obbligatorio)
- Esiste un solo frontend comune pubblicato da te su Cloudflare Pages.
- Ogni utente finale crea e gestisce il proprio Worker Cloudflare personale.
- Al primo accesso su un dispositivo, l'utente incolla l'URL del suo Worker.
- Il dispositivo salva quell'URL in locale e lo riusa ai successivi accessi.
- L'utente puo scollegare il dispositivo e collegarne un altro in qualsiasi momento.

## Struttura progetto

- frontend/: app React + TypeScript + Vite + Tailwind + dnd-kit
- worker-template/: script Worker personale pronto da copiare/incollare su dashboard
- worker-template/advanced-d1/: schema SQL D1 opzionale
- docs/: API contract, guide utente, troubleshooting

## Stack usato
- React
- TypeScript (strict)
- Vite
- Tailwind CSS
- dnd-kit
- Zod
- Cloudflare Pages
- Cloudflare Worker

## Avvio locale frontend
Prerequisiti: Node.js 20+

```bash
npm install
npm --prefix frontend install
npm run dev
```

Build:

```bash
npm run build
```

Typecheck:

```bash
npm run typecheck
```

## Deploy frontend su Cloudflare Pages
1. Crea un progetto Pages collegato al repository.
2. Build command: npm run build
3. Build output directory: frontend/dist
4. Deploy.

File di supporto: wrangler.toml (pages_build_output_dir configurato).

## Worker personale utente: quick start
Per utenti finali, segui la guida completa:
- docs/GUIDA_CREAZIONE_WORKER.md

In breve:
1. Crea Worker da dashboard Cloudflare.
2. Incolla worker-template/reslink-worker.js
3. Save and Deploy
4. Copia URL worker
5. Incolla URL nel frontend al primo accesso

## Persistenza dati Worker
Strategia di default per onboarding semplice:
- Modalita base: script single-file
- Persistenza raccomandata: KV binding RESLINK_KV
- Fallback senza KV: memory volatile

Nota importante:
- senza KV i dati possono andare persi
- con KV il setup resta semplice anche per utenti medi

## Contratto API
Vedi documentazione completa:
- docs/API_CONTRACT.md

Endpoint minimi inclusi:
- GET /api/bootstrap
- GET /api/links
- POST /api/rows
- DELETE /api/rows/:rowId
- POST /api/sublinks
- DELETE /api/rows/:rowId/sublinks/:sublinkId
- POST /api/reorder
- POST /api/upload-image

## UX mobile-first implementata
- layout in stile home screen premium
- griglia a righe modulari
- tile principale + sottolink
- dark mode elegante
- drag & drop mobile touch-friendly con dnd-kit
- modal di editing ottimizzate per smartphone

## Documentazione aggiuntiva
- ARCHITECTURE.md
- TODO.md
- docs/GUIDA_CREAZIONE_WORKER.md
- docs/GUIDA_COLLEGAMENTO_FRONTEND.md
- docs/TROUBLESHOOTING.md
- docs/API_CONTRACT.md

## Tradeoff free tier Cloudflare
Scelta prioritaria: semplificare al massimo onboarding utente finale.

Tradeoff adottati:
1. Worker single-file senza build: facilissimo da distribuire, meno sofisticato.
2. KV opzionale come persistenza consigliata: setup semplice, robustezza buona.
3. Upload immagini in Data URL: zero dipendenze esterne, ma meno efficiente per immagini grandi.
4. D1/R2 lasciati come percorso avanzato, non obbligatorio.

Queste scelte rispettano la priorita: semplicità reale di attivazione + compatibilita free tier.
