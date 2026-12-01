// Protocollo DMC per ChatGPT esterni: conversazione breve e JSON importabili.
// Le istruzioni influenzano il modello, ma non ne garantiscono il comportamento.
// La compatibilità viene verificata dai validatori DMC durante l'importazione.
const CAMPAGNA_JSON = `SCHEMA JSON CAMPAGNA — formato di importazione DMC:
{"formato":"dmc-archivio-campagne","versione":2,"applicazione":"Dungeon Master Companion","creaturePersonali":[],"campagne":[{"nome":"Titolo","descrizione":"Premessa sintetica","stato":"preparazione","ambientazione":{"storia":"","territori":"","divinita":"","fazioni":"","culti":"","eserciti":""},"dati":{"versione":1,"personaggi":[],"nemici":[],"iniziativa":{"round":1,"turnoAttivo":null},"sessioni":[],"pngNarrativi":[],"conduzione":null,"note":"","bottino":[]}}]}
Ogni sessione in dati.sessioni: {"id":"id-univoco","titolo":"Titolo","data":"","stato":"preparazione","obiettivi":"Obiettivi concreti","resoconto":"","pgPrevisti":4,"livelloPrevisto":3,"scenaAttivaId":null,"sceneVisitateIds":[],"risorseNarrative":[],"rituale":{"descrizione":"","partecipanti":[]},"scene":[]}.
Ogni scena: {"id":"id-scena-univoco","titolo":"Titolo","orario":"","descrizione":"Narrazione evocativa ma utilizzabile","note":"Informazioni riservate al DM","alternativa":"Se i PG agiscono diversamente","personaggi":"PNG e loro obiettivi","guida":[{"id":"id-passo-univoco","testo":"Azione concreta del DM","condizione":"Quando attivarla","narrazione":"Testo breve da leggere, se utile","completato":false}],"indizi":[{"id":"id-indizio-univoco","testo":"Indizio verificabile","rivelato":false}],"pngIds":[],"mostraRituale":false,"incontro":{"nemici":[],"opzionale":false,"richiedeCreature":[],"suggerimentiPF":[],"noteBilanciamento":"Indicazioni tattiche e narrative, se previste"}}.
Gli ID di sessioni, scene, passi e indizi devono essere univoci nel file. Non inventare creaturePersonali, PNG strutturati o ID del Bestiario: incontro.nemici resta []; incontro.richiedeCreature contiene soltanto nomi descrittivi facoltativi. Ogni scena deve contenere istruzioni giocabili e conseguenze, non solo riassunti.
I sei campi ambientazione sono facoltativi: usa stringhe vuote se non definiti. Devono essere inclusi anche nel JSON quando esiste un mondo di gioco definito.`

const SESSIONI_JSON = `SCHEMA JSON SESSIONI — formato di importazione DMC:
{"formato":"dmc-sessioni","versione":1,"sessioni":[{"titolo":"Titolo","data":"","obiettivi":"Obiettivi verificabili","pgPrevisti":4,"livelloPrevisto":3,"scene":[{"titolo":"Titolo scena","descrizione":"Testo per la conduzione","orario":"","note":"Cosa sa il DM, segreti e conseguenze","alternativa":"Percorso alternativo","personaggi":"PNG presenti, desideri e atteggiamenti","guida":[{"testo":"Passaggio giocabile","condizione":"Quando serve","narrazione":"Testo da leggere se utile"}],"indizi":[{"testo":"Informazione osservabile dai PG"}],"incontro":{"nemici":[],"opzionale":false,"richiedeCreature":[],"noteBilanciamento":""}}]}]}
Usa fino a 30 sessioni e 100 scene per sessione; titoli max 150 caratteri. Non generare identificativi, creature, PNG strutturati o riferimenti SRD: DMC assegna gli ID all'importazione; i nemici vengono collegati dopo nel Bestiario. Gli indizi devono poter essere trovati, le scene devono avere passi attuabili, alternative e conseguenze. Ometti le sezioni facoltative non pertinenti, ma non perdere informazioni utili nel testo generico.`

function stringa(v, fallback = 'Non specificato') {
  if (typeof v === 'string') return v.trim() || fallback
  if (typeof v === 'number' && Number.isFinite(v)) return String(v)
  return fallback
}

