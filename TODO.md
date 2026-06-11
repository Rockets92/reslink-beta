# TODO roadmap concreta

## Fase 1 - completamento foundation (immediata)
- [ ] Aggiungere validazione Zod completa anche nei form modali prima delle chiamate API.
- [ ] Migliorare gestione errori rete con retry leggero e messaggi per casi offline.
- [ ] Introdurre skeleton loading per righe e tile in fetch iniziale.
- [ ] Aggiungere conferma esplicita prima di eliminazione riga/sottolink.

## Fase 2 - UX mobile premium
- [ ] Rifinire animazioni ingresso/uscita modal e tile reorder.
- [ ] Aggiungere micro-feedback aptico compatibile (se disponibile via Web APIs).
- [ ] Supportare gesture long-press dedicata per entrare in modalita modifica.
- [ ] Curare accessibilita touch target e contrasti WCAG in tema dark/light.

## Fase 3 - persistenza avanzata opzionale
- [ ] Implementare variante Worker con D1 mantenendo onboarding semplice.
- [ ] Definire migrazione da KV a D1 senza perdita dati.
- [ ] Preparare opzione R2 per immagini fuori dal payload JSON.

## Fase 4 - robustezza prodotto
- [ ] Aggiungere test unitari frontend (componenti core, utility API/storage).
- [ ] Aggiungere test di contratto API Worker.
- [ ] Preparare checklist QA mobile iOS/Android con browser reali.
- [ ] Aggiungere monitoraggio errori frontend (soluzione gratuita o self-hosted leggera).

## Fase 5 - onboarding utente finale
- [ ] Creare tutorial visuale passo-passo con screenshot dashboard Cloudflare.
- [ ] Preparare pagina FAQ in italiano per errori comuni.
- [ ] Versionare script Worker e changelog semplice per aggiornamenti copy/paste.
