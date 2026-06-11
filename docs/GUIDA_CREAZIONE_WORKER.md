# Guida rapida: crea il tuo Worker personale (senza CLI)

Questa guida e pensata per utenti finali, solo dashboard Cloudflare.

## Obiettivo
Creare un Worker personale da collegare al frontend ResLink.

## Passaggi
1. Accedi a https://dash.cloudflare.com
2. Vai in Workers & Pages.
3. Clicca Create Application > Create Worker.
4. Assegna un nome al Worker (esempio: reslink-mario).
5. Apri l'editor del Worker.
6. Cancella il codice esistente.
7. Copia il contenuto di worker-template/reslink-worker.js e incollalo.
8. Clicca Save and Deploy.
9. Copia l'URL pubblico mostrato da Cloudflare (esempio: https://reslink-mario.miosubdominio.workers.dev).

Hai finito: ora puoi collegare questo URL nel frontend.

## Persistenza consigliata (opzionale ma utile)
Se vuoi che i dati restino salvati in modo persistente:
1. Nel Worker apri Settings > Variables and Secrets > Bindings.
2. Aggiungi una KV Namespace binding con nome RESLINK_KV.
3. Salva e ridistribuisci.

Se non configuri RESLINK_KV, il Worker funziona comunque ma in memoria volatile (i dati possono azzerarsi dopo restart/eviction).

## Limite immagini nella modalita base
Le immagini caricate dal frontend vengono salvate come Data URL nei dati del Worker.
- semplice da usare
- nessuna configurazione esterna
- non adatto a tantissime immagini pesanti

Per uso avanzato puoi passare a modalita D1/R2 in una fase successiva.
