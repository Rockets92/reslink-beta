# Copilot Instructions

## Missione del progetto
Realizza una web app **multiutente**, **mobile-first**, con **frontend su Cloudflare Pages** e **backend su Cloudflare Worker**, pensata per essere pubblicabile **gratis o quasi gratis** nell’ecosistema Cloudflare, senza dipendenze server tradizionali.

Questa priorità è fondamentale:
1. **deploy gratuito e semplice su Cloudflare**;
2. **esperienza mobile eccellente su tutti i dispositivi**;
3. **design moderno, coerente, accattivante**;
4. multiutenza semplice ma reale;
5. manutenzione facile.

L’app deve servire a organizzare link personali come una **home screen di smartphone**: ogni riga rappresenta un gruppo visivo composto da un link principale e da sottolink collegati, tutti personalizzabili con immagine, titolo, URL e posizione.

## Vincolo di piattaforma
Il progetto deve essere progettato **esplicitamente** per funzionare online con costo iniziale nullo o minimo usando:
- **Cloudflare Pages** per il frontend;
- **Cloudflare Worker** per API e logica server;
- **Cloudflare D1** per dati strutturati, se sufficiente nel piano gratuito;
- **Cloudflare R2** per immagini solo se davvero necessario e sostenibile per il caso d’uso;
- in alternativa, per restare nel free tier il più possibile, valuta una strategia che minimizzi costi e complessità.

### Regola chiave
Ogni scelta tecnica deve essere giustificata in base a questi criteri:
- compatibilità con hosting gratuito Cloudflare;
- semplicità di deploy;
- prestazioni mobile;
- qualità estetica;
- facilità di evoluzione.

Se una tecnologia è ottima ma complica il deploy gratuito o peggiora la UX mobile, **non usarla**.

## Esperienza utente desiderata
L’app deve sembrare un prodotto curato, non un pannello amministrativo.

### Direzione visuale
Il design deve essere:
- moderno;
- pulito;
- coerente;
- accattivante;
- leggibile;
- orientato a gesture touch;
- visivamente vicino a una schermata home di smartphone premium.

### Priorità assoluta mobile
L’interfaccia deve essere progettata **prima per smartphone**, poi adattata a tablet e desktop.
Non fare una UI desktop-first riadattata.

Deve risultare eccellente su:
- iPhone piccoli e grandi;
- Android compatti e large screen;
- dispositivi con notch/safe area;
- browser mobili moderni.

### Standard qualitativo richiesto
Il risultato deve sembrare vicino a un prodotto consumer moderno, con attenzione a:
- spaziatura equilibrata;
- tipografia chiara;
- icone grandi e gradevoli;
- ombre leggere e consistenti;
- radius morbidi ma non infantili;
- animazioni rapide e discrete;
- dark mode elegante;
- gerarchia visiva forte.

## Funzionalità core
La web app deve permettere a ogni utente di:
- aprire la propria configurazione personale tramite link dedicato del Worker;
- mantenere quella configurazione salvata sul dispositivo per gli accessi successivi;
- visualizzare una home a griglia modulare di link;
- gestire righe con un link principale e sottolink associati;
- personalizzare titolo, URL e immagine di ogni elemento;
- riordinare righe e sottolink tramite drag & drop anche da mobile.

## Accesso multiutente
Ogni utente ha un proprio link iniziale del Worker.
Quel link serve per il primo bootstrap della configurazione.

Dopo il primo accesso:
- il frontend deve salvare localmente un riferimento persistente alla configurazione utente;
- ai successivi accessi l’utente deve ritrovare automaticamente il proprio spazio;
- deve esserci una voce chiara per scollegare il dispositivo o cambiare configurazione.

## Vincoli architetturali
Usa un’architettura compatibile con Cloudflare e facile da mantenere.

### Preferenze stack
Preferisci:
- **React + TypeScript + Vite** per il frontend;
- **Tailwind CSS** oppure CSS Modules, scegliendo la soluzione che consente il miglior equilibrio tra qualità visiva e controllo fine del design;
- **dnd-kit** per drag & drop touch-friendly;
- **Zod** per validazione;
- **Cloudflare Worker** per API;
- **D1** per dati;
- **R2** per immagini, solo se serve davvero.

Se proponi un’alternativa, spiegala chiaramente in `ARCHITECTURE.md` e verifica che rimanga semplice da mettere online gratis.

## Requisito economico
Quando implementi il progetto, considera il free tier come requisito reale, non come nota secondaria.

### Obiettivo
L’utente deve poter pubblicare e provare il servizio senza dover predisporre un’infrastruttura a pagamento.

### Implicazioni progettuali
Per questo:
- evita componenti superflui;
- evita servizi terzi a pagamento;
- evita architetture distribuite inutilmente;
- minimizza chiamate e storage non necessari;
- ottimizza immagini e payload;
- valuta fallback semplici per restare nel perimetro gratuito.

