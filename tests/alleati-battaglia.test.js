import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const battaglia = readFileSync(new URL('../src/components/GestioneBattaglia.vue', import.meta.url), 'utf8')

test('La scelta Aggiungi alleato presenta PG e PNG distinti', () => {
  assert.match(battaglia, /\+ Aggiungi alleato/)
  assert.match(battaglia, /Aggiungi PG/)
  assert.match(battaglia, /Aggiungi PNG/)
  assert.match(battaglia, /scegliTipoAlleato\('pg'\)/)
  assert.match(battaglia, /scegliTipoAlleato\('png'\)/)
})

test('Un PNG alleato entra nella colonna dei personaggi e non fra i nemici', () => {
  const funzione = battaglia.match(/function aggiungiPNGAlleato\(\) \{[\s\S]*?\n\}/)?.[0] || ''
  assert.match(funzione, /dati\.value\.personaggi\.push\(/)
  assert.doesNotMatch(funzione, /dati\.value\.nemici\.push\(/)
  assert.match(funzione, /tipoPartecipante: 'png'/)
  assert.match(battaglia, /v-for="pg in personaggi"/)
  assert.match(battaglia, /'alleato-png': pg\.tipoPartecipante === 'png'/)
  assert.match(battaglia, /class="distintivo-png-alleato"/)
})

test('PNG alleati conservano la scheda di Bestiario con CA, PF e iniziativa', () => {
  assert.match(battaglia, /\.\.\.creaIstanza\(creatura, nome\)/)
  assert.match(battaglia, /const numeroPG = computed\(/)
  assert.match(battaglia, /const numeroAlleatiPNG = computed\(/)
})
