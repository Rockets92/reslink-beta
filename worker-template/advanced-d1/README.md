# Modalita avanzata D1 (opzionale)

Questa cartella contiene lo schema SQL iniziale per usare D1 al posto di KV/memory.

Quando usarla:
- vuoi persistenza piu robusta;
- prevedi tante righe/sottolink;
- vuoi query evolute in futuro.

Quando non usarla:
- vuoi onboarding super semplice per utenti medi;
- preferisci restare al setup base con script Worker singolo.

## Passi minimi (dashboard, senza CLI)
1. Crea un database D1 nel tuo account Cloudflare.
2. Esegui lo script schema.sql nel pannello SQL di D1.
3. Nel Worker aggiungi un binding D1 chiamato RESLINK_DB.
4. Aggiorna lo script Worker per leggere/scrivere su D1.

Nota: questa modalita non e obbligatoria per usare il progetto.