Se necessario, inserisci nel README una sezione `Free tier notes` con:
- quali componenti restano gratis;
- quali potrebbero crescere di costo;
- come ridurre il consumo.



## Modello di distribuzione obbligatorio
Questa regola ha priorità architetturale assoluta.

Il prodotto deve essere progettato con questo modello:
- **il frontend viene pubblicato una sola volta** su Cloudflare Pages ed è comune a tutti gli utenti;
- **ogni utente finale crea autonomamente il proprio Cloudflare Worker** nel proprio account Cloudflare;
- all’utente deve essere fornito uno **script Worker semplice da copiare e incollare** nel dashboard Cloudflare;
- dopo il deploy del Worker, l’utente copia l’URL pubblico del proprio Worker;
- al primo accesso sul frontend, l’utente inserisce l’URL del proprio Worker;
- da quel momento il frontend usa quel Worker come backend personale dell’utente;
- lo stesso utente può configurare **più dispositivi** usando lo stesso URL del Worker al primo accesso su ciascun dispositivo.

### Conseguenze progettuali
Questa architettura non è opzionale e deve guidare tutte le scelte implementative.

Quindi:
- non progettare il sistema come se esistesse un backend centralizzato gestito da me per tutti gli utenti;
- non dare per scontato che sia io a creare un Worker per ciascun utente;
- non introdurre configurazioni lato utente che richiedano competenze avanzate;
- non introdurre passaggi obbligatori con CLI, Git, terminale o Wrangler per l’utente finale.

## Worker utente: semplicità massima
Il Worker dell’utente finale deve essere pensato per un onboarding estremamente semplice.

### Regola chiave
L’utente medio deve poter fare il setup così:
1. accede al dashboard Cloudflare;
2. crea un Worker;
3. incolla lo script fornito;
4. preme Save/Deploy;
5. copia l’URL del Worker;
6. lo incolla nel frontend al primo accesso;
7. ha finito.

### Implicazioni tecniche
Per rispettare questo obiettivo:
- privilegia un **Worker single-file** o comunque una soluzione equivalente estremamente semplice;
- evita dipendenze che richiedano build del Worker da parte dell’utente;
- evita configurazioni lunghe o ambigue nel dashboard;
- evita il più possibile binding complessi;
- evita setup che rendano il Worker difficile da ricreare da parte di utenti non tecnici.

### Preferenza architetturale per il Worker
Se devi scegliere tra una soluzione più robusta ma complessa e una leggermente più limitata ma molto più semplice da distribuire all’utente, preferisci la seconda.

Il Worker deve essere prima di tutto:
- facile da creare;
- facile da aggiornare;
- facile da capire;
- autonomo;
- compatibile con il dashboard Cloudflare.

## Storage del Worker: scegliere la via più semplice
Il requisito principale non è massimizzare la sofisticazione tecnica, ma minimizzare la difficoltà di attivazione per l’utente finale.

Perciò:
- valuta se il Worker possa funzionare in una modalità base con persistenza molto semplice;
- usa D1, R2 o altri binding solo se il loro setup resta ragionevolmente semplice per l’utente medio;
- se D1 o R2 complicano troppo il setup utente, documenta una soluzione più semplice come default e una avanzata come opzione futura.

### Regola di priorità
Per la prima versione del prodotto, è più importante che l’utente riesca davvero a creare e usare il proprio Worker con facilità che non avere l’architettura più sofisticata possibile.

## Onboarding utente finale
Il frontend deve supportare in modo esplicito questo flusso.

### Primo accesso su un dispositivo
Il frontend non deve assumere che l’utente arrivi sempre tramite link già parametrizzato.
Deve invece supportare chiaramente questo onboarding:
- schermata iniziale pulita e mobile-first;
- input o flusso guidato per inserire l’URL del proprio Worker;
- validazione dell’URL;
- chiamata di bootstrap al Worker;
- salvataggio locale del riferimento al Worker su quel dispositivo;
- accesso alla home personale dell’utente.

### Accessi successivi
Agli accessi successivi:
- il frontend rilegge l’URL del Worker salvato localmente;
- usa quel Worker come backend dell’utente;
- ricarica i dati senza chiedere nuovamente l’URL, salvo reset manuale.

### Multi-dispositivo
Questo comportamento deve essere progettato esplicitamente:
- lo stesso utente deve poter usare il frontend su più dispositivi;
- su ogni nuovo dispositivo basta inserire una sola volta l’URL del proprio Worker;
- ogni dispositivo mantiene poi localmente quel collegamento.

### Reset dispositivo
Deve esistere una funzione ben visibile per:
- rimuovere l’URL Worker salvato;
- scollegare il dispositivo;
- collegare un altro Worker.