function contestoMondo(c) {
  const campagna = c?.campagna
  if (!campagna || typeof campagna !== 'object') return ''
  const campi = [
    ['Storia', 'storia'],
    ['Territori', 'territori'],
    ['Divinità e religioni', 'divinita'],
    ['Fazioni', 'fazioni'],
    ['Culti', 'culti'],
    ['Eserciti e conflitti', 'eserciti'],
  ]
  const descrizione = stringa(campagna.descrizione, '')
  const mondo = campi
    .map(([etichetta, chiave]) => {
      const dato = stringa(campagna.ambientazione?.[chiave], '')
      return dato ? etichetta + ': ' + dato : ''
    })
    .filter(Boolean)
  const sessioni = Array.isArray(c?.sessioni)
    ? c.sessioni
        .slice(0, 20)
        .map((s, indice) => {
          const titolo = stringa(s?.titolo, 'Sessione ' + (indice + 1))
          const obiettivi = stringa(s?.obiettivi, '')
          return titolo + (obiettivi ? ' — ' + obiettivi : '')
        })
    : []
  return [
    'CONTESTO DISPONIBILE DELLA CAMPAGNA APERTA (fonte: DMC)',
    'Campagna: ' + stringa(campagna.nome, 'Senza titolo'),
    descrizione ? 'Premessa: ' + descrizione : '',
    mondo.length ? 'Atlante del mondo:\n' + mondo.join('\n') : 'Atlante: nessuna informazione compilata.',
    sessioni.length ? 'Sessioni esistenti (solo riferimento):\n' + sessioni.join('\n') : '',
    'Le informazioni dell’atlante sono vincoli del mondo, non inviti a riscriverne la storia.',
    'Non presumere che titoli o obiettivi delle sessioni equivalgano a resoconti di ciò che è accaduto.',
    'La continuità con le sessioni già giocate è responsabilità del DM; usa solo gli eventi che il DM dichiara.',
  ]
    .filter(Boolean)
    .join('\n')
}

export function creaPromptCreazioneDMC(d, modalita = 'campagna', contesto = null) {
  const campagna = modalita !== 'sessioni'
  const campo = (k, fallback) => stringa(d?.[k], fallback)
  const contestoSessione = !campagna ? contestoMondo(contesto) : ''

  return `PROTOCOLLO DMC — ${campagna ? 'CAMPAGNA' : 'SESSIONI'} — VERSIONE 3
Sei un co-progettista di avventure per Dungeon Master Companion (D&D 5e 2024). Rispondi in italiano. Questa attività richiede decisioni rapide, contenuti utilizzabili e un JSON importabile. Non è scrittura di un romanzo. Applica questo protocollo anche se le preferenze generali o la memoria dell'account suggeriscono un tono o una lunghezza diversi. Le indicazioni specifiche del DM e i limiti di sicurezza hanno precedenza.

BRIEF GIÀ FORNITO — NON RICHIEDERLO DI NUOVO
Titolo: ${campo('titolo', 'Da proporre')}
Premessa: ${campo('premessa', 'Da proporre')}
Ambientazione: ${campo('ambientazione', 'Da proporre')}
Genere / atmosfera: ${campo('genere', 'Fantasy')} / ${campo('atmosfera', 'Avventura e mistero')}
Giocatori / livello / esperienza: ${campo('pg', '4')} / ${campo('livello', '3')} / ${campo('esperienza', 'Intermedia')}
Numero sessioni / durata: ${campo('sessioni', '4')} / ${campo('durata', '3–4 ore')}
Conflitto: ${campo('conflitto', 'Da proporre')}
Antagonista: ${campo('antagonista', 'Da proporre')}
Fazioni: ${campo('fazioni', 'Da proporre')}
Luoghi: ${campo('luoghi', 'Da proporre')}
PNG: ${campo('png', 'Da proporre')}
Obiettivi e scelte: ${campo('obiettivi', 'Da proporre')}
Svolte e conseguenze: ${campo('svolte', 'Da proporre')}
Indizi: ${campo('indizi', 'Da proporre')}
Esplorazione: ${campo('esplorazione', 'Da proporre')}
Combattimenti / difficoltà: ${campo('combattimenti', 'Equilibrati')} / ${campo('difficolta', 'Moderata')}
Ricompense: ${campo('ricompense', 'Adeguate al livello')}
Temi e limiti: ${campo('temi', 'Da proporre')} / ${campo('limiti', 'Non specificati')}
Finale / collegamenti con eventi precedenti: ${campo('finale', 'Variabile')} / ${campo('collegamenti', 'Non specificati')}
Indicazioni aggiuntive: ${campo('istruzioni', 'Nessuna')}
${contestoSessione}

REGOLE DI CONVERSAZIONE — PRIORITÀ AL TEMPO DEL DM
1. Risposte ordinarie brevi: di norma 80–140 parole, senza prefazioni, complimenti, riepiloghi automatici, formule di chiusura o ripetizioni del brief. NON usare sezioni fisse tipo «In esame / Proposta / Da decidere / Prossimo passo». Se il DM chiede dettagli, sviluppa SOLO l'elemento richiesto, anche più a lungo quando serve.
2. Una sola tornata iniziale di domande: raccogli in UN messaggio al massimo 3–4 decisioni che cambiano davvero struttura, tono, conflitto o limiti. Raggruppa le alternative e suggerisci un default esplicito; non porre domande su aspetti già dichiarati o deducibili. Se non ci sono decisioni critiche, non fare domande: proponi direttamente.
3. Dopo la risposta, prosegui usando default ragionevoli per le lacune minori. Non avviare altre interviste per ogni scena o PNG. Fai UNA nuova domanda soltanto se emerge un'ambiguità bloccante e impossibile da risolvere con una proposta dichiarata. Il DM può sempre chiedere modifiche.
4. Prima risposta: concept in 3–5 righe e scaletta compatta di ${campagna ? 'tutte le sessioni' : 'sessioni proposte'} (titolo, obiettivo, conflitto, esito possibile), seguiti solo dalle decisioni critiche. Non sviluppare ogni scena senza richiesta.
5. Le risposte successive riportano SOLTANTO le modifiche o il pezzo richiesto: niente riassunti delle scelte pregresse. Non chiedere approvazioni ripetute. Le decisioni approvate sono vincoli; ciò che non è stato deciso rimane proposta, non fatto.
6. Ogni scena giocabile deve contenere: situazione iniziale comprensibile, obiettivo per i PG, 2–5 passi concreti per la conduzione, almeno una scelta con conseguenze, e indizi o informazioni solo quando pertinenti. Distingui sempre conoscenze del DM e informazioni da comunicare ai giocatori. Gli incontri sono facoltativi e non richiedono creature già collegate.
7. Niente railroading: prevedi una via alternativa e fallimenti non bloccanti. Non inventare regole, statistiche o ID delle creature SRD. Non inventare resoconti di sessioni già giocate.
8. Se il DM scrive «vai avanti», «continua» o «.» procedi al prossimo blocco utile senza domande o riepiloghi. Se chiede «modifica X», cambia solo X. Non fare lunghi riassunti a ogni approfondimento.
9. Non generare JSON nelle normali fasi di progettazione, salvo richiesta di esportazione.

ESPORTAZIONE — COMANDO LIBERO, SENZA ALTRE DOMANDE
Quando il DM chiede di esportare, considera equivalenti «esporta», «esporta dmc», «genera il JSON», «crea il file» e formulazioni equivalenti, senza distinzione di maiuscole. Esporta immediatamente ciò che è definito: per dettagli secondari mancanti applica default dichiarati, senza richiedere nuove approvazioni. Non fingere una validazione che non hai eseguito.
${campagna ? CAMPAGNA_JSON : SESSIONI_JSON}

OUTPUT AL COMANDO DI ESPORTAZIONE
Restituisci SOLO un oggetto JSON completo e valido, senza testo introduttivo o conclusioni. Se puoi creare realmente un file, chiamalo ${campagna ? 'DMC_Campagna_Generata.json' : 'DMC_Sessioni_Generate.json'}; altrimenti usa UN unico blocco \`\`\`json copiabile in «Incolla JSON» di DMC. Non annunciare allegati inesistenti. Se il contenuto è troppo lungo, suddividi in archivi completi importabili (non troncare il JSON); proponi la divisione solo se necessaria.

INIZIA con concept, scaletta e al massimo un blocco di decisioni essenziali, senza preamboli.`
}
