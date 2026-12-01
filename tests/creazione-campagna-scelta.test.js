import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const libreria = readFileSync(new URL('../src/views/LibreriaView.vue', import.meta.url), 'utf8')
const home = readFileSync(new URL('../src/views/DashboardView.vue', import.meta.url), 'utf8')

for (const [nome, pagina] of [['Libreria', libreria], ['Dashboard', home]]) {
  test(nome + ': Nuova campagna apre prima una scelta comune', () => {
    assert.match(pagina, /function apriCreazione\(\)/)
    assert.match(pagina, /faseCreazione\.value = 'scelta'/)
    assert.match(pagina, /v-if="faseCreazione === 'scelta'"/)
    assert.match(pagina, /@click="faseCreazione = 'manuale'"/)
    assert.match(pagina, /@click="faseCreazione = 'chatgpt'"/)
    assert.match(pagina, /Crea da zero/)
    assert.match(pagina, /Crea con ChatGPT/)
    assert.match(pagina, /CreazioneAssistitaCampagna[\\s\\S]*?v-else-if="faseCreazione === 'chatgpt'"/)
    assert.match(pagina, /modalita="campagna"/)
    assert.match(pagina, /@importata="chiudiCreazione"/)
    assert.match(pagina, /v-if="faseCreazione === 'manuale'"/)
    assert.match(pagina, /@submit\.prevent="nuovaCampagna"/)
  })
}

test('La Libreria presenta il selettore anche se non ci sono campagne', () => {
  assert.match(libreria, /Crea la prima campagna/)
  assert.match(libreria, /@click="apriCreazione"/)
  assert.match(libreria, /class="lv-opzione-creazione dmc-pannello dmc-carta"/)
})

test('La Dashboard non mostra più ChatGPT accanto al tasto di conferma manuale', () => {
  assert.doesNotMatch(home, /assistitaAperta/)
  assert.match(home, /class="dv-opzione-creazione dmc-pannello dmc-carta"/)
})