## API e contratto frontend-worker
Poiché ogni utente avrà il proprio Worker, definisci un contratto API semplice, stabile e documentato, in modo che il frontend possa parlare con qualsiasi Worker utente compatibile.

Questo significa:
- payload chiari e coerenti;
- endpoint minimi ma stabili;
- errori leggibili;
- validazione robusta lato frontend e lato Worker;
- attenzione a CORS perché il frontend comune parlerà con Worker su domini diversi.

## Documentazione richiesta per distribuzione utenti
Il progetto deve includere anche documentazione pensata per l’utente finale non tecnico.

Crea almeno:
- una guida rapida “come creare il tuo Worker”;
- una guida “come collegare il Worker al frontend”;
- una sezione troubleshooting con errori comuni;
- istruzioni semplici, brevi e in italiano.

Questa documentazione è parte del prodotto, non un extra.

## Modello dati
Definisci un modello dati semplice, leggibile e adatto a D1.

### UserConfig
Campi minimi:
- `id`
- `publicConfigKey` oppure `accessToken` ad alta entropia
- `displayName` opzionale
- `createdAt`
- `updatedAt`
- `theme` opzionale

### Row
Campi minimi:
- `id`
- `userConfigId`
- `title`
- `position`
- `primaryLink`
- `primaryImageUrl`
- `createdAt`
- `updatedAt`

### SubLink
Campi minimi:
- `id`
- `rowId`
- `title`
- `url`
- `imageUrl`
- `position`
- `createdAt`
- `updatedAt`

## UI richiesta

### Home screen
La vista principale deve richiamare esplicitamente una home screen mobile.
Ogni riga contiene:
- una tile principale più grande;
- un gruppo di sottolink più piccoli;
- composizione modulare elegante e leggibile.

### Tile principali
Ogni link principale deve essere mostrato come:
- icona quadrata stondata;
- immagine personalizzabile;
- label breve;
- effetto tap raffinato;
- apertura link rapida.

### Sottolink
I sottolink devono essere:
- visivamente coerenti col principale;
- leggermente più piccoli;
- facilmente tappabili;
- ordinabili;
- personalizzabili nell’immagine e nel collegamento.

### Stato vuoto
Anche lo stato senza contenuti deve essere bello e curato.
Non usare schermate spoglie o amministrative.

## Modalità modifica
Prevedi una modalità modifica elegante e chiaramente riconoscibile.

Deve consentire di:
- aggiungere una riga;
- modificare titolo, URL e immagine del link principale;
- aggiungere/modificare/eliminare sottolink;
- ricaricare o sostituire immagini;
- riordinare righe;
- riordinare sottolink;
- eliminare elementi con conferma non invasiva.

### UX modifica
La modifica deve essere pensata bene per smartphone:
- bottom sheet, modal o pannelli adatti a mobile;
- campi grandi e chiari;
- CTA ben raggiungibili col pollice;
- feedback immediato dopo salvataggio;
- drag handle chiari.

## Drag & drop mobile
Questo è un requisito prioritario.
Il riordino non è secondario e non può essere lasciato approssimativo.

Il sistema deve prevedere:
- supporto touch reale;
- pressione prolungata o handle dedicato;
- feedback visivo durante il trascinamento;
- animazioni fluide;
- auto-scroll del contenitore;
- comportamento affidabile anche su schermi piccoli.

## Persistenza locale dispositivo
Dopo il bootstrap iniziale dal link Worker:
- salva un riferimento locale persistente alla configurazione utente;
- al riavvio dell’app, prova a ripristinare automaticamente la sessione/configurazione;
- se il riferimento è invalido, mostra una schermata chiara per riconfigurare l’accesso.

Prevedi una funzione di:
- reset locale;
- cambio configurazione;
- recupero da token non più valido.

## Sicurezza pragmatica
Il sistema non deve essere enterprise, ma nemmeno ingenuo.

Requisiti:
- token non enumerabili;
- validazione lato Worker di ogni operazione;
- isolamento dati per utente;
- sanitizzazione input;
- validazione URL;
- controllo dimensione e tipo file upload;
- rate limiting leggero se utile.

## Storage e asset
Default raccomandato:
- **D1** per utenti, righe e sottolink;
- **R2** per immagini utente, se sostenibile.

Se per il free tier conviene una soluzione alternativa più semplice, documentala e motivala.

## API Worker
Costruisci API chiare e minime.

Endpoint minimi:
- `POST /api/bootstrap`
- `GET /api/me`
- `POST /api/rows`
- `PUT /api/rows/:id`
- `DELETE /api/rows/:id`
- `POST /api/rows/reorder`
- `POST /api/sublinks`
- `PUT /api/sublinks/:id`
- `DELETE /api/sublinks/:id`
- `POST /api/sublinks/reorder`
- `POST /api/upload`

