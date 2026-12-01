# Diario di progettazione della tesi — Dungeon Master Companion

**Corso di laurea:** Interfacce e Tecnologie della Comunicazione  
**Progetto:** Dungeon Master Companion (DMC), applicazione web per la progettazione e la gestione di campagne di Dungeons & Dragons  
**Versione di lavoro:** Crooked Realms R4.8 (interfaccia e Compendio); predisposizione distribuzione R4.9 sul ramo R4.2  
**Periodo documentato in questa voce:** novembre 2026  
**Branch di sviluppo:** `feature/r4-2-gestione-dati-integrazione`

Questo diario registra il percorso di progettazione, le criticità emerse durante l'uso dell'applicazione, le decisioni adottate e le verifiche disponibili. È distinto dal registro tecnico `REVISIONE_FUNZIONALE_R4_2.md`, che conserva dettagli di implementazione e riferimenti alle pipeline.

## 12 novembre 2026 — Revisione dell'esperienza d'uso e della struttura software

### Contesto

Con le principali funzionalità già operative, la fase di lavoro si è concentrata su un problema tipico dei gestionali: la quantità di informazioni da mostrare può crescere fino a rendere complessi anche i compiti più frequenti. In DMC il problema si è manifestato soprattutto nella creazione di mostri homebrew, nella preparazione delle sessioni e nell'accesso rapido alle azioni durante il combattimento.

La revisione è stata guidata da prove d'uso informali e osservazioni del progettista, **non** da uno studio sperimentale con campione di utenti. Le valutazioni qualitative riportate in questa voce non costituiscono misurazioni di efficacia o usabilità.

### 1. Editor dei mostri: dall'elenco continuo alla compilazione per sezioni

**Problema osservato.** La creazione e la modifica dei mostri richiedevano di attraversare un modulo lungo e denso, difficile da scansionare visivamente. La completezza del modello dati si traduceva in un'interfaccia percepita come impegnativa.

**Decisione progettuale.** Riorganizzare lo stesso editor in sei sezioni navigabili: **Identità, Statistiche, Capacità, Azioni, Descrizione e Revisione**. La navigazione non è rigidamente sequenziale: l'utente può raggiungere direttamente la sezione necessaria, sia durante la creazione sia durante la modifica. La scheda conserva i campi preesistenti e il formato di salvataggio. In una revisione successiva, i sei passaggi sono stati disposti su un'unica riga su desktop, con una griglia adattiva per schermi meno larghi.

**Motivazione per la tesi.** L'intervento applica una forma di *progressive disclosure*: le informazioni vengono raggruppate per compito, limitando la quantità di campi visibili contemporaneamente. Il beneficio atteso è una minore difficoltà di orientamento; non è ancora stato quantificato sperimentalmente.

### 2. Collegamento tra PNG del Bestiario e campagne

**Problema osservato.** Il Bestiario permetteva di creare PNG personalizzati, ma il registro dei PNG della campagna richiedeva di inserirli nuovamente. Mancava un collegamento immediato tra una risorsa già definita e il suo impiego narrativo.

**Decisione progettuale.** Introdurre l'azione «Aggiungi dal Bestiario», mantenendo distinto il PNG narrativo della campagna dalla relativa scheda homebrew. Il collegamento conserva il riferimento alla creatura, mentre ruolo, obiettivo, personalità, segreti e dialoghi rimangono specifici di ciascuna campagna. È stata prevista la prevenzione dei duplicati nello stesso registro e la rimappatura dei riferimenti durante le importazioni dei backup che richiedono nuovi identificativi.

**Motivazione per la tesi.** L'obiettivo è favorire il *riuso delle informazioni* e ridurre la duplicazione dell'input, senza sacrificare la contestualizzazione narrativa.

### 3. Preparazione delle sessioni: centralità del compito principale

**Problema osservato.** Dopo aver creato una sessione, i relativi campi di compilazione erano collocati sotto strumenti accessori, tra cui il registro PNG. Inoltre «Elementi interattivi» e «Attività monitorata» risultavano difficili da interpretare senza un contesto.

**Decisione progettuale.** Portare la sessione appena creata immediatamente in evidenza, predisponendo focus e scorrimento automatico verso la scheda. Riorganizzare la preparazione in tre aree liberamente navigabili: **Impostazioni, Scene, Strumenti opzionali**. Gli strumenti opzionali sono stati spostati dopo le scene e accompagnati da esempi, come una leva da attivare o un rituale collettivo da monitorare.

**Motivazione per la tesi.** Si è intervenuti sull'*architettura dell'informazione* e sulla *gerarchia dei compiti*: il flusso principale deve restare riconoscibile e immediato, mentre le funzioni meno frequenti non devono ostacolare l'avvio della preparazione.

### 4. Conduzione e battaglia: informazioni operative al momento opportuno

**Problema osservato.** Durante un combattimento, le azioni di una creatura non erano abbastanza immediate da raggiungere rispetto alle statistiche complete.

**Decisione progettuale.** Introdurre una scheda tattica compatta, collocando azioni, azioni bonus, reazioni e azioni speciali in pannelli espandibili vicini ai controlli di combattimento. La scheda completa rimane comunque disponibile.

**Motivazione per la tesi.** La disposizione dà priorità all'*informazione pertinente al contesto d'uso*, distinguendo la consultazione operativa dalla lettura approfondita.

### 5. Qualità del codice: formattazione e refactoring per responsabilità

**Problema osservato.** Alcuni sorgenti presentavano righe molto lunghe; inoltre `GestioneSessioni.vue` combinava normalizzazione dei dati, preparazione, gestione dei PNG, configurazione degli incontri e Conduzione in un unico componente.

**Decisioni tecniche.**

- Uniformare la formattazione dei file Vue, JavaScript, CSS e dei test mediante Prettier; escludere temporaneamente `DashboardView.vue`, la cui formattazione automatica produceva un errore di compilazione del template.
- Estrarre la normalizzazione in `src/dati/preparazioneSessioni.js` e la valutazione degli incontri in `src/dati/valutazioneIncontro.js`.
- Separare le interfacce in `RegistroPNCampagna.vue`, `StrumentiOpzionaliSessione.vue`, `ImpostazioniSessione.vue`, `EditorDettagliScena.vue` e `ConduzioneSessione.vue`.
- Conservare nel componente principale la logica di coordinamento, il controllo della sessione attiva e le operazioni condivise; utilizzare proprietà, eventi e callback Vue per comunicare tra componenti.
- Preservare, per quanto possibile, i formati di campagna e i collegamenti alle schede del Bestiario.

**Evoluzione dimensionale.** Nel corso degli interventi, `GestioneSessioni.vue` è passato da circa **80.935** caratteri prima dell'estrazione del registro PNG a circa **30.900** caratteri dopo l'estrazione della Conduzione. Si tratta di un indicatore grezzo di distribuzione del codice, **non** di una misura diretta della qualità del software.

**Motivazione per la tesi.** Il refactoring mira a una più chiara *separazione delle responsabilità* e a una maggiore manutenibilità. La formattazione e il refactoring sono interventi diversi: la prima migliora la presentazione del codice, il secondo ne modifica l'organizzazione interna.

### 6. Compendio SRD: avanzamento e criteri di affidabilità

Il Compendio è stato ampliato senza equiparare la presenza di una voce alla completezza editoriale della sua scheda. Tra gli interventi recenti figurano l'espansione dell'indice dell'equipaggiamento d'avventura a **82 voci** e l'inserimento di **25 nuove schede tabellari** relative a cavalcature, finimenti e veicoli.

La distinzione tra **dati strutturati verificati nelle tabelle** e **descrizioni normative ancora da revisionare** è stata mantenuta esplicita. Classi, oggetti magici e ulteriori parti dell'SRD necessitano di completamento e controllo editoriale. Il registro dettagliato delle integrazioni si trova in `docs/COMPENDIO_SRD_STATO.md`.

### 7. Verifiche effettivamente svolte

Gli interventi sono stati integrati sul branch R4.2 e sottoposti a pipeline automatiche comprendenti test, ESLint, Oxlint e build di produzione. L'ultima pipeline relativa alla separazione della Conduzione è risultata riuscita: [GitHub Actions — run 43282451087](https://github.com/Zagone/DMC-Dungeon-Master-Companion/actions/runs/43282451087).

**Limite metodologico:** il superamento della pipeline attesta la riuscita dei controlli previsti, ma non certifica l'assenza di regressioni nell'interfaccia. Non risulta ancora documentato un collaudo manuale end-to-end di tutti i flussi dopo l'estrazione dei componenti.

### 8. Verifiche e attività residue

Resta da effettuare una verifica pratica dei seguenti scenari:

1. Creare una campagna, una sessione e più scene; compilare le tre sezioni di preparazione e verificare la conservazione dei dati dopo il refresh.
2. Creare un PNG homebrew nel Bestiario, collegarlo alla campagna e associarlo a una scena.
3. Aggiungere indizi, passaggi, un'attività monitorata e un incontro con più creature differenti.
4. Avviare la Conduzione, passare tra le scene, aggiornare stati e completamento dei passaggi, compilare il resoconto.
5. Caricare l'incontro nella Battaglia e verificare la sostituzione dei nemici senza perdita delle informazioni dei personaggi giocanti.
6. Esportare e reimportare un backup, controllando integrità e riferimenti dei dati.
7. Verificare l'interfaccia su desktop e mobile, inclusa la navigazione da tastiera.

Rimangono inoltre aperte la revisione editoriale completa del Compendio SRD e la gestione dell'eccezione Prettier della Dashboard.

### Considerazione conclusiva

Questa fase ha mostrato come il lavoro di progettazione non si esaurisca nell'aggiunta di funzionalità. Una volta realizzati i flussi principali, l'uso dell'applicazione rende evidenti problemi di orientamento, priorità delle informazioni e organizzazione tecnica. Le revisioni della R4.2 hanno quindi perseguito due obiettivi complementari: **ridurre la complessità percepita dal Dungeon Master** e **rendere il codice più modulare**, preservando il funzionamento delle campagne già create. L'efficacia delle scelte UX rimane da verificare attraverso un collaudo strutturato, evitando di trasformare impressioni informali in risultati sperimentali.

## 13 novembre 2026 — Dal Compendio strutturato alla distribuzione multipiattaforma

### Contesto: necessità di utilizzo su iPad e disponibilità fuori dall'ambiente di sviluppo

DMC nasce come applicazione web per Dungeon Master, ma fino a questa fase veniva avviata principalmente tramite il server di sviluppo Vite su un computer Windows. Questa modalità era adeguata alla programmazione, non all'uso quotidiano su dispositivi diversi: per raggiungere l'app dall'iPad, infatti, sarebbe stato necessario mantenere acceso il PC e condividere la stessa rete locale.

**Esigenza emersa:** poter aprire DMC da Safari su iPad, dal computer e da altri dispositivi, con un unico URL e senza dipendere dall'ambiente locale di sviluppo. Questa esigenza evidenzia la distinzione fra un prototipo funzionante in un ambiente controllato e un servizio web effettivamente accessibile nel suo contesto d'uso.

### 1. Evoluzione del Compendio SRD e organizzazione dell'informazione

Nel corso delle revisioni R4.4–R4.8, il Compendio è passato dalla semplice indicizzazione di porzioni del PDF alla rappresentazione più strutturata delle informazioni dell'SRD italiana 5.2.1. Lavorare direttamente sui testi estratti ha evidenziato errori caratteristici dei documenti a colonne: tabelle inserite nel corpo di una descrizione, parti di voci adiacenti associate alla scheda sbagliata e privilegi di classe non facilmente individuabili.

Sono stati effettuati i seguenti interventi:

- Delimitazione delle dodici classi a partire dalle intestazioni effettive, per evitare contaminazioni tra sezioni che condividono una pagina.
- Ricostruzione delle **240 righe di progressione** (20 livelli per ciascuna delle 12 classi), con risorse specifiche e slot incantesimo.
- Distinzione esplicita tra **tratti iniziali**, **progressione numerica**, **privilegi di classe** e **sottoclasse prevista dall'SRD**, con descrizioni collegate ai rispettivi livelli.
- Estrazione separata delle opzioni di Metamagia dello Stregone e delle Suppliche occulte del Warlock.
- Chiusura iniziale della tabella di avanzamento e della sezione sottoclasse, con apertura su richiesta; nella tabella l'utente può selezionare un livello oppure confrontarli tutti.

**Motivazione progettuale.** La quantità delle informazioni è elevata, ma la maggior parte non è necessaria contemporaneamente. L'adozione di pannelli richiudibili applica la *divulgazione progressiva*, lasciando accessibili i contenuti approfonditi senza sovraccaricare la schermata. L'effetto atteso è una consultazione più mirata durante la preparazione e la conduzione di una sessione. Non sono ancora disponibili misure sperimentali di efficienza, tempo di ricerca o soddisfazione; pertanto tali effetti restano **ipotesi da validare**.

**Distinzione metodologica.** Una tabella presente e leggibile non implica che tutto il Compendio sia editorialmente completo. Le descrizioni normative ricavate dal PDF continuano a richiedere revisione puntuale, come descritto in `docs/COMPENDIO_SRD_STATO.md`.

### 2. Decisione di distribuzione: hosting statico su Cloudflare Pages

Sono state considerate due strade operative: l'accesso al server Vite tramite rete Wi-Fi locale, utilizzabile solo con PC acceso, e la pubblicazione permanente della build statica su un servizio HTTPS. Per rispondere all'esigenza di utilizzare DMC su iPad anche fuori dalla rete domestica, è stata scelta la seconda soluzione.

Il servizio individuato è **Cloudflare Pages**, nella configurazione gratuita per siti statici e con distribuzione da repository GitHub. La scelta deriva dalle caratteristiche tecniche dell'architettura esistente:

- DMC è sviluppata con **Vue 3 + Vite**, che produce un insieme di file statici nella directory `dist`.
- Il **router hash** già presente (`createWebHashHistory()`) gestisce la navigazione sul client, senza introdurre un server applicativo per le rotte.
- Gli archivi SRD JSON possono essere distribuiti come risorse statiche e caricati all'occorrenza.
- Collegare il ramo di sviluppo al servizio di hosting consente di associare le pubblicazioni a commit e pipeline di verifica, preservando la tracciabilità del processo.

**Configurazione predisposta:** versione di Node.js stabilizzata tramite `.node-version` (`24.12.0`), comando `npm run build`, directory `dist` e ramo `feature/r4-2-gestione-dati-integrazione`. Quest'ultimo è stato scelto perché `main` non contiene ancora gli ultimi interventi del progetto.

**Perimetro dei costi:** per la versione statica, il piano Free di Cloudflare Pages offre un livello di risorse adeguato alla sperimentazione iniziale, senza costo mensile previsto per l'hosting. La valutazione non comprende un eventuale dominio personalizzato o futuri servizi backend, che andrebbero preventivati a parte.

### 3. Persistenza e limiti della distribuzione su più dispositivi

La pubblicazione del front-end **non equivale alla sincronizzazione dei dati**. L'architettura attuale salva campagne, homebrew e preferenze nel `localStorage` del browser. Tale spazio è associato al dispositivo e all'origine del sito: i dati presenti nel browser del PC non saranno automaticamente disponibili sull'iPad né sulla versione `*.pages.dev`.

La continuità dei dati tra dispositivi è quindi garantita, allo stato attuale, soltanto dal trasferimento **manuale dei file JSON** tramite le funzioni di esportazione e importazione dell'Archivio. Questa scelta permette di pubblicare la web app senza introdurre immediatamente sistemi di autenticazione o un database, ma limita la continuità d'uso fra dispositivi.

Questa limitazione diventa un requisito di progettazione per un'eventuale fase successiva: valutare un modello di accesso autenticato e sincronizzazione cloud senza compromettere esportabilità, controllo dell'utente sui dati e interoperabilità.

### 4. Pubblicazione web, installabilità e disponibilità offline

Sono stati distinti tre concetti che possono essere facilmente confusi:

1. **Sito pubblicato:** accessibile da un browser tramite URL HTTPS, anche a computer di sviluppo spento.
2. **Collegamento nella schermata Home:** permette l'apertura rapida dall'iPad, ma non garantisce di per sé disponibilità offline.
3. **PWA offline:** richiede una strategia aggiuntiva di manifest, cache e service worker, non attivata dalla sola pubblicazione su Cloudflare Pages.

Per evitare di attribuire funzionalità non ancora realizzate, il requisito immediato è limitato alla pubblicazione e all'uso online multipiattaforma. L'eventuale modalità offline è registrata come evoluzione separata.

### 5. Verifiche, evidenze e attività ancora da effettuare

**Preparazione effettuata nel repository:** guida di configurazione e attivazione Cloudflare, blocco esplicito della versione Node, definizione delle impostazioni della build e protocollo di collaudo iPad/desktop. Il documento di riferimento è `docs/PUBBLICAZIONE_CLOUDFLARE_PAGES.md`.

**Stato della pubblicazione:** al momento di questa annotazione, **il collegamento dell'account Cloudflare al repository e il primo deploy non sono ancora stati eseguiti**. Non esiste quindi un URL di produzione verificato da riportare come risultato. L'attivazione deve essere completata nel pannello Cloudflare dal proprietario dell'account.

**Verifiche da eseguire dopo il deploy:** apertura HTTPS, caricamento archivi JSON, navigazione e refresh, persistenza in Safari su iPad, trasferimento di backup da PC, conduzione delle scene e battaglia, layout verticale/orizzontale e interazione con i pannelli del Compendio. Vanno registrati risultati osservabili e non semplici aspettative.

**Rilevanza per la tesi.** L'intervento conclude una prima fase di passaggio dall'implementazione locale alla predisposizione per il contesto reale d'uso. La distribuzione online crea le condizioni per svolgere prove di usabilità su dispositivi diversi; non costituisce di per sé una dimostrazione dell'efficacia dell'interfaccia o della robustezza della persistenza.

## 13 novembre 2026 — Primo tentativo di distribuzione su Cloudflare Pages

**Evidenza osservata nel pannello Cloudflare.** Il progetto `dmc-dungeon-master-companion` è stato creato e collegato al repository GitHub. Due tentativi iniziali di deploy hanno terminato la build Vite correttamente e caricato gli asset statici sul servizio, ma la fase conclusiva è fallita.

L'estratto del registro del primo tentativo riporta:
- `built` e fase di build completata;
- `Success! Uploaded 0 files (43 already uploaded)`, seguito da `Upload complete!`;
- `Success: Assets published!`;
- `Error: Failed to publish your Function. Got error: Unknown internal error occurred.`

Nel pannello il progetto compare con **No production deployment yet** e due tentativi falliti. Queste informazioni consentono di distinguere la **compilazione riuscita del front-end** dal **fallimento nella pubblicazione finale**. Il messaggio è generico e non prova un errore nel codice dell'applicazione né identifica con certezza la causa lato Cloudflare.

**Azione successiva.** Poiché la dashboard non mette a disposizione dell'utente le operazioni di ripetizione o eliminazione dei due tentativi, un aggiornamento documentale versionato sul ramo di produzione viene utilizzato per richiedere una **nuova esecuzione automatica del deployment** attraverso l'integrazione GitHub–Cloudflare. Non sono modificati i file applicativi, i salvataggi o la configurazione di build. L'effettivo avvio, l'esito della nuova esecuzione e l'accessibilità dell'URL vanno verificati nel pannello Cloudflare e, in caso di successo, da Safari su iPad.

**Stato alla redazione della presente annotazione:** hosting non ancora validato, nessuna produzione funzionante dichiarata. In caso di persistenza dello stesso errore è opportuno raccogliere il nuovo log e rivolgersi al supporto Cloudflare, evitando di trattare la compilazione riuscita come prova di distribuzione completata.

## 13 novembre 2026 — Distribuzione riuscita su Netlify: dalla build alla disponibilità del sito

### Evento e decisione

I primi due deploy Cloudflare Pages avevano compilato l'applicazione Vite, caricato gli asset ed erano poi falliti nella fase conclusiva con il messaggio `Failed to publish your Function — Unknown internal error occurred`. Un ulteriore deployment è rimasto fermo per oltre dodici minuti dopo la preparazione delle risorse ed è stato interrotto. Non è stata individuata una causa certa. La ripetizione delle difficoltà nell'ambiente di hosting, in presenza di test e build GitHub riusciti, ha motivato la valutazione di un fornitore alternativo.

**Decisione:** impiegare **Netlify**, mantenendo la stessa architettura di hosting statico, il repository GitHub, il ramo di integrazione e il processo di build Vite. Il cambiamento riguarda la modalità di distribuzione, **non** il codice funzionale o il modello dei dati.

### Configurazione e risultato osservato

Dalla schermata «Project overview» di Netlify, condivisa il 13 novembre 2026, si rilevano:
- repository collegato: `Zagone/DMC-Dungeon-Master-Companion`;
- ramo di produzione: `feature/r4-2-gestione-dati-integrazione`;
- ultimo commit pubblicato: `eb1d77e`, relativo alla documentazione del tentativo Cloudflare;
- comando di compilazione: `npm run build`;
- directory di pubblicazione: `dist`;
- URL assegnato: **https://dmc-dungeon-master-companion.netlify.app**;
- stato della produzione Netlify: **Published**.

Questi elementi dimostrano che il servizio ha accettato e pubblicato con successo il deploy di produzione del front-end. **Non costituiscono ancora una validazione end-to-end** dei flussi applicativi, dell'accessibilità o dell'esperienza d'uso su iPad.

### Visibilità e disponibilità effettiva

Nella stessa schermata, il progetto appare contrassegnato come **Private** e presenta il comando **Make public**. Secondo la documentazione Netlify sulla *Project visibility*, le nuove pubblicazioni possono richiedere esplicitamente la modifica della visibilità affinché l'URL sia raggiungibile senza autenticazione Netlify. Pertanto, alla data della schermata, si distingue tra:
- **deployment riuscito**: osservato e documentato;
- **visibilità pubblica**: **non ancora confermata**, fino all'azione «Make public» e alla prova con browser non autenticato;
- **utilizzo su iPad**: **non ancora collaudato**.

Il sito pubblico renderà accessibili il software e il materiale SRD distribuito nell'app, non l'archivio personale di campagne salvato nel `localStorage` di ogni browser. L'attuale modello di salvataggio resta individuale per origine e dispositivo, senza sincronizzazione.

### Implicazioni per la progettazione della tesi

L'episodio evidenzia tre aspetti di ingegneria del software e progettazione dell'interazione:

1. **Separazione fra artefatto e infrastruttura:** una build che supera test e compilazione non garantisce automaticamente la riuscita della distribuzione sul provider.
2. **Portabilità:** l'adozione di Vue 3, Vite, file SRD JSON e navigazione hash ha permesso di cambiare servizio mantenendo invariato l'artefatto applicativo.
3. **Verifica contestuale:** la presenza di un URL o dello stato «Published» non dimostra che l'interfaccia sia raggiungibile senza login né che le funzioni siano usabili su Safari iPadOS.

### Prove successive

Dopo «Make public» si dovranno registrare: accesso anonimo via HTTPS, caricamento del Compendio e del Bestiario, apertura delle classi e delle sezioni richiudibili, comportamento responsive in orientamento verticale/orizzontale, creazione e persistenza delle campagne, import/export JSON, conducibilità delle sessioni e battaglie. Si dovrà inoltre verificare un successivo deployment automatico a partire da un commit GitHub, evitando di assumere che il solo collegamento Git garantisca la pubblicazione senza errori.

Fonti di contesto:
- https://docs.netlify.com/manage/security/secure-access-to-sites/project-visibility/
- https://docs.netlify.com/start/quickstarts/deploy-from-repository/

**Stato metodologico:** deploy Netlify di produzione confermato dalla dashboard; accesso pubblico e prove di usabilità su iPad ancora da verificare.

## 13 novembre 2026 — R4.10: navigazione sticky minimale durante la Conduzione su iPad e smartphone

### Problema osservato

Durante le prime verifiche pratiche dell'applicazione pubblicata su Netlify è emerso un problema di **ingombro verticale** della navigazione sticky della campagna su iPad e mobile. La barra manteneva tutte le schede e, dopo lo scorrimento, mostrava anche il nome della campagna e il pulsante di uscita. La combinazione dei due livelli di navigazione occupava una porzione rilevante dello schermo durante la lettura e conduzione delle scene.

Il problema è stato segnalato dal progettista nell'uso dell'applicazione su dispositivi mobili/tablet; non costituisce un risultato di test comparativo con un campione di Dungeon Master.

### Decisione progettuale e realizzazione

La navigazione della campagna viene trasformata **soltanto durante una Conduzione attiva nella sezione Sessioni**, su viewport fino a 1024 px o, su dispositivi dotati di puntatore touch (ad esempio iPad in orizzontale), fino a 1440 px.

La nuova barra è una **piccola pillola centrata sotto l'intestazione globale**, alta circa 46–48 px, con bordo e ombreggiatura leggeri coerenti con Crooked Realms. Contiene:

- un comando compatto con etichetta accessibile per tornare alla dashboard;
- un selettore nativo delle cinque sezioni di campagna, che mostra «Conduzione» quando la sezione attiva è Sessioni e permette di raggiungere Battaglia, Bestiario, Note e Panoramica.

La barra continua a utilizzare la posizione CSS `sticky`; è centrata orizzontalmente e mantiene lo spazio sottostante libero. La navigazione completa resta presente e invariata su desktop e quando non è attiva una Conduzione. La proprietà `--dmc-altezza-navigazione-campagna` continua a misurare la barra realmente renderizzata per preservare la coerenza degli offset usati anche dalla Battaglia.

La scelta di un `<select>` nativo favorisce l'interazione touch e l'accessibilità, mantenendo la navigazione fra le sezioni senza dover disegnare o gestire una lista personalizzata. Le destinazioni rimangono definite in `sezioniCampagna` e percorse dal router esistente; la funzione di scelta ripristina il valore precedente finché il router non ha effettivamente accettato il cambio di sezione, per evitare stati visivi ingannevoli in caso di mancato salvataggio.

### Motivazione UX e limiti di verifica

L'intervento applica il principio di **priorità del contenuto operativo**: durante la Conduzione il testo della scena e i suoi strumenti contestuali devono prevalere visivamente sulla navigazione generale. La riduzione d'ingombro è misurabile nella nuova altezza CSS, ma il miglioramento dell'usabilità richiede validazione empirica.

Sono predisposti test di regressione statici per controllare la condizione di attivazione, il breakpoint per tablet in orientamento orizzontale, la presenza delle cinque sezioni e delle etichette accessibili. I test di codice e la build **non** costituiscono prova di corretta resa visiva su iPadOS: dopo il deploy occorre controllare iPad verticale/orizzontale, telefoni piccoli, focus tastiera, interazione touch e passaggio fra Conduzione e Battaglia.

**Ambito del cambiamento:** `CampagnaView.vue`, `navigazione-campagna.css`, test dedicati. Nessuna modifica a salvataggi, sessioni, scene, bestiario o export/import.

## 13 novembre 2026 — Correzione R4.10b: sticky adattiva in funzione dello scorrimento

### Feedback e problema di implementazione

La prima versione della barra mini della Conduzione (R4.10) risultava visibile **anche prima di scorrere la pagina**. L'intento progettuale era diverso: mantenere la navigazione estesa nella posizione iniziale, per garantire l'orientamento e la scoperta delle sezioni, e passare al controllo minimale **solo quando la testata della campagna non è più visibile**.

Il feedback ha inoltre evidenziato la presenza dell'etichetta «Sezione della campagna», ritenuta ridondante, e la preferenza per un comando testuale «Home» al posto della sola freccia.

### Correzione tecnica

In `CampagnaView.vue`, il valore calcolato `navigazioneConduzioneMini` ora richiede **tutte** le seguenti condizioni:
1. sezione corrente `sessioni`;
2. Conduzione di una sessione effettivamente attiva;
3. `navigazioneCompatta.value === true`, stato già rilevato dalla posizione della testata della campagna rispetto alla topbar tramite `getBoundingClientRect()` e aggiornato al movimento di scroll.

La pillola viene visualizzata solo sotto i breakpoint mobile/tablet, compresi gli iPad touch in orizzontale. Ritornando in alto, lo stato di scroll torna falso e la barra completa riappare. Il comando di uscita mostra il testo **Home** e mantiene un'etichetta accessibile che esplicita la destinazione. Il menu mantiene un'etichetta accessibile discreta («Vai alla sezione») ma non visualizza l'inutile scritta «Sezione della campagna».

### Motivazione UX e verifiche

La modifica distingue **navigazione di orientamento** e **navigazione persistente di servizio**: la prima mostra le scelte quando l'utente entra nella campagna; la seconda minimizza l'ingombro durante la lettura di una scena dopo lo scroll. L'aggiornamento riduce il carico visivo senza nascondere permanentemente le opzioni.

I nuovi test di regressione verificano il vincolo allo scroll, il ritorno all'interfaccia estesa e l'etichetta Home. Restano da validare visivamente sul sito Netlify: transizione in salita/discesa, iPad verticale/orizzontale, leggibilità del selettore e interazione con la barra Battaglia. Nessuna modifica ai salvataggi o ai dati delle campagne.

## 13 novembre 2026 — R4.11: gerarchia informativa e immersione nella Conduzione

### Problema rilevato nella versione pubblicata

La versione precedente di Dungeon Master Companion presentava, quando si entrava in **Conduzione**, una sequenza visiva ridondante: grande intestazione della campagna con il pulsante «Impostazioni», navigazione sticky della campagna e un secondo pannello che riportava il nome della sessione con il comando «Torna alla preparazione». Nel caso esemplificativo **Il Sesto Rintocco**, la ripetizione di titoli in sezioni diverse della stessa schermata era percepita come poco immersiva, e occupava spazio prima dell'accesso alla scena.

Il feedback ha inoltre richiesto che la mini navigazione su iPad e smartphone **non perda la coerenza visiva** rispetto alle placche materiche e ai pulsanti Crooked Realms.

### Decisione e interventi

- **Un'unica testata contestuale su tutti i dispositivi.** Durante una Conduzione attiva nella sezione Sessioni, l'intestazione della campagna assume la forma «**Nome della campagna — Nome della sessione**». Il nome della campagna resta un riferimento contestuale, mentre quello della sessione viene evidenziato in ambra. Il sopratitolo diventa «CONDUZIONE ATTIVA».
- **Riduzione delle ridondanze.** Il precedente riquadro `testata-conduzione`, con l'intestazione della sessione ripetuta, è eliminato. La riga sottostante riporta soltanto lo stato della scena (nome e scene visitate) e il comando «Torna alla preparazione», mantenendo l'accesso alla funzione originale. «Impostazioni» e lo stato amministrativo della campagna non occupano più la testata durante la Conduzione; ritornano nelle altre sezioni.
- **Accessibilità e flusso di focus.** Il focus programmatico previsto all'avvio della Conduzione, precedentemente applicato al titolo nel riquadro interno, viene indirizzato al nuovo `h1` contestuale. La logica di calcolo del punto in cui la sticky diventa compatta viene aggiornata quando cambia l'altezza del titolo.
- **Fedeltà all'identità visiva.** La mini barra introdotta nelle revisioni precedenti conserva la dimensione ridotta e la comparsa solo dopo lo scroll, ma riutilizza la placca ardesia per «Home» e la placca ambra per la sezione «Conduzione», anziché pulsanti genericamente arrotondati. I bordi restano materici con ombra netta e testi leggibili.

### Motivazione UX

La modifica afferma una gerarchia di informazione chiara: **campagna** come contesto generale, **sessione** come unità operativa e **scena** come contenuto corrente. La navigazione rimane disponibile, ma non replica l'identità della sessione in più riquadri. L'obiettivo è incrementare la leggibilità e favorire la continuità narrativa durante la conduzione, particolarmente importante sui dispositivi di ridotte dimensioni.

### Verifiche e limiti

Sono aggiunti test statici che controllano la condizione di attivazione, la presenza del titolo con entrambe le identità, l'assenza della seconda testata, la permanenza del ritorno alla preparazione e il corretto spostamento del focus. Le verifiche di codice, lint e build non sostituiscono un collaudo visivo su Safari iPadOS e browser desktop.

**Ambito:** `CampagnaView.vue`, `ConduzioneSessione.vue`, `navigazione-campagna.css`, test e diario. Nessuna modifica a campagne, JSON, salvataggi o bestiario.

### R4.11b — Regolazione delle dimensioni della mini sticky su tablet (13 novembre 2026)

Dopo il consolidamento della testata immersiva è stato richiesto un incremento contenuto della larghezza della barra sticky compatta sui tablet. La modifica riguarda **soltanto la fase di scroll durante la Conduzione**, senza alterare i breakpoint e la versione completa della navigazione.

Per viewport tablet (701–1024 px e dispositivi touch fino a 1440 px), il comando **Home** passa da 64 a 72 px, il selettore delle sezioni da 134 a 156 px e lo spazio fra i controlli da 3 a 5 px. La larghezza complessiva cresce così da circa 210 a circa 240 px. L'altezza resta invariata. Su smartphone fino a 700 px e su desktop rimangono le dimensioni precedenti.

**Motivazione UX:** incrementare leggermente l'area disponibile per i comandi su tablet, conservando la centralità e la gerarchia visiva della navigazione. Sono stati aggiunti controlli statici sui breakpoint; la verifica visiva su iPad rimane necessaria.

## 13 novembre 2026 — R4.11c: errore di rendering nelle scene con incontri

### Segnalazione

Durante l'uso di DMC su tablet, nella campagna *Il Sesto Rintocco*, l'apertura di alcune scene con collegamenti ai combattimenti produceva uno schermo scuro sul quale rimaneva soltanto l'indicazione del nome dell'applicazione e della versione di sviluppo. Il footer «Versione di sviluppo» è presente anche in `CampagnaView.vue`, per cui **non costituisce prova di un ritorno alla Dashboard**.

### Diagnosi verificata nel codice

Nel componente `ConduzioneSessione.vue` la sezione condizionale `<!-- INCONTRO -->` viene renderizzata quando la scena contiene nemici oppure note di bilanciamento. Il template richiama:

- `difficolta(scena, sessione)`, per presentare la valutazione dell'incontro;
- `creatureDaCollegare(scena)`, per verificare le creature ancora da associare e disabilitare l'avvio del combattimento quando necessario.

Le due funzioni **erano correttamente definite in `GestioneSessioni.vue`, ma non incluse tra le proprietà (`props`) del componente figlio né trasmesse nell'istanza `<ConduzioneSessione>`**. Il percorso di rendering, quindi, poteva generare un'eccezione solo nelle scene per le quali la sezione Incontro risultava visibile. È una causa individuata staticamente e coerente con il sintomo riferito; non sono stati acquisiti log della console Safari per dimostrare il messaggio preciso emesso nel dispositivo.

### Correzione

Sono state aggiunte entrambe le proprietà come funzioni obbligatorie al contratto del componente figlio; in `GestioneSessioni.vue` vengono ora collegate con gli attributi `:creature-da-collegare` e `:difficolta`. Non è stata modificata la logica di calcolo, la struttura dei dati dell'incontro, il passaggio alla Battaglia o la persistenza delle campagne.

È stato aggiunto `tests/conduzione-incontri-regressione.test.js`, che verifica: contratto di proprietà, collegamento dal genitore, utilizzo di entrambi i metodi nel riquadro condizionale e permanenza dei controlli «Carica in Battaglia».

### Verifica e limiti

La correzione è soggetta a test Node, ESLint, Oxlint e build Vite della pipeline GitHub. Il collaudo definitivo rimane **riprodurre la scena specifica su Safari iPadOS dopo il deploy Netlify**, verificare che l'incontro sia leggibile e che l'avvio della Battaglia funzioni senza perdere i dati. Eseguire un backup JSON della campagna prima del nuovo test.

**Valore per la tesi:** l'episodio mette in evidenza la necessità di coprire nei test anche i rami condizionali dell'interfaccia Vue e i contratti fra componenti, non solo l'integrità dei dati.

## 13 novembre 2026 — R4.12: gerarchia della navigazione differenziata fra desktop e dispositivi touch

### Problema emerso e ipotesi progettuale

Durante la conduzione di campagne su tablet e smartphone, soprattutto in **Battaglia**, la sovrapposizione della top bar globale, della barra sticky con le sezioni della campagna e della barra sticky dei turni riduceva sensibilmente lo spazio destinato alle schede dei combattenti. L'ipotesi individuata è che la navigazione della campagna possa rimanere **statica su dispositivi piccoli/touch**, dato che lo scorrimento manuale risulta naturale, mentre i comandi necessari a ogni turno del combattimento devono restare immediatamente disponibili. La soluzione mantiene invece l'interazione precedente su desktop.

### Scelta progettuale: navigazione statica + un solo strumento operativo persistente

- **Tablet/smartphone:** la navigazione delle sezioni (Panoramica, Sessioni, Battaglia, Bestiario, Note) è nel normale flusso della pagina e scompare dall'area visibile durante lo scroll. È stato rimosso il precedente meccanismo della pillola sticky mobile. Il criterio CSS combina viewport fino a 1024 px e dispositivi touch fino a 1440 px, coprendo anche il tablet in orientamento orizzontale.
- **Top bar globale DMC:** rimane persistente come riferimento navigazionale, senza essere modificata in questa revisione.
- **Battaglia su touch:** la barra operativa è ancora sticky ma, superata la sua posizione iniziale, si riduce a una singola riga di circa 50–52 px; riporta l'indicazione compatta del round, il nome troncabile del combattente attivo e tre comandi touch (turno precedente, successivo, gestione delle iniziative). I pulsanti rimangono di almeno 42 px e conservano etichette accessibili; l'elenco delle iniziative si apre come pannello separato senza aumentare l'altezza permanente della barra.
- **Desktop:** rimangono la navigazione sticky della campagna e il precedente comportamento di contrazione della barra Battaglia, perché lo spazio disponibile e il modello d'interazione sono differenti.

### Implicazioni tecniche

La condizione di contrazione della Battaglia, gestita in `src/stato/stickyBattaglia.js`, in precedenza assumeva che la navigazione della campagna fosse sticky e valutava la posizione del combattimento rispetto al bordo inferiore della navigazione. Dopo aver reso quest'ultima statica, quella soglia non è più utilizzabile su tablet: il codice sceglie una soglia alternativa basata sull'altezza reale della top bar globale. Sono stati introdotti controlli statici per verificare la condizione responsive, la disponibilità delle azioni e il comportamento desktop invariato; i test precedenti sulla pillola mobile sono stati sostituiti perché non descrivono più il requisito attuale.

La nuova barra è ottenuta riutilizzando il componente esistente `GestioneBattaglia.vue`, senza creare un secondo set di pulsanti o duplicare la gestione dello stato dei turni. La presentazione testuale completa resta disponibile prima dello scroll; in modalità compatta sono usati simboli accompagnati da `aria-label` e `title`.

### Validazione da effettuare

La soluzione deve essere valutata sul sito Netlify con test pratici su iPad (verticale e orizzontale), smartphone e desktop. Verificare in particolare: visibilità completa delle schede in scroll, attivazione/ripristino della mini barra, cambiamento dell'iniziativa, menu accessibile, stato di round, assenza di elementi sovrapposti, focus tastiera e comportamento con nomi lunghi o molte iniziative. **Non sono ancora disponibili risultati empirici** che dimostrino un miglioramento misurato dell'usabilità; è una modifica sperimentale in risposta al feedback del progettista.

**Ambito:** `CampagnaView.vue`, `navigazione-campagna.css`, `GestioneBattaglia.vue`, `sticky-battaglia.css`, `stickyBattaglia.js`, test di regressione e diario. Nessuna modifica alla persistenza o alla struttura delle campagne.

### R4.12b — Correzione dell'offset della barra sticky Battaglia su tablet (13 novembre 2026)

La prima prova della R4.12 su tablet ha evidenziato una **parziale sovrapposizione della barra operativa del combattimento con l'interfaccia superiore del browser**. Per migliorare la visibilità senza modificare l'altezza della barra o ridurre le aree touch, è stato aumentato da 4 px a **16 px** il margine tra la barra DMC e la sticky Battaglia sui dispositivi piccoli o touch, conservando invariato il layout desktop.

In `sticky-battaglia.css`, il nuovo valore viene definito dalla proprietà custom `--dmc-margine-sticky-battaglia-touch` e riutilizzato per `top` e `scroll-margin-top`. In `stickyBattaglia.js`, la soglia di attivazione della modalità compatta legge lo stesso valore CSS, evitando disallineamenti tra la posizione effettiva della sticky e la logica di interazione. Il test responsive verifica entrambi.

**Verifica residua:** ripetere la prova su Safari iPadOS, anche ruotando il tablet e facendo comparire o scomparire la barra del browser. L'assenza di sovrapposizioni richiede conferma sul dispositivo reale.

## 14 novembre 2026 — R4.13: eliminazione dei pannelli informativamente vuoti nelle schede nemici su touch

### Osservazione d'uso

Durante il collaudo tablet della Battaglia è stata segnalata la presenza di pannelli espandibili poco informativi, in particolare «Difese, immunità e informazioni aggiuntive», che in alcuni nemici (caso di riferimento: **Uccello Stigeo**) proponevano un'apertura priva di dati utili, ad esempio il valore «Nessuna». È stata inoltre richiesta la rimozione su mobile/tablet del menu «Consulta la scheda originale completa», che ripropone le informazioni presenti nei pannelli tattici.

### Decisione di progettazione

L'obiettivo è migliorare la **densità informativa** delle schede di combattimento, riducendo gli elementi interattivi privi di contenuto e la duplicazione della stessa informazione. La modifica è limitata ai viewport piccoli o touch: fino a 1024 px, e sui dispositivi touch fino a 1440 px (ad esempio iPad in orizzontale). L'interfaccia desktop resta invariata.

La sezione «Difese, immunità e informazioni aggiuntive» viene nascosta solo se non è presente **alcuna informazione effettiva** nei campi resistenze, vulnerabilità, immunità ai danni, immunità alle condizioni, abilità, linguaggi ed equipaggiamento. Stringhe segnaposto come «Nessuna», «—» o «Non indicato» non costituiscono dati utili. Se almeno un campo ha un valore significativo, il menu rimane visibile; eventuali singole righe con dati assenti vengono occultate solo nella versione touch.

Il menu «Consulta la scheda originale completa» viene nascosto in **tutte le schede dei nemici nella Battaglia su touch**. Il componente completo rimane disponibile nella versione desktop; le azioni, i tratti, le caratteristiche, i tiri salvezza e le altre informazioni operative presenti in `SchedaTatticaCreatura` restano accessibili anche su tablet.

### Implementazione e controlli

- `src/dati/visibilitaTattica.js`: regole pure e riutilizzabili per distinguere campi vuoti, segnaposto e dati reali.
- `SchedaTatticaCreatura.vue`: applicazione reattiva del criterio al pannello delle informazioni aggiuntive, con media query coerente con la navigazione touch.
- `GestioneBattaglia.vue`: menu della scheda originale mantenuto su desktop ma non visualizzato nei viewport touch.
- `tests/visibilita-tattica-touch.test.js`: casi senza dati, dati parziali e dati presenti, comprese le informazioni di un nemico esemplificativo denominato «Uccello Stigeo» (fixture di verifica, non estrazione della scheda SRD), e controlli sui breakpoint e sulla disponibilità delle schede operative.

La modifica interessa solo il livello di presentazione: **non altera i dati del Bestiario, le statistiche dei nemici, le azioni, la persistenza o gli export JSON**. La scelta non va interpretata come affermazione che il nemico non possieda difese: vengono occultati soltanto i campi effettivamente privi di informazioni nell'istanza caricata.

### Collaudo residuo

Da verificare su iPadOS e telefono: scheda senza dati extra, scheda con immunità o resistenze, scheda con sole abilità o lingue, disponibilità del menu completo su desktop, assenza di duplicazioni indesiderate e corretta accessibilità tramite tastiera e lettori di schermo. I test automatici coprono la logica dei dati e la presenza delle regole CSS, ma non sostituiscono la verifica visiva su browser reali.

## 14 novembre 2026 — R4.14: ricostruzione homebrew di Aldren e note contestuali dei capitelli

### Contesto

Durante la verifica del personaggio homebrew **Aldren**, antagonista finale de *Il Sesto Rintocco*, è emerso che la vecchia voce `custom-aldren` conservata in `modelliLegacy.js` conteneva solo l'attacco base e un segnaposto generico per i poteri. Non rappresentava più la configurazione narrativa della plancia storica.

Sono stati recuperati i testi dei tre poteri speciali dai materiali originali della campagna: Campana dell'Oblio (TS Costituzione CD 12, 1d6 tuono entro 6 m), Catene del Rimorso (TS Forza CD 12, velocità 0 entro 9 m), Voce del Giudizio (TS Saggezza CD 12, Spaventato entro 9 m), e le interazioni di **Memoria**, **Compassione**, **Coraggio**, **Verità** e **Sacrificio**.

### Decisione e realizzazione

Su richiesta del progettista, l'homebrew completo esportato come `DMC_Creatura_Aldren.json` utilizza **55 PF massimi direttamente nella scheda**, con CA 13 e attacco normale +4, danni 1d8+2. Questo valore è una scelta applicativa attuale e non una correzione del vecchio prototipo, che riportava 40 PF.

Per separare la descrizione del potere dal relativo contesto della campagna, le regole conservano la proprietà `descrizione` e acquistano la proprietà opzionale `notaCapitello`. Le note non sono aggiunte indiscriminatamente alla fine della scheda: vengono associate agli elementi corrispondenti:

- attacco normale: Coraggio e Compassione;
- Campana dell'Oblio: Memoria;
- Voce del Giudizio: Verità;
- capacità narrativa di redenzione: Sacrificio.

Catene del Rimorso rimane senza una nota di contrasto diretto. Le note si applicano **solo dopo il ripristino del capitello corrispondente**; costituiscono promemoria per il DM, non automazioni garantite dal motore Battaglia.

I componenti `SchedaTatticaCreatura.vue` e `SchedaCreatura.vue` mostrano `notaCapitello` **immediatamente sotto la regola interessata**, in testo di dimensioni inferiori (0,74 rem), corsivo e colore secondario. Il campo è modificabile nell'editor homebrew, sia per tratti sia per azioni. La formattazione con `white-space: pre-line` conserva la separazione tra più capitelli nella stessa nota. Il modello dati e gli archivi JSON già preservano i campi aggiuntivi, senza richiedere migrazioni.

### Verifiche e limiti

Sono aggiunti test dedicati a visualizzazione contestuale, stile grafico, editabilità e conservazione delle annotazioni nella normalizzazione/creazione di istanze, verificando anche i 55 PF. La correttezza visiva richiede verifica in browser dopo il prossimo rilascio: le build automatiche Netlify sono attualmente sospese per contenere il consumo dei crediti. L'esportazione JSON creata in questa attività resta scaricabile indipendentemente dalla pubblicazione web.

La ricostruzione mantiene le abilità documentate dalla vecchia plancia ma non inventa nuove statistiche mancanti (caratteristiche, tiri salvezza, GS e simili). Questo costituisce un limite dichiarato della scheda recuperata.

## 14 novembre 2026 — R4.15: suggerimenti del copione non vincolanti in TUTTE le campagne

### Problema ricorrente

Durante il collaudo di *Il Sesto Rintocco* si è ripresentato un blocco della funzione **Carica in Battaglia** in una scena che aveva già dei nemici associati. Un testo narrativo come «Carica Aldren nell'incontro», conservato nel campo legacy `incontro.richiedeCreature`, veniva erroneamente interpretato come un prerequisito tecnico e confrontato con i nomi dei mostri mediante ricerca testuale. Quando le stringhe non coincidevano esattamente, il pulsante veniva disabilitato nonostante fosse presente una creatura collegata.

L'utente ha esplicitamente richiesto che la correzione valga **globalmente per tutte le campagne**, esistenti, importate, homebrew e generate, e non solo per Aldren.

### Decisione generale di architettura UX

Il sistema distingue ora:
- **Nemici effettivi** (`incontro.nemici`): unica fonte delle creature da istanziare per la Battaglia. Se non esiste alcun nemico l'avvio è disabilitato; gli elementi selezionati devono avere schede valide e quantità ammesse.
- **Promemoria narrativi** (`incontro.richiedeCreature`): consigli o call to action facoltative. Restano consultabili nella Preparazione e nella Conduzione, ma **non possono mai bloccare il pulsante, l'apertura della conferma, il caricamento effettivo o la valutazione della difficoltà**.

Sono state rimosse le verifiche bloccanti da `GestioneSessioni.vue`, `ConduzioneSessione.vue` e dalla funzione condivisa `valutaIncontro()`; il testo dei promemoria nei componenti di preparazione e conduzione è stato reso esplicitamente facoltativo. Il campo `richiedeCreature` è conservato per retrocompatibilità con le campagne già salvate: **nessuna migrazione distruttiva o modifica dei salvataggi esistenti**.

La funzione pura `suggerimentiCreatureNonCollegate()` controlla esclusivamente quali suggerimenti mostrare, riconoscendo nomi, alias e call to action come «Carica Aldren». Le eventuali differenze di nome non cambiano l'elenco effettivo dei combattenti: il caricamento usa sempre gli ID e le istantanee delle creature collegate. Anche il prompt della Creazione assistita esplicita che `richiedeCreature` non rappresenta una precondizione.

### Verifica e significato per la tesi

I nuovi test di regressione valutano scenari generici con nomi e creature diversi, compresi suggerimenti mancanti e già soddisfatti. Un ulteriore test verifica che i tre punti storici di blocco (disabilitazione del pulsante, conferma e caricamento) non consultino `richiedeCreature`. Questo costituisce una verifica delle regole di interazione indipendente dalla singola campagna; non dimostra ancora il corretto comportamento visivo su Safari iPadOS.

**Pubblicazione:** le build Netlify rimangono intenzionalmente sospese per controllare il consumo di crediti; il comportamento corretto sarà disponibile sul sito al successivo deployment cumulativo, dopo validazione.

## 16 novembre 2026 — R4.16: protocollo di progettazione assistita e accessibilità del feedback di copia

### Problema individuato nell'uso reale

