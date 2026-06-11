# Troubleshooting base

## Errore: Connessione non riuscita
Controlli:
1. Verifica che l'URL inizi con https://
2. Verifica che il Worker sia deployato e pubblico.
3. Apri direttamente /api/bootstrap sul browser:
   esempio: https://tuo-worker.workers.dev/api/bootstrap
4. Se non risponde JSON, ricontrolla lo script incollato.

## Errore CORS dal frontend
Assicurati che nello script Worker siano presenti gli header CORS su tutte le risposte, incluse le OPTIONS.

## I dati spariscono dopo un po
Probabile uso in modalita memory (senza KV).
Soluzione consigliata: aggiungi binding KV RESLINK_KV nel Worker.

## Upload immagine fallisce
Possibili cause:
- file troppo grande (limite base 450KB)
- file non immagine

Soluzioni:
- comprimi l'immagine
- usa formato webp/jpeg leggero

## Drag & drop difficile su mobile
Suggerimenti:
- tieni premuto leggermente la tile prima di trascinare
- evita zoom del browser attivo
- aggiorna browser alla versione recente