Le API devono essere:
- tipizzabili;
- validate;
- coerenti nei codici errore;
- semplici da consumare da frontend.

## Immagini
L’utente deve poter caricare immagini per:
- link principale;
- sottolink.

L’implementazione deve prevedere:
- selezione file da mobile e desktop;
- riduzione/compressione lato client quando utile;
- crop/fit gradevole;
- immagini leggere;
- fallback estetico se l’immagine manca o fallisce.

## PWA
Se fattibile senza complicare troppo il deploy, implementa PWA.

Obiettivi:
- installazione su home screen;
- esperienza quasi-app;
- asset statici cacheati;
- metadata corretti;
- icone app curate.

## Accessibilità
La cura estetica non deve rompere l’usabilità.

Garantisci:
- touch target corretti;
- focus visibile;
- contrasto adeguato;
- supporto tastiera desktop;
- etichette accessibili;
- alternative minime al drag & drop quando necessario.

## Performance mobile
Prestazioni percepite molto importanti.

Richiedi:
- bundle contenuto;
- caricamento rapido;
- rendering fluido;
- immagini ottimizzate;
- lazy loading dove sensato;
- minimizzazione dei rerender;
- UX reattiva anche su dispositivi medi.

## Direzione estetica dettagliata
Segui queste linee:
- design contemporaneo 2026, pulito e premium;
- niente look da dashboard enterprise;
- niente look amatoriale o eccessivamente “template”; 
- interfaccia visivamente coerente in tutte le schermate;
- focus forte su tile, immagini, spazi e gerarchia.

### Linee visuali consigliate
- palette sobria con 1 accento principale;
- superfici pulite e ben separate;
- rounded corners moderne;
- ombre soft;
- tipografia sans moderna e leggibile;
- microanimazioni discrete;
- dark mode credibile e non gimmick.

### Pattern UI consigliati
- header mobile compatto;
- floating action button oppure CTA mobile ben posizionata;
- bottom sheet per editing;
- card/tile modulari;
- drag handle espliciti;
- skeleton loading eleganti;
- empty state curato.

## Deliverable richiesti
Genera un progetto ordinato e credibile per sviluppo reale.

File richiesti:
- `README.md`
- `ARCHITECTURE.md`
- `TODO.md`
- `package.json`
- `wrangler.toml`
- `src/`
- `worker/` o equivalente
- schema SQL iniziale
- types condivisi
- servizi API frontend
- componenti UI modulari

## README
Il README deve includere:
- panoramica;
- stack;
- setup locale;
- env vars;
- deploy Pages;
- deploy Worker;
- setup D1;
- setup R2 se usato;
- note sul free tier;
- bootstrap utente tramite link personale.

## ARCHITECTURE.md
Deve spiegare:
- perché questa architettura è adatta a Cloudflare gratuito;
- come funziona il bootstrap multiutente;
- come vengono persistiti i dati;
- come vengono gestite immagini e upload;
- come è stata ottimizzata la UX mobile;
- quali sono i tradeoff.

## TODO.md
Dividi il lavoro per milestone concrete:
- foundation;
- design system mobile;
- bootstrap utente;
- CRUD righe;
- CRUD sottolink;
- upload immagini;
- reorder touch;
- PWA;
- QA mobile;
- deploy finale.

## Regole implementative
Quando generi il progetto:
- fai scelte concrete, non lasciare solo teoria;
- crea file reali e strutture reali;
- imposta TypeScript in modo rigoroso;
- separa UI, domain logic e API;
- cura naming e riusabilità;
- configura lint e format;
- mantieni codice leggibile.

## Cosa evitare assolutamente
- UI desktop-first adattata male a mobile;
- design banale da pannello admin;
- architettura troppo complessa per il caso d’uso;
- dipendenze che ostacolano il deploy gratis;
- drag & drop mobile fragile;
- immagini pesanti non ottimizzate;
- flussi utente poco chiari.

## Prompt finale operativo
Costruisci una web app completa per organizzare link personali multiutente, pubblicabile su Cloudflare con frontend su Pages e backend su Worker, con forte priorità al deploy gratuito, all’eccellenza mobile-first e a un design moderno, coerente e accattivante.

L’app deve includere:
- bootstrap utente tramite link personale del Worker;
- persistenza della configurazione sul dispositivo;
- home screen modulare in stile smartphone;
- righe con link principale e sottolink associati;
- immagini personalizzabili per tutte le tile;
- riordino drag & drop touch-friendly;
- backend leggero e affidabile compatibile col free tier Cloudflare.

Quando devi scegliere tra più opzioni, decidi nell’ordine seguente:
1. compatibilità con deploy gratuito su Cloudflare;
2. qualità UX mobile;
3. qualità estetica e coerenza visuale;
4. semplicità architetturale;
5. manutenibilità.