import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const panoramica = readFileSync(new URL('../src/components/GestionePanoramica.vue', import.meta.url), 'utf8')
const sessioni = readFileSync(new URL('../src/components/GestioneSessioni.vue', import.meta.url), 'utf8')
const campagna = readFileSync(new URL('../src/views/CampagnaView.vue', import.meta.url), 'utf8')
const stato = readFileSync(new URL('../src/stato/statoDatiCampagna.js', import.meta.url), 'utf8')

test('La creazione manuale e assistita è disponibile nella panoramica, non nell’editor', () => {
  assert.match(panoramica, /\+ Crea sessione/)
  assert.match(panoramica, /Crea con ChatGPT/)
  assert.match(panoramica, /CreazioneAssistitaCampagna modalita="sessioni"/)
  assert.doesNotMatch(sessioni, /creaSessione|nuovaSessione|CreazioneAssistitaCampagna/)
})

test('La creazione di una sessione segue lo stesso schema a scelta delle creature', () => {
  const sceltaCreatura = readFileSync(new URL('../src/components/SceltaCreazioneCreatura.vue', import.meta.url), 'utf8')
  assert.match(panoramica, /@click="cambiaFaseCreazione\('scelta'\)"/)
  assert.match(panoramica, /v-if="faseCreazione === 'scelta'"/)
  assert.match(panoramica, /@click="faseCreazione = 'manuale'"/)
  assert.match(panoramica, /@click="faseCreazione = 'chatgpt'"/)
  assert.match(panoramica, /class="scelta-creazione-sessione dmc-pannello dmc-carta"/)
  assert.match(sceltaCreatura, /class="scelta dmc-pannello dmc-carta"/)
  assert.match(panoramica, /v-if="faseCreazione === 'manuale'"/)
  assert.match(panoramica, /v-else-if="faseCreazione === 'chatgpt'"/)
  assert.doesNotMatch(panoramica, /creazioneManualeAperta|creazioneAssistitaAperta/)
})

test('Le sessioni sono selezionabili singolarmente dalla panoramica', () => {
  assert.match(panoramica, /emit\('apri-sessione', sessione\.id\)/)
  assert.match(campagna, /@apri-sessione="apriSessione"/)
  assert.match(campagna, /query: \{ sessione: id \}/)
  assert.match(sessioni, /route\.query\.sessione/)
  assert.match(sessioni, /v-show="!sessioneApertaId \|\| sessioneApertaId === sessione\.id"/)
})

test('Creare una sessione non cambia né interrompe la conduzione attiva', () => {
  const creazione = panoramica.match(/function creaSessione\(\) \{[\s\S]*?\n\}/)?.[0] || ''
  assert.match(creazione, /datiCampagna\.value\.sessioni\.push\(sessione\)/)
  assert.doesNotMatch(creazione, /conduzione\s*=|interrompiConduzione|avviaConduzione/)
  assert.match(stato, /export const conduzioneAttiva = computed\(/)
})

test('L’atlante usa schede orizzontali e un solo editor per la scheda selezionata', () => {
  assert.match(panoramica, /class="schede-mondo"/)
  assert.match(panoramica, /schedaMondoAttiva === sezione\.id/)
  assert.match(panoramica, /v-model="modificheMondo\[schedaMondoAttiva\]"/)
  assert.doesNotMatch(panoramica, /class="atlante-capitoli"/)
})