Un collaudo da smartphone ha evidenziato la mancanza di un feedback **immediatamente visibile** dopo il comando «Copia prompt». Nel componente `CreazioneAssistitaCampagna.vue` la conferma veniva mostrata alla fine della pagina; nel componente di creazione creature la notifica compariva in fondo alla finestra modale. Entrambi utilizzavano soltanto `navigator.clipboard.writeText`, che può essere rifiutato da alcuni contesti browser.

Un secondo collaudo della generazione di campagne, effettuato tramite un differente account ChatGPT, ha individuato due difetti del protocollo di scambio:
1. Le risposte dell'assistente erano troppo lunghe e ridondanti, con ricapitolazioni dell'intero progetto a ogni modifica.
2. L'esportazione veniva subordinata alla stringa **esattamente maiuscola** `ESPORTA DMC`. Inoltre, su alcuni account non era possibile ottenere un vero file scaricabile da ChatGPT.

Queste criticità riguardano la **continuità del workflow** tra DMC e un sistema esterno, non la qualità narrativa della campagna in sé.

### Soluzioni implementate

**Feedback della copia:** `src/dati/copiaNegliAppunti.js` incapsula la Clipboard API con fallback basato su `document.execCommand('copy')`, controllando realmente l'esito. In assenza di permessi, il testo dell'anteprima viene selezionato per la copia manuale, senza mostrare un successo non verificato. In `CreazioneAssistitaCampagna.vue` e `SceltaCreazioneCreatura.vue`, un messaggio `role="status"` con `aria-live="polite"` compare accanto al pulsante, che cambia visivamente in «Prompt copiato». Gli errori sono annunciati con `role="alert"`. È prevista la disabilitazione del pulsante durante la copia.

**Protocollo conversazionale standardizzato:** il prompt è stato estratto in `src/dati/protocolloCreazioneDMC.js`, applicato alla generazione di campagne e sessioni. Ogni risposta ordinaria deve contenere quattro parti sintetiche — «In esame», «Proposta», «Da decidere», «Prossimo passo» — con un limite suggerito di 180 parole, una sola decisione per volta e nessun riepilogo cumulativo. La prima proposta presenta una scaletta tabellare e un numero limitato di domande; le sessioni vengono sviluppate in modo incrementale. Questi vincoli descrivono il comportamento atteso **a prescindere dalle preferenze stilistiche dell'account esterno**, ma non costituiscono una garanzia tecnica di obbedienza del modello.

**Esportazione senza formule rigide:** il nuovo protocollo riconosce richieste di esportazione equivalenti, indipendentemente dalle maiuscole, come `esporta`, `esporta dmc`, `genera il JSON`. Il documento di scambio richiede un singolo JSON valido, in formato `dmc-archivio-campagne` versione 2 o `dmc-sessioni` versione 1; l'esportazione è distinta dalle fasi di progettazione. Il prompt non impone a ChatGPT di dichiarare inesistenti allegati scaricabili: se un file non può essere prodotto, richiede un blocco JSON copiabile.

**Indipendenza dai file allegati:** `src/dati/jsonDaChatGPT.js` accetta un oggetto JSON completo con o senza delimitatori Markdown `\`\`\`json`, senza estrarre arbitrariamente frammenti da risposte discorsive. I componenti `CreazioneAssistitaCampagna.vue` e `ImportaSessioniJSON.vue` permettono di **incollare il JSON direttamente in DMC**, sottoporlo alle stesse verifiche già usate per l'importazione da file, visualizzare l'anteprima e confermare l'importazione. Il browser può anche scaricare localmente il JSON verificato, senza richiedere la generazione di un allegato sul profilo ChatGPT. Il formato dei dati e i salvataggi non sono stati modificati.

### Implicazioni metodologiche e verifica

Questa modifica separa la **standardizzazione dell'interazione** (prompt e UI DMC) dal comportamento del servizio ChatGPT esterno: le preferenze di altri account possono influenzare il risultato, ma il flusso non impone più una singola frase in maiuscolo o la disponibilità di una funzione di esportazione file.

I test automatici coprono la generazione del prompt, gli esempi di comandi in minuscolo e maiuscolo, il fallback di copia, la verifica del suo esito, i contenuti JSON grezzi o recintati e l'uso degli stessi validatori di importazione. Restano da collaudare su browser reali: Chrome Android, Safari iPhone e iPadOS, browser desktop, contenuti di lunghezza elevata e compatibilità con almeno due account ChatGPT di preferenze diverse. **Non confondere i test automatici con verifiche empiriche effettuate sui dispositivi.**

Le build Netlify restano intenzionalmente sospese per controllare i crediti. La modifica sarà visibile sul sito soltanto dopo il successivo rilascio cumulativo.

## 16 novembre 2026 — R4.17: rimozione della configurazione editoriale Cloudflare dismessa

### Audit e decisione

Dopo la migrazione a Netlify è stata richiesta l'eliminazione dei residui della precedente soluzione di pubblicazione. La verifica del repository `feature/r4-2-gestione-dati-integrazione` non ha individuato dipendenze Cloudflare/Workers/Wrangler in `package.json` o `package-lock.json`, né componenti Cloudflare necessari a Vite o alla web app Vue. Non è dunque necessaria alcuna modifica al package manager, al bundle, ai dati o agli script di build.

Sono invece stati individuati residui **documentali e di configurazione CI**:
- `.github/workflows/verifiche-r4-2.yml` conteneva il nome del provider precedente nell'etichetta dello step Node.js; il file `.node-version` continua a definire la versione Node senza vincoli sul fornitore di hosting.
- `README.md` collegava la guida di pubblicazione non più attiva.
- La guida `docs/PUBBLICAZIONE_CLOUDFLARE_PAGES.md` rimaneva nel progetto, ma riportava istruzioni operative superate.

Questi elementi sono stati aggiornati e la vecchia guida eliminata. È stato aggiunto il test `tests/hosting-netlify-senza-provider-legacy.test.js` per verificare l'assenza di riferimenti Cloudflare o Wrangler negli **sorgenti**, nei **workflow GitHub**, nel **README**, nelle **dipendenze** e nei file di configurazione principali. La documentazione storica del tentativo Cloudflare resta conservata **in questo diario della tesi**, per assicurare la tracciabilità delle decisioni e dei problemi incontrati.

### Integrazione esterna da disattivare nel servizio

La verifica della GitHub API sul commit `010226aa` ha rivelato un check denominato **Cloudflare Pages** gestito dall'app GitHub `cloudflare-workers-and-pages`, concluso con esito positivo. Questo check non dipende da package, plugin Vite o GitHub Actions presenti nel repository: deriva da un collegamento GitHub–Cloudflare ancora attivo.

Per completare la dismissione, il proprietario degli account deve rimuovere il progetto Pages da Cloudflare e revocare o restringere l'accesso della GitHub App al solo repository DMC. **Queste azioni non sono state eseguite dal codice**. Evitare la disinstallazione generale della GitHub App se viene utilizzata da altri repository. La sola revoca GitHub non elimina i deployment già ospitati: per eliminarli occorre intervenire sul progetto Pages.

### Verifiche e pubblicazione

Il deployment Netlify resta sospeso per risparmiare crediti, come scelta operativa attuale. Nessuna modifica di questa iterazione richiede la pubblicazione della web app; la revisione riguarda manutenzione tecnica, documentazione e verifica automatizzata. Dati e interfaccia DMC restano invariati.

## 19 novembre 2026 — Navigazione della campagna: separazione tra panoramica e conduzione

### Problema UX osservato

Durante una sessione reale di DMC, il pulsante «Panoramica» nella barra delle sezioni risultava troppo vicino ai comandi utilizzati per passare tra Sessioni e Battaglia. La possibilità di attivarlo accidentalmente interrompeva la continuità della conduzione. La panoramica svolge inoltre una funzione differente rispetto agli strumenti operativi: introduce e organizza la campagna, mentre le sezioni servono a condurla.

### Scelta progettuale e implementazione

È stata definita una gerarchia di navigazione in due livelli: **Home/Libreria → Panoramica campagna → Strumenti di conduzione**. Nella pagina panoramica la barra interna delle sezioni non viene mostrata. Nelle sezioni operative (Sessioni, Battaglia, Bestiario e Note) la barra continua a consentire il passaggio rapido tra strumenti, ma non include più «Panoramica». Il ritorno alla panoramica è disponibile attraverso un pulsante distinto nell'intestazione della campagna, riconoscibile come navigazione di livello superiore.

L'intervento è stato circoscritto a `src/views/CampagnaView.vue`: la barra usa `v-show` per conservarne l'elemento DOM e i riferimenti usati dal sistema di misurazione della navigazione sticky; il ciclo delle schede esclude soltanto `panoramica`; il collegamento dedicato utilizza la funzione di navigazione e le rotte già esistenti. Nessuna variazione è stata apportata ai formati di esportazione, alla persistenza delle campagne o alla logica degli incontri e della battaglia.

### Stato delle verifiche

La modifica è stata salvata nel repository sul branch `feature/r4-2-gestione-dati-integrazione` (commit `70d323f`). **Al momento della registrazione non sono stati eseguiti build o test browser sulla nuova navigazione**. Sono da verificare il passaggio Panoramica → Sessioni → Battaglia, il ritorno alla panoramica, il comportamento della barra sticky dopo i cambi di rotta e l'esperienza su dispositivi touch. Il precedente caricamento non bloccante degli incontri è stato invece confermato funzionante durante una verifica manuale dell'utente il 19 novembre 2026.

### 19 novembre 2026 — Secondo passaggio: coerenza operativa e test di regressione

La revisione della navigazione è stata approfondita con un ulteriore controllo del ciclo di vita della barra sticky. In `CampagnaView.vue` è stato aggiunto un osservatore `watch(sezione)` che azzera lo stato compatto quando si torna alla panoramica e, dopo `nextTick`, aggiorna le misure della navigazione. La scelta preserva il riferimento DOM utilizzato dal `ResizeObserver` e punta a evitare misure obsolete dopo un passaggio tra pagine con barra nascosta e visibile.

Durante l'ispezione è emersa anche un'incoerenza con la precedente correzione degli incontri: `GestioneSessioni.vue` accettava incontri senza nemici disponibili, ma in `ConduzioneSessione.vue` il pulsante «Carica in Battaglia» era ancora disabilitato quando il numero dei nemici era zero. Il vincolo è stato rimosso per gli incontri già rappresentati nella sezione della scena. Sono stati aggiornati i test `tests/promemoria-incontro-non-bloccante.test.js` per evitare di imporre il comportamento superato e aggiunti `tests/navigazione-campagna.test.js` per controllare staticamente la separazione della panoramica dalle schede, il pulsante di ritorno, i collegamenti operativi e il ricalcolo delle misure.

**Limiti delle verifiche:** le nuove asserzioni sui componenti Vue sono controlli statici sul codice sorgente e non sostituiscono test end-to-end o verifiche con assistive technology. Non sono state ancora eseguite in questa sessione la suite Node, la build Vite o la prova sul browser locale dopo questi ulteriori commit. La validazione funzionale della navigazione rimane aperta.

### 19 novembre 2026 — Esito della suite automatica e manutenzione dei test

L'esecuzione locale trasmessa dall'utente dopo l'aggiornamento al commit `55e1233` ha prodotto **163 test eseguiti, 162 superati e 1 fallito**; la build Vite è stata completata correttamente (136 moduli trasformati, 1,25 secondi). Il fallimento non riguarda una regressione funzionale rilevata, bensì un'asserzione statica obsoleta nel test `tests/navigazione-touch-statica-battaglia.test.js`, che cercava `aria-label="Sezioni della campagna"` dopo che il nuovo componente aveva intenzionalmente adottato `aria-label="Strumenti della campagna"`.

L'asserzione è stata allineata al nome accessibile effettivo senza modificare il componente Vue, il comportamento su touch, le regole sticky o la logica della battaglia (commit `a2960a8`). I messaggi di errore con «Quota simulata» nel test della persistenza sono output attesi di casi che simulano il fallimento dello storage: i relativi test risultano superati. L'avviso sul chunk `statoBestiario` superiore a 500 kB resta un tema di ottimizzazione distinto, non un errore di build.

**Stato:** la correzione del test è registrata su GitHub, ma la suite automatica non è ancora stata rieseguita dopo questo commit. Restano da verificare anche l'interfaccia su browser desktop e dispositivi touch reali. La distinzione tra esito della build e copertura dei test è mantenuta esplicita.

### 19 novembre 2026 — Verifica conclusiva della suite dopo l'allineamento del test touch

Dopo il ripristino del terminale Git su Windows (`git version 2.46.0.windows.1`), l'utente ha aggiornato il branch di sviluppo da `55e1233` a `6af68bc` tramite `git pull` in fast-forward. L'esecuzione locale di `node --test tests/*.test.js` ha restituito **163 test eseguiti, 163 superati, 0 falliti** (durata riportata: circa 2,57 secondi). Risultano quindi superati anche i controlli statici riguardanti la distinzione tra panoramica e navigazione operativa e la barra della battaglia sui dispositivi touch.

Gli output «Quota simulata» sono prodotti intenzionalmente dagli scenari di test sulla persistenza e non rappresentano errori di esecuzione della suite. L'avviso sperimentale su `localStorage` in Node non ha determinato fallimenti. La build Vite era stata eseguita con esito positivo nella verifica precedente, **non rieseguita nell'ultimo log**. Rimangono da svolgere verifiche visive e di interazione su browser desktop, tablet e smartphone: il superamento dei test statici non costituisce un collaudo empirico su dispositivi reali.

## 19 novembre 2026 — Audit preliminare delle prestazioni del Bestiario SRD

### Segnalazione tecnica e origine del peso

Le build locali recenti completano correttamente la compilazione Vite, ma mostrano un avviso relativo al chunk `statoBestiario-*.js`: **986,73 kB minificati e circa 102,83 kB compressi con gzip**. L'ispezione dei sorgenti mostra che `src/stato/statoBestiario.js` importa staticamente `catalogoSRD.js`, un archivio di grandi dimensioni che contiene le schede SRD. Il modulo del Bestiario è a sua volta importato da `GestioneSessioni.vue` e `GestioneBattaglia.vue`. Inoltre `src/stato/statoDatiCampagna.js` importa `fissaIncontri` da `statoBestiario.js`: all'apertura della campagna questa funzione completa le eventuali istantanee degli incontri risolvendo le creature senza istantanea già salvata.

### Vincoli di progettazione

L'uso di import dinamici soltanto nella vista Bestiario non eliminerebbe queste dipendenze statiche condivise. Spostare direttamente il catalogo SRD dietro una richiesta asincrona, senza cambiare prima il contratto di `fissaIncontri`, potrebbe rendere indisponibili le schede durante la migrazione/apertura delle campagne. L'ottimizzazione deve quindi preservare: istantanee degli incontri; creature homebrew; risoluzione di identificativi legacy; salvataggio locale; caricamento delle scene; compatibilità dei backup.

### Decisione e prossimi controlli

In questa fase è stato eseguito **solo un audit statico** delle dipendenze; non sono stati modificati i moduli applicativi. Il miglioramento proposto consiste nel separare il livello di persistenza e le API del Bestiario dal caricamento del catalogo statico, definendo esplicitamente quando il catalogo deve essere disponibile e come risolvere le voci legacy. Prima di qualsiasi implementazione sono necessari test per campagne con incontri che contengono e non contengono istantanee, importazioni e vecchie versioni dei dati. Solo dopo potranno essere misurate la rete di moduli caricati all'apertura della dashboard, le dimensioni dei chunk e l'effettiva riduzione del payload iniziale. L'avviso di Vite **non è un errore funzionale** e non giustifica un cambiamento immediato ad alto rischio.

### 19 novembre 2026 — Test di protezione della persistenza prima del caricamento differito SRD

In preparazione dell'ottimizzazione del bundle Bestiario sono stati aggiunti quattro scenari a `tests/persistenzaCampagna.test.js` (commit `03dc9a7`). I casi coprono: (1) l'apertura e la successiva riscrittura di un incontro con **istantanea storica** di una creatura non più presente nel catalogo, che deve rimanere invariata; (2) la risoluzione dell'alias SRD storico `dnd-goblin-warrior` quando manca l'istantanea, mantenendo l'identificativo originale e producendo una copia della scheda attuale; (3) una creatura **non risolvibile** senza istantanea, che non deve comportare la cancellazione della voce o degli elementi narrativi; (4) una creatura **homebrew** salvata nel Bestiario, risolta durante l'apertura e poi rimossa dall'ambiente di test.

Questi controlli rendono espliciti i vincoli che un futuro caricamento asincrono dovrà rispettare, in particolare perché `apriDatiCampagna()` richiama `fissaIncontri()` in modo sincrono e la migrazione delle creature personali avviene all'importazione di `statoBestiario.js`. **Non è stata ancora introdotta alcuna modifica al caricamento dei moduli o al catalogo SRD.** I nuovi test sono stati scritti e salvati nel repository, ma non ancora eseguiti nel presente ciclo; non si dichiara quindi un esito di test o di build. La verifica del comportamento reale sul browser rimane distinta dai test automatici.

### 19 novembre 2026 — Collaudo automatico dei vincoli di compatibilità: 167/167

L'utente ha aggiornato il branch tramite `git pull` fino a `705cdf3` e ha eseguito localmente `node --test tests/*.test.js` e `npm run build`. **Esito verificato dal log condiviso:** 167 test eseguiti, 167 superati, zero fallimenti (durata della suite: circa 2,76 secondi); build Vite 8.3.4 completata, con 136 moduli trasformati in 1,78 secondi. Sono passati in particolare i quattro nuovi test sulla conservazione delle istantanee degli incontri, sulla risoluzione degli alias SRD storici, sulla conservazione delle creature irrisolte e sul collegamento homebrew.

Il chunk `statoBestiario-*.js` misura ancora **986,73 kB minificati / 102,83 kB gzip**: l'avviso di superamento della soglia 500 kB rimane invariato perché in questa fase sono stati aggiunti test di regressione, **non è stato applicato il caricamento differito del catalogo**. Le segnalazioni «Quota simulata» dei test di persistenza e il warning sperimentale di Node su `localStorage` non hanno impedito il superamento della suite.

**Conclusione metodologica:** la baseline di compatibilità automatizzata è stata consolidata. La fase successiva potrà misurare l'impatto di eventuali modifiche al grafo di importazione, mantenendo questi casi come criteri di accettazione. Non sono state ancora svolte misurazioni comparate della quantità di JavaScript trasferita all'avvio o verifiche browser su dispositivi reali.

### 19 novembre 2026 — Prima ottimizzazione incrementale: caricamento differito del modulo backup

La baseline inviata dall'utente prima dell'intervento attesta **167/167 test superati**, build Vite riuscita (1,78 s) e chunk `statoBestiario` di 986,73 kB minificati. La ricognizione del grafo delle dipendenze ha individuato un percorso evitabile di caricamento: `DashboardView.vue` e `LibreriaView.vue` importavano **staticamente** `GestioneArchivioDMC.vue`, che a sua volta dipende dal modulo `archivioDMC.js` e quindi dalle API del Bestiario e dal catalogo SRD. In `DashboardView.vue`, inoltre, il componente veniva montato anche quando il relativo pannello HTML `details` era chiuso.

È stata applicata una modifica circoscritta: nei due componenti di vista la gestione backup viene importata mediante `defineAsyncComponent(() => import(...))`. Nella dashboard un flag reattivo aggiornato dall'evento `toggle` del pannello `details` consente il montaggio soltanto quando il pannello è aperto. La libreria continua a mostrare il modulo backup, ma lo richiede solo navigando alla libreria e non all'apertura della dashboard. Sono stati aggiunti due test statici in `tests/caricamento-archivio-differito.test.js` per impedire la reintroduzione degli import sincroni e preservare la presenza dell'interfaccia per backup/importazione.

**Razionale:** questa prima operazione interviene sul punto di ingresso del grafo di moduli senza modificare `statoBestiario.js`, `catalogoSRD.js`, `fissaIncontri` o le API sincrone di caricamento e persistenza. Le istantanee, gli alias SRD, gli incontri homebrew e il formato dei backup rimangono governati dallo stesso codice. L'ottimizzazione del catalogo per le rotte operative è distinta e richiede una progettazione specifica.

**Stato di verifica:** i nuovi file sono stati salvati sul branch di sviluppo; **non è stata ancora effettuata la build della versione modificata**, né una misurazione del chunk o del payload iniziale. La riduzione del caricamento della dashboard è una conseguenza progettuale attesa del taglio degli import statici, **non ancora una misura sperimentale**. Sono da verificare la suite di test, la build di produzione, l'apertura della Gestione dati nella dashboard e l'accesso ai backup dalla libreria.

### 19 novembre 2026 — Esito della prima ottimizzazione e semplificazione del ciclo di verifica

Il log locale ricevuto dopo il commit `b4f6f60` documenta una suite di **169 test eseguiti, 169 superati e zero fallimenti** (3,12 secondi) e una **build Vite completata in 1,09 secondi** con 136 moduli trasformati. Sono inclusi i due nuovi test statici relativi al caricamento differito del modulo backup nella dashboard e nella libreria. Il chunk `statoBestiario-*.js` misura ancora **986,74 kB minificati / 102,83 kB gzip**, compatibile con la baseline precedente: il valore non misura la quantità effettiva trasferita quando l'utente apre la Home. Non sono state condotte prove comparative di rete o misurazioni browser.

Per diminuire il numero di operazioni ripetitive richieste durante lo sviluppo sono stati introdotti in `package.json` due script: `npm test` (intera suite) e `npm run test:quick` (sottoinsieme mirato alle modifiche recenti: navigazione, touch, caricamento archivio, persistenza e incontri). Il workflow GitHub Actions già esistente `.github/workflows/verifiche-r4-2.yml`, configurato sul branch di sviluppo, è stato allineato a `npm test` così da mantenere un unico comando di riferimento tra locale e CI; restano presenti ESLint, Oxlint e build. I test completi rimangono obbligatori in CI, mentre quelli rapidi sono destinati alle iterazioni locali.

**Distinzione delle evidenze:** i 169 test e la build positiva sono risultati locali riferiti al commit precedente. Alla data della registrazione, gli script npm e il workflow sono stati aggiornati su GitHub ma non è stata confermata l'esecuzione del nuovo workflow: la ricerca dei run associati al commit precedente e la richiesta dei combined status non hanno restituito esiti, senza permettere di stabilire se GitHub Actions sia disabilitato, in attesa o non raggiungibile tramite i controlli disponibili. Occorre verificare la scheda Actions del repository prima di dichiarare attiva la verifica remota. Questa revisione non modifica i contenuti delle campagne, i formati JSON o il caricamento SRD.

### 19 novembre 2026 — Caricamento differito della creazione assistita in Home

Dopo la conferma visiva del corretto funzionamento di GitHub Actions (workflow «DMC R4.2 - Verifiche complete» con esiti positivi sui commit di configurazione CI) è stata avviata una successiva ottimizzazione incrementale della pagina iniziale. L'ispezione di `DashboardView.vue` ha individuato un import statico di `CreazioneAssistitaCampagna.vue`, sebbene il componente sia visualizzato esclusivamente dentro una modale condizionata da `assistitaAperta`. L'import statico è stato sostituito con `defineAsyncComponent(() => import('../components/CreazioneAssistitaCampagna.vue'))` per richiederne il codice solo quando la modale viene effettivamente aperta. La stessa dashboard conserva il differimento del modulo `GestioneArchivioDMC.vue` introdotto nella revisione precedente.

È stato esteso `tests/caricamento-archivio-differito.test.js` con un controllo statico che impedisce la reintroduzione dell'import sincrono e verifica la presenza del componente e della condizione di apertura della modale. La modifica è limitata all'organizzazione degli import della Home; non altera il protocollo di creazione, il contenuto dei prompt, la validazione JSON, la persistenza, il Bestiario o gli incontri.

**Stato delle verifiche:** i sorgenti e il test sono stati salvati nel branch di sviluppo. L'esito positivo precedente della CI conferma il funzionamento della pipeline, ma **non è ancora una verifica del nuovo commit**. L'ottimizzazione della modale deve essere confermata dai successivi test, dalla build e, sul browser, dall'apertura effettiva della creazione assistita. Non è disponibile in questa fase una misurazione della riduzione del JavaScript scaricato nella pagina iniziale.

### 19 novembre 2026 — Misurazione riproducibile del JavaScript iniziale della Home

L'obiettivo di questa iterazione è **distinguere il peso del chunk SRD (circa 986,74 kB minificati nella baseline) dal JavaScript staticamente richiesto per la Home**. La dimensione di un singolo chunk non descrive infatti quali moduli vengano scaricati durante la navigazione iniziale, specialmente dopo il differimento di backup e creazione assistita.

In `vite.config.js` è stata abilitata la generazione del manifest Vite di produzione (`build.manifest: true`). Il nuovo script `scripts/analizza-bundle.mjs` legge `dist/.vite/manifest.json` e percorre soltanto gli **import statici** registrati nei chunk, deduplicando quelli condivisi. Riporta dimensioni in byte e gzip, calcolate sui file effettivamente presenti in `dist`, per: ingresso dell'applicazione; ingresso più dipendenze statiche di `DashboardView.vue`; moduli della gestione backup e della creazione assistita richiesti separatamente. Gli import dinamici non vengono attribuiti al payload statico; le quantità sono **stime di peso dei file**, non misurazioni di richieste reali, caching, trasferimento HTTP o tempi di rendering.

Il comando `npm run analyze:bundle` è stato aggiunto al progetto e allo step successivo alla build nel workflow `.github/workflows/verifiche-r4-2.yml`. Il test `tests/analisi-bundle.test.js` usa un manifest sintetico e file temporanei per verificare esclusione degli import dinamici, deduplicazione dei chunk condivisi, calcolo in byte e gzip e segnalazione di riferimenti mancanti. Questa strumentazione non modifica le campagne, il bestiario, i salvataggi o i moduli di interfaccia.

**Stato e limitazioni:** i sorgenti, i test e la configurazione CI sono stati pubblicati sul branch di sviluppo, ma in questa sessione non è stata ancora ottenuta la conferma del workflow di build relativo all'ultimo commit, né un nuovo dato numerico del payload Home. È quindi prematuro dichiarare guadagni prestazionali. Se il manifest generato differisse dalla struttura prevista, lo step di analisi fallirebbe esplicitamente e dovrà essere adeguato prima di considerare il report attendibile. La validazione empirica delle richieste di rete tramite DevTools resta una fase successiva.

### 19 novembre 2026 — Diagnosi del fallimento CI nel report del bundle

L'ispezione del workflow GitHub Actions **#285** (commit `dc57348`) ha individuato un fallimento circoscritto al passaggio **ESLint**: tutti i **174 test Node** erano superati, ma il linter segnalava cinque occorrenze di `process` non definito in `scripts/analizza-bundle.mjs` e una di `Buffer` non definito in `tests/analisi-bundle.test.js`. Di conseguenza, i passaggi successivi di Oxlint, build e analisi delle dimensioni erano stati saltati. La diagnosi è stata ricavata dai log effettivi del job, non soltanto dall'indicatore rosso nella pagina Actions.

La correzione consiste nell'importare esplicitamente `process` da `node:process` e `Buffer` da `node:buffer`. Sono state modificate **solo queste due dichiarazioni di importazione**; nessuna regola ESLint è stata disabilitata e nessuna parte della gestione delle campagne, dei backup o delle creature è stata alterata. È necessaria una nuova esecuzione della pipeline per confermare ESLint, build e report. Il superamento dei 174 test nel run precedente non equivale a superamento dell'intera CI.

### 19 novembre 2026 — CI ripristinata e prime misure del JavaScript della Home

L'ispezione diretta dei job e dei log del workflow GitHub Actions **#288**, associato al commit `c352ad7`, conferma che **tutti gli step sono riusciti**: installazione, **174 test superati su 174**, ESLint, Oxlint, build di produzione Vite e report del bundle. I run falliti precedenti (#283–#286) risentivano della configurazione incompleta degli import Node.js nel nuovo report; la correzione ha ristabilito la pipeline senza sopprimere i controlli di qualità.

Il nuovo report, calcolato sui file prodotti dalla build e sul grafo degli import statici nel manifest, restituisce: **ingresso app: 1 chunk, 109,3 KiB minificati / 41,6 KiB gzip stimati**; **Home inclusivo dell'ingresso: 3 chunk, 119,7 KiB minificati / 46,1 KiB gzip stimati**. Per il modulo Gestione backup (calcolato isolatamente come radice) risultano **2 chunk, 119,1 KiB minificati / 45,3 KiB gzip stimati**; tale cifra non va sommata meccanicamente alla Home perché potrebbero esserci file condivisi. Il report segnala inoltre che il modulo `CreazioneAssistitaCampagna.vue` **non è stato individuato con la chiave attesa del manifest**: questo dato specifico non può ancora essere considerato misurato e richiederà ispezione delle chiavi generate.

**Limiti:** queste sono dimensioni dei file di output, non metriche di traffico HTTP, cache, tempo di rendering o Core Web Vitals. Non esiste ancora una misurazione precedente prodotta con la stessa metodologia che permetta di quantificare il miglioramento percentuale. Il chunk completo del Bestiario resta una questione distinta: non è dimostrato che esso venga richiesto all'apertura della Home. Il collaudo empirico con DevTools e le verifiche delle modali restano da effettuare.

## 19 novembre 2026 — Revisione UX della conduzione: riduzione dei controlli ridondanti

### Osservazione dal test d'uso

Durante il collaudo locale della campagna «Il Sesto Rintocco», l'utente ha segnalato la presenza del pulsante **Bestiario** nella barra persistente delle sezioni, nonostante il Bestiario fosse già raggiungibile dalla navigazione globale. Ha inoltre ritenuto ridondante il comando **«Imposta come corrente»** posto sulla destra dell'intestazione della scena, proponendo che la scelta di una scena nel menu laterale la rendesse automaticamente corrente. La checkbox **«Visitata»** è stata identificata come elemento da valutare perché contribuisce all'affollamento della testata.

### Decisioni implementate

La barra operativa della campagna mostra ora **Sessioni, Battaglia e Note**: «Panoramica» rimane raggiungibile mediante comando distinto, mentre «Bestiario» resta accessibile dal menu globale e dalle sue rotte esistenti. In `GestioneSessioni.vue` la funzione `consultaScena(sessione, id)` aggiorna anche `sessione.scenaAttivaId`, il riferimento già persistito della scena corrente: di conseguenza sia il clic su una scena laterale sia la selezione mobile sincronizzano immediatamente contenuto mostrato e scena corrente. Il comando `impostaScenaCorrente` e il suo pulsante sono stati eliminati dal componente `ConduzioneSessione.vue`.

La funzione **«Visitata» è stata mantenuta per il momento**, in un gruppo visivamente meno prominente nell'intestazione. La scelta è motivata dalla distinzione semantica tra **selezionare una scena** e **averla effettivamente giocata o completata**: una semplice selezione non modifica `sceneVisitateIds`. Gli stati salvati in precedenza rimangono compatibili. L'eliminazione definitiva della checkbox richiederebbe di riconsiderare anche il contatore «scene visitate» e il suo significato per il Dungeon Master.

### Verifiche e limiti

Sono stati aggiornati i test statici della navigazione e aggiunti tre controlli in `tests/selezione-scena-corrente.test.js`, relativi all'aggiornamento di `scenaAttivaId`, alla rimozione del comando ridondante e alla conservazione indipendente della visita. **I commit sono stati salvati sul branch di sviluppo, ma i nuovi controlli e il comportamento browser non sono ancora stati confermati in questa annotazione.** Occorre verificare con GitHub Actions e mediante un breve collaudo la sequenza: scena 1 → scena 2 → ritorno alla preparazione → ripresa conduzione, compreso lo stato «Visitata».

### 19 novembre 2026 — Riduzione verticale della barra sticky di conduzione

Durante la verifica dell'interfaccia, è stato osservato che la versione compatta della navigazione persistente ripeteva il **nome della campagna** all'interno di un'intestazione supplementare sopra le schede. L'informazione è già disponibile nell'intestazione globale e nel contesto della sessione, e la sua duplicazione aumentava l'ingombro verticale della barra mentre il Dungeon Master scorreva il contenuto operativo.

In `src/views/CampagnaView.vue` è stato rimosso il blocco condizionale `navigazione-contesto` (contenente nome campagna e uscita) e il comando **«Esci dalla campagna»** è stato mantenuto come unica azione all'estremità destra della stessa riga delle schede **Sessioni, Battaglia e Note**, anche nello stato compatto. In `src/stili/navigazione-campagna.css` sono stati eliminati i selettori non più utilizzati relativi al titolo compatto; sono rimaste intatte la logica sticky desktop, la navigazione statica touch, le rotte e le funzioni delle sezioni. È stato introdotto un test statico in `tests/navigazione-campagna.test.js` per impedire la ricomparsa dell'intestazione duplicata e verificare la presenza dell'uscita nella navigazione.

**Verifica:** i file sono stati pubblicati sul branch di sviluppo. I test, la build e il comportamento nel browser dopo questa modifica non sono ancora stati confermati alla data della registrazione. Da controllare il passaggio a barra compatta su desktop, la posizione del tasto uscita quando la larghezza è ridotta e il mantenimento degli offset della Battaglia.

### 19 novembre 2026 — Verifica automatica conclusiva della barra sticky compatta

Il workflow GitHub Actions **#294** relativo al commit `4265428` è stato verificato direttamente nei job e nei log: **178 test superati, zero fallimenti**, ESLint e Oxlint superati, build di produzione Vite completata e analisi dimensionale del bundle conclusa correttamente. Il report della Home mantiene un peso stimato di 119,7 KiB JS minificati / 46,1 KiB gzip (ingresso compreso). Questa evidenza attesta l'assenza di regressioni individuate dalla suite automatica per la rimozione dell'intestazione duplicata dalla barra sticky e per la selezione automatica delle scene; non costituisce ancora una validazione dell'ingombro visivo su browser e delle interazioni reali.

**Stato:** implementazione e verifiche automatiche completate; collaudo visivo desktop e touch da svolgere. Non sono richieste ulteriori modifiche strutturali prima della prova di usabilità dell'utente.

### 19 novembre 2026 — Coerenza semantica e accessibilità della selezione delle scene

Dopo il collaudo della barra sticky e la semplificazione dei comandi della conduzione, è stata verificata l'etichettatura della navigazione delle scene. La selezione di una scena ora imposta anche `scenaAttivaId`, ma il selettore mobile recava ancora la dicitura «Consulta scena», che suggeriva una semplice visualizzazione senza cambio dello stato corrente. In `ConduzioneSessione.vue` l'etichetta è stata sostituita con **«Vai alla scena»**; nell'elenco laterale l'attributo `aria-current` è passato da `page` a `step`, più coerente con la progressione delle scene di una sessione. L'indicazione testuale della scena corrente è stata dotata di `aria-live="polite"` e `aria-atomic="true"` per comunicarne i cambiamenti senza introdurre finestre o notifiche intrusive.

La checkbox **«Visitata»** è rimasta esplicita e separata dal semplice cambio di scena: tale distinzione riflette la differenza tra navigazione del DM e avanzamento effettivo del gruppo. Nessuna modifica è stata apportata alle regole di salvataggio, agli incontri, al Bestiario o ai JSON. Il test statico `tests/selezione-scena-corrente.test.js` è stato esteso per impedire il ritorno alla precedente etichetta. **L'effettiva qualità degli annunci con lettori di schermo e il comportamento touch richiedono ancora una verifica empirica; la CI del nuovo commit non è ancora confermata in questa registrazione.**

## 1 dicembre 2026 — Alleati in battaglia, atlante della campagna e continuità di navigazione

### Requisiti emersi dal test e dalle proposte di miglioramento

Nella preparazione dello scontro il DM deve poter aggiungere non soltanto nemici ma anche **alleati**. La precedente azione «Aggiungi PG» viene sostituita da «Aggiungi alleato», che presenta una scelta iniziale a due opzioni («Aggiungi PG» / «Aggiungi PNG»), sul modello delle due carte di scelta già adottate per la creazione delle creature. **Il PNG alleato non richiede una terza colonna**: PG e PNG sono nella stessa griglia di combattimento, con distintivo «PNG ALLEATO» e bordo caratteristico color muschio. Gli alleati PNG derivano dal Bestiario, sono inseriti nell'array `personaggi` con `tipoPartecipante: 'png'`, conservano CA, PF, iniziativa e condizioni, e non sono confusi con i nemici. I PG preesistenti (privi del campo) restano PG: la modifica è retrocompatibile. L'azione «Nuovo incontro» continua a eliminare i nemici e non i membri del gruppo.

La panoramica della campagna viene arricchita con un **elenco delle sessioni** e un **atlante del mondo facoltativo**, consultabile tramite un elemento `details` espandibile. L'atlante contiene sei ambiti iniziali: storia del mondo, luoghi e territori, divinità e religioni, fazioni e poteri, culti e società segrete, eserciti e conflitti. I capitoli sono a loro volta richiudibili; la loro modifica è facoltativa e i testi sono salvati come `campagna.ambientazione`, preservando la compatibilità con le campagne e gli archivi esistenti. Sono state rimosse dalla parte finale della panoramica le carte-duplicato Sessioni, Battaglia e Note, a favore della gerarchia descrizione → ripresa conduzione (quando presente) → sessioni → mondo.

Infine, per evitare di perdere il contesto passando dalla conduzione al Bestiario, è stata introdotta la memorizzazione del percorso di provenienza in `sessionStorage` e nello stato Vue: quando si arriva nel Bestiario globale da una campagna, il collegamento «Campagne» della barra principale riporta al percorso precedentemente aperto, anziché sempre all'elenco delle campagne. L'accesso ordinario all'elenco resta disponibile dalla Home e dagli altri contesti. Il ripristino esatto dello scorrimento e della fase locale del componente richiede verifica nel browser.

### Verifiche e questioni aperte

I primi controlli automatici sulla modifica Battaglia hanno avuto esito positivo. La prima esecuzione CI dopo la modifica alla panoramica ha rilevato una segnalazione Oxlint su uno spread superfluo; la sintassi è stata corretta senza disabilitare controlli. È stato aggiunto il test `tests/alleati-battaglia.test.js` per verificare la destinazione dei PNG nell'array dei personaggi e la distinzione visiva. **La CI complessiva delle ultime modifiche non è ancora confermata in questa annotazione.** Restano da collaudare l'utilizzo del PNG durante un combattimento, i salvataggi dell'atlante e la navigazione Bestiario → Campagne → stessa sessione.

## 1 dicembre 2026 — Riprogettazione dell'atlante e gerarchia di creazione/gestione delle sessioni

### Evidenze dal collaudo

L'utente ha rilevato che il nuovo atlante della campagna, sviluppato come serie di pannelli espandibili in verticale, occupava troppo spazio rispetto all'interazione già validata nella conduzione delle scene (schede orizzontali «Indizi», «Personaggi», «Alternative», «Note DM» con un unico contenuto sottostante). Ha inoltre richiesto che i comandi **«Crea sessione»** e **«Crea con ChatGPT»** fossero collocati nella panoramica della campagna, accanto alla gestione delle sessioni, e non nell'interfaccia di modifica della singola sessione. Infine ha segnalato la scomparsa dell'indicatore «Sessione in conduzione» in seguito alla creazione di una nuova sessione, senza aver avviato la conduzione di quest'ultima.

### Soluzione realizzata

In `GestionePanoramica.vue`, la sezione **«Il mondo della campagna»** mantiene un solo contenitore espandibile e presenta sei **schede selezionabili** (storia, territori, divinità, fazioni, culti, eserciti); sotto le schede compare un **solo pannello di testo**, corrispondente alla categoria attiva. In modifica, è disponibile un'unica `textarea` collegata alla categoria selezionata; gli altri dati dell'ambientazione rimangono invariati. Sono conservati i campi `campagna.ambientazione` introdotti nella revisione precedente, senza migrazioni.

Sempre nella panoramica, i pulsanti **«+ Crea sessione»** e **«Crea con ChatGPT»** aprono due percorsi distinti. Il secondo riutilizza `CreazioneAssistitaCampagna` in modalità `sessioni`, già esistente nel progetto, senza duplicare il protocollo JSON. La creazione manuale genera una nuova sessione nello schema preesistente, salva i dati e **non cambia `dati.conduzione` né `scenaAttivaId` della sessione in corso**. In caso di errore di salvataggio, la nuova sessione è annullata senza cancellare o sostituire le precedenti e viene mostrato un errore. La selezione dalla panoramica ora usa la query string `?sessione=<id>` sulla rotta di Sessioni, così da aprire direttamente la scheda richiesta.

In `GestioneSessioni.vue` sono stati rimossi il form per creare nuove sessioni e il pannello ChatGPT, entrambi fuori contesto rispetto alla modifica della singola sessione. Quando una sessione viene aperta in preparazione, le altre schede sono nascoste (senza essere rimosse dai dati) ed è disponibile il comando **«← Tutte le sessioni»**; il registro PNG globale viene mostrato soltanto nella vista elenco. Non sono stati modificati i meccanismi di conduzione attiva, salvataggio delle scene, incontri o importazione JSON.

### Verifica

Il workflow GitHub Actions sul commit `8137eec` ha completato con successo test automatici, ESLint, Oxlint, build di produzione e analisi del bundle. Sono stati aggiunti quattro test di regressione in `tests/organizzazione-sessioni-panoramica.test.js`, relativi alla separazione creazione/editor, alla navigazione verso la sessione selezionata, all'indipendenza della creazione dalla conduzione e all'atlante a schede. L'ulteriore intervento di salvataggio esplicito, con rollback su errore, richiede la CI dell'ultimo commit. **La segnalazione originale sulla scomparsa della conduzione non è ancora riprodotta e verificata in un browser reale:** i test statici ne coprono soltanto l'indipendenza nel nuovo percorso di creazione. Sono necessari un test manuale di continuità «Sessione A in conduzione → creazione Sessione B → ripresa Sessione A», e un controllo dell'accessibilità delle nuove schede.

### 1 dicembre 2026 — Coerenza trasversale dei comandi di creazione

Il collaudo ha evidenziato un'incoerenza rispetto al pattern consolidato di DMC: nella panoramica della campagna i due pulsanti «+ Crea sessione» e «Crea con ChatGPT» apparivano allo stesso livello, mentre la creazione delle creature e degli alleati prevede una **prima azione unica** seguita da una **scelta di modalità**. L'utente ha richiesto esplicitamente di uniformare l'interazione.

La panoramica ora espone **un solo comando «+ Crea sessione»** che apre due carte affiancate, «Crea da zero» e «Crea con ChatGPT», con le stesse classi visuali `dmc-pannello dmc-carta` utilizzate nell'interfaccia di creazione delle creature. Se si sceglie la modalità manuale compare il campo per il titolo della sessione; scegliendo ChatGPT viene caricato il componente di generazione e importazione delle sessioni già esistente. È disponibile «← Cambia modalità», senza perdere le sessioni già salvate. La chiusura del flusso riporta alla panoramica senza ulteriori comandi permanenti.

**Principio di design da applicare alle future funzioni:** nelle operazioni con più modalità di creazione, mantenere un singolo punto d'accesso «Crea/Aggiungi [entità]», quindi offrire una scelta esplicita e coerente tra metodi prima di mostrare i rispettivi form. Tale principio riduce la complessità percepita e rende prevedibili comandi analoghi per creature, PNG, PG, sessioni e contenuti futuri. È stato aggiunto un test di regressione in `tests/organizzazione-sessioni-panoramica.test.js`. L'esito del workflow sul nuovo commit deve essere verificato separatamente.

## 1 dicembre 2026 — Protocollo ChatGPT v3: creazione efficiente, contesto del mondo e dati completi

### Problema UX e obiettivi

Il DM ha segnalato che la generazione di campagne e sessioni tramite ChatGPT rischiava di diventare un processo troppo lungo, influenzato dallo stile e dalle preferenze di risposta dell'account utilizzato, con domande di approfondimento ripetute e ricapitolazioni che rallentano la progettazione. Inoltre, il protocollo precedente richiedeva quattro sezioni fisse nella maggior parte delle risposte e lo schema di importazione delle sessioni non trasferiva in DMC guide, indizi e suggerimenti per gli incontri. La richiesta progettuale è **ridurre il numero di turni e il tempo di creazione senza ridurre l'utilità operativa delle scene**, utilizzando l'atlante del mondo già compilato come contesto, ma **senza attribuire automaticamente all'IA la continuità con gli eventi delle sessioni già giocate**.

### Protocollo conversazionale v3

In `src/dati/protocolloCreazioneDMC.js` il prompt è stato standardizzato per campagne e sessioni: risposte ordinarie di norma 80–140 parole, assenza di riepiloghi automatici e di quattro intestazioni obbligatorie, **una sola tornata iniziale** con al massimo 3–4 decisioni critiche raggruppate e default espliciti, proseguimento senza ulteriori interrogatori per aspetti non bloccanti, approfondimenti limitati al tema richiesto e comando di esportazione espresso in linguaggio naturale senza formule obbligatorie. I messaggi di continuazione, compreso `.`, indicano avanzamento senza riepilogo. La prima risposta prevede concept e scaletta delle sessioni; la progettazione completa può proseguire per blocchi, ma il JSON viene generato solo su richiesta. Il contratto dichiara esplicitamente le preferenze di brevità rispetto alle abitudini del modello esterno. **È un'istruzione al modello, non una garanzia eseguibile:** l'efficacia conversazionale deve essere verificata anche su account ChatGPT diversi.

### Mondo di gioco e responsabilità narrativa

`CreazioneAssistitaCampagna.vue` riceve ora dalla panoramica la campagna attiva, passando al protocollo il nome, la premessa, i sei campi opzionali `ambientazione` (storia, territori, divinità, fazioni, culti, eserciti) e una sintesi dei titoli/obiettivi delle sessioni esistenti. Il prompt presenta queste informazioni come vincoli del mondo, non come prova di ciò che sia effettivamente accaduto durante il gioco. Il DM rimane responsabile della continuità narrativa, che può descrivere nel campo dedicato. Le bozze ChatGPT delle sessioni sono isolate per **ID campagna** con una nuova chiave locale e la creazione di una sessione singola parte per impostazione predefinita da una sessione, senza alterare la modalità di generazione delle campagne intere.

### Qualità e integrità del JSON

Lo schema JSON per le campagne mantiene `dmc-archivio-campagne` versione 2 e include le sei sezioni opzionali del mondo nella voce campagna. Lo schema delle sessioni mantiene `dmc-sessioni` versione 1, ma genera scene più ricche con `guida` (passaggi, condizioni e narrazione), `indizi`, `alternativa`, `personaggi`, `note` e `incontro` senza creature collegate inventate. È stata ampliata `validazioneSessioniChatGPT.js` per accettare soltanto campi strutturati corretti e rifiutare ID di creature inventati. `ImportaSessioniJSON.vue` conserva finalmente questi dati, assegnando identificativi locali ai passi e agli indizi e lasciando la conduzione della campagna invariata. In `archivioDMC.js` i backup delle campagne includono ora `ambientazione` e ne verificano il tipo dei campi, senza rendere l'atlante obbligatorio per i backup esistenti.

### Verifica e limiti

I test del protocollo sono stati allineati alla revisione v3; sono stati aggiunti controlli sul contesto dell'ambientazione, sull'isolamento delle bozze, sui campi importati, sui backup e sui JSON malformati. **Sul commit `882bdd1` sono stati verificati direttamente 192 test superati, zero fallimenti, ESLint, Oxlint, build Vite e analisi del bundle riuscite**. Le modifiche successive relative alla validazione dell'atlante richiedono un nuovo esito CI. Rimangono consigliate prove comparative con gli stessi brief su account ChatGPT differenti e l'importazione effettiva di un archivio ricco, per misurare numero di domande, turni conversazionali, completezza e correttezza delle scene. Una buona esperienza non può essere garantita dal solo prompt: il progetto integra vincoli testuali, validazione strutturale e controllo finale del DM.

### 1 dicembre 2026 — Coerenza della creazione delle campagne in Libreria e Home

Il test d'uso ha evidenziato un'incoerenza concreta: nella pagina **«Le mie campagne»** il comando «+ Nuova campagna» apriva direttamente il form manuale e non permetteva di scegliere «Crea con ChatGPT», già disponibile in Home. Inoltre, nella Home la modalità ChatGPT era stata collocata come pulsante secondario accanto alla conferma del form, anziché nella selezione gerarchica adottata per creature, alleati e sessioni.

Sono stati uniformati entrambi i punti d'accesso: **«Nuova campagna» → «Crea da zero» / «Crea con ChatGPT» → modalità specifica**. La scelta avviene mediante due carte visive `dmc-pannello dmc-carta`, coerenti con il design Crooked Realms; la modalità manuale mantiene il precedente inserimento del nome e le relative verifiche, mentre quella ChatGPT riutilizza `CreazioneAssistitaCampagna` (modalità `campagna`) con caricamento asincrono. Sono presenti i comandi «← Cambia modalità» e «Chiudi», senza introdurre nuovi form duplicati. La Libreria e la Home condividono la medesima struttura di interazione e terminologia; i dati delle campagne esistenti non vengono modificati.

È stato aggiunto `tests/creazione-campagna-scelta.test.js`, che verifica la presenza del selettore in entrambe le viste, dei due percorsi, dell'importazione assistita e dell'accesso anche nello stato di libreria vuota. È stato aggiornato il test relativo al caricamento asincrono per tenere conto della nuova struttura del componente. **Resta da verificare la CI dell'ultimo commit e il collaudo visivo/da tastiera delle due modali**, inclusi ritorno del focus, dimensionamento su mobile e completamento dell'importazione.

**Verifica conclusiva della creazione campagna:** il workflow GitHub Actions sul commit `8559816` ha superato **196 test su 196**, ESLint, Oxlint, build Vite e analisi del bundle. La suite contiene i test dedicati ai due ingressi («Home» e «Le mie campagne») e alla selezione manuale/ChatGPT. Le asserzioni del vecchio test sul caricamento differito sono state aggiornate alla nuova gerarchia di visualizzazione, mantenendo il lazy loading. Rimane il collaudo visivo manuale in browser.
