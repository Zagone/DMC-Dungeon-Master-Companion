import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { creaPromptCreazioneDMC } from '../src/dati/protocolloCreazioneDMC.js'
import { copiaNegliAppunti } from '../src/dati/copiaNegliAppunti.js'
import { leggiJsonDaChatGPT } from '../src/dati/jsonDaChatGPT.js'

const campagna = readFileSync(
  new URL('../src/components/CreazioneAssistitaCampagna.vue', import.meta.url), 'utf8',
)
const creatura = readFileSync(
  new URL('../src/components/SceltaCreazioneCreatura.vue', import.meta.url), 'utf8',
)
const importazioneSessioni = readFileSync(
  new URL('../src/components/ImportaSessioniJSON.vue', import.meta.url), 'utf8',
)

test('Prompt campagna: conversazione breve, senza riepiloghi e con esportazione compatibile', () => {
  const testo = creaPromptCreazioneDMC({
    titolo: 'Il Giardino Infranto',
    premessa: 'I fiumi hanno cambiato corso.',
    pg: 4, livello: 3, sessioni: 4,
  })
  assert.match(testo, /Il Giardino Infranto/)
  assert.match(testo, /I fiumi hanno cambiato corso/)
  assert.match(testo, /80–140 parole/)
  assert.match(testo, /Una sola tornata iniziale di domande/)
  assert.match(testo, /NON richiederlo di nuovo/i)
  assert.match(testo, /niente riassunti delle scelte pregresse/i)
  assert.match(testo, /Se il DM scrive «vai avanti»/)
  assert.match(testo, /ESPORTAZIONE — COMANDO LIBERO/)
  assert.match(testo, /dmc-archivio-campagne/)
  assert.match(testo, /"versione":2/)
  assert.match(testo, /creaturePersonali/)
  assert.match(testo, /richiedeCreature/)
  assert.match(testo, /"guida":\[/)
  assert.match(testo, /"indizi":\[/)
  assert.match(testo, /"ambientazione":\{/)
  assert.match(testo, /Incolla JSON/)
})

test('Protocollo sessioni: riceve l’atlante della campagna senza inventare la continuità', () => {
  const testo = creaPromptCreazioneDMC(
    { titolo: 'Secondo atto', sessioni: 2, livello: 5 }, 'sessioni',
    {
      campagna: {
        nome: 'Il Sesto Rintocco',
        descrizione: 'L’ombra del campanile.',
        ambientazione: { divinita: 'Tre dee della notte', fazioni: 'Custodi del Lago' },
      },
      sessioni: [{ titolo: 'Primo atto', obiettivi: 'Scoprire i capitelli' }],
    },
  )
  assert.match(testo, /dmc-sessioni/)
  assert.match(testo, /"versione":1/)
  assert.doesNotMatch(testo, /"formato":"dmc-archivio-campagne"/)
  assert.match(testo, /Tre dee della notte/)
  assert.match(testo, /Custodi del Lago/)
  assert.match(testo, /Primo atto/)
  assert.match(testo, /La continuità con le sessioni già giocate è responsabilità del DM/)
  assert.match(testo, /"guida":\[/)
  assert.match(testo, /"indizi":\[/)
  assert.match(testo, /COMANDO LIBERO/)
  const senzaContesto = creaPromptCreazioneDMC({ titolo: 'Nuova avventura' }, 'campagna')
  assert.doesNotMatch(senzaContesto, /Tre dee della notte/)
})

test('Importazione senza file: JSON completo o unico blocco fenced json', () => {
  const esempio = '{"formato":"dmc-archivio-campagne","versione":2,"campagne":[]}'
  assert.deepEqual(leggiJsonDaChatGPT(esempio), JSON.parse(esempio))
  assert.deepEqual(leggiJsonDaChatGPT('```json\n'+esempio+'\n```'), JSON.parse(esempio))
  assert.deepEqual(leggiJsonDaChatGPT('```JSON\r\n'+esempio+'\r\n```'), JSON.parse(esempio))
  assert.throws(() => leggiJsonDaChatGPT(''), /Incolla prima il JSON/)
  assert.throws(() => leggiJsonDaChatGPT('Ecco il file: '+esempio), /un singolo JSON valido/)
  assert.throws(() => leggiJsonDaChatGPT('{"incompleto":'), /un singolo JSON valido/)
  assert.throws(() => leggiJsonDaChatGPT(esempio, 10), /supera il limite/)
})

test('Copia: risultato confermato tramite Clipboard API', async () => {
  let copiato = ''
  const ok = await copiaNegliAppunti('DMC', {
    navigatore: { clipboard: { writeText: async (s) => { copiato = s } } },
    documento: null,
  })
  assert.equal(ok, true)
  assert.equal(copiato, 'DMC')
})

function documentoFittizio(successo = true) {
  let selezionato = false
  let eliminato = false
  let ripristinato = false
  const precedente = { isConnected: true, focus() { ripristinato = true } }
  const nodo = {
    value: '',
    style: {},
    setAttribute() {},
    focus() {},
    select() { selezionato = true },
    setSelectionRange() {},
    remove() { eliminato = true },
  }
  const documento = {
    activeElement: precedente,
    body: { appendChild() {} },
    createElement: () => nodo,
    execCommand: (nome) => nome === 'copy' && successo,
  }
  return { documento, stato: () => ({ selezionato, eliminato, ripristinato }) }
}

test('Copia: fallback se API non disponibile o rifiutata', async () => {
  for (const navigatore of [ {}, { clipboard: { writeText: async () => { throw new Error('denied') } } } ]) {
    const mock = documentoFittizio(true)
    assert.equal(await copiaNegliAppunti('DMC', { navigatore, documento: mock.documento }), true)
    assert.deepEqual(mock.stato(), { selezionato: true, eliminato: true, ripristinato: true })
  }
})

test('Copia: nessun falso successo se anche il fallback fallisce', async () => {
  const mock = documentoFittizio(false)
  assert.equal(await copiaNegliAppunti('DMC', { navigatore: {}, documento: mock.documento }), false)
  assert.equal(await copiaNegliAppunti('DMC', { navigatore: {}, documento: null }), false)
  assert.equal(await copiaNegliAppunti('', { navigatore: {}, documento: mock.documento }), false)
})

test('Feedback nello stesso viewport: campagna e creatura', () => {
  for (const sorgente of [campagna, creatura]) {
    const indiceCopia = sorgente.indexOf('@click="copiaPrompt"')
    const indiceFeedback = sorgente.indexOf('role="status" aria-live="polite"', indiceCopia)
    assert.ok(indiceCopia >= 0 && indiceFeedback > indiceCopia)
    assert.ok(indiceFeedback - indiceCopia < 800)
    assert.match(sorgente, /copiaConfermata \? '✓ Prompt copiato'/)
    assert.match(sorgente, /const riuscita = await copiaNegliAppunti\(prompt.value\)/)
    assert.match(sorgente, /anteprimaPrompt.value\?\.select\(\)/)
  }
})

test('Campagna: stessa validazione per file e testo e download JSON locale', () => {
  assert.match(campagna, /async function leggiCampagnaDaTesto\(/)
  assert.match(campagna, /const archivio = leggiJsonDaChatGPT\(jsonIncollato.value\)/)
  assert.equal((campagna.match(/verificaArchivio\(archivio\)/g) || []).length, 2)
  assert.match(campagna, /v-model="jsonIncollato"/)
  assert.match(campagna, /Scarica JSON sul dispositivo/)
  assert.match(campagna, /URL.createObjectURL\(blob\)/)
  assert.match(campagna, /type="file"/)
  assert.match(campagna, /Confermo l.importazione nella/)
})

test('Anche le sessioni possono essere importate incollando il JSON', () => {
  assert.match(importazioneSessioni, /const contenuto = leggiJsonDaChatGPT\(jsonIncollato.value, MAX_FILE\)/)
  assert.equal((importazioneSessioni.match(/verificaArchivioSessioniChatGPT\(contenuto\)/g) || []).length, 2)
  assert.match(importazioneSessioni, /v-model="jsonIncollato"/)
  assert.match(importazioneSessioni, /Scarica JSON sul dispositivo/)
  assert.match(importazioneSessioni, /URL.createObjectURL\(blob\)/)
  assert.match(importazioneSessioni, /type="file"/)
})

test('Il generatore di sessioni recupera il mondo e isola le bozze per campagna', () => {
  const sorgente = readFileSync(new URL('../src/components/CreazioneAssistitaCampagna.vue', import.meta.url), 'utf8')
  const panoramica = readFileSync(new URL('../src/components/GestionePanoramica.vue', import.meta.url), 'utf8')
  assert.match(sorgente, /dmc_creazione_chatgpt_v2_sessioni_/)
  assert.match(sorgente, /props\.campagna\.id/)
  assert.match(sorgente, /sessioni: props\.modalita === 'sessioni' \? 1 : 4/)
  assert.match(sorgente, /contestoCampagna\.value/)
  assert.match(sorgente, /ambientazione/)
  assert.match(panoramica, /:campagna="campagna"/)
})

test('Importazione: le scene non perdono guida, indizi o suggerimenti di incontro', () => {
  assert.match(importazioneSessioni, /guida: \(sc\.guida \|\| \[\]\)\.map/)
  assert.match(importazioneSessioni, /indizi: \(sc\.indizi \|\| \[\]\)\.map/)
  assert.match(importazioneSessioni, /id: idUnivoco\(\)/)
  assert.match(importazioneSessioni, /richiedeCreature: \(sc\.incontro\?\.richiedeCreature \|\| \[\]\)/)
  assert.match(importazioneSessioni, /noteBilanciamento: testo\(sc\.incontro\?\.noteBilanciamento\)/)
})

test('I backup delle campagne includono l’atlante del mondo', () => {
  const archivio = readFileSync(new URL('../src/stato/archivioDMC.js', import.meta.url), 'utf8')
  assert.match(archivio, /ambientazione: copiaDati\(c\.ambientazione\)/)
  assert.match(archivio, /export function creaBackup\(/)
})
