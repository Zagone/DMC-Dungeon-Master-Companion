<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { datiCampagna, conduzioneAttiva, idUnivoco, salvaDatiCampagna } from '../stato/statoDatiCampagna.js'
import { defineAsyncComponent, nextTick } from 'vue'
import { aggiornaCampagna } from '../stato/statoCampagne.js'

const emit = defineEmits(['vai-sezione', 'modifica-campagna', 'riprendi-sessione', 'apri-sessione'])
const CreazioneAssistitaCampagna = defineAsyncComponent(() => import('./CreazioneAssistitaCampagna.vue'))
const nuovaSessione = ref('')
const faseCreazione = ref(null)

function cambiaFaseCreazione(fase) {
  faseCreazione.value = faseCreazione.value === fase ? null : fase
}

const erroreCreazione = ref('')
function creaSessione() {
  const titolo = nuovaSessione.value.trim()
  if (!titolo || !datiCampagna.value) return
  const sessione = {
    id: idUnivoco(),
    titolo,
    data: '',
    stato: 'preparazione',
    obiettivi: '',
    resoconto: '',
    pgPrevisti: datiCampagna.value.personaggi?.filter((p) => p.tipoPartecipante !== 'png').length || 4,
    livelloPrevisto: 2,
    scenaAttivaId: null,
    sceneVisitateIds: [],
    risorseNarrative: [],
    rituale: { descrizione: '', partecipanti: [] },
    scene: [],
  }
  datiCampagna.value.sessioni.push(sessione)
  if (!salvaDatiCampagna()) {
    datiCampagna.value.sessioni.splice(
      datiCampagna.value.sessioni.findIndex((voce) => voce.id === sessione.id),
      1,
    )
    erroreCreazione.value = 'Impossibile salvare la sessione. Controlla lo spazio disponibile.'
    return
  }
  nuovaSessione.value = ''
  faseCreazione.value = null
  erroreCreazione.value = ''
  nextTick(() => emit('apri-sessione', sessione.id))
}
const schedaMondoAttiva = ref('storia')

const sessioni = computed(() => datiCampagna.value?.sessioni || [])
const sezioniMondo = [
  { id: 'storia', titolo: 'Storia del mondo', suggerimento: 'Origini, epoche, eventi che hanno plasmato il mondo.' },
  { id: 'territori', titolo: 'Luoghi e territori', suggerimento: 'Regni, città, regioni, geografia e luoghi rilevanti.' },
  { id: 'divinita', titolo: 'Divinità e religioni', suggerimento: 'Dei, pantheon, credenze e rapporti con i fedeli.' },
  { id: 'fazioni', titolo: 'Fazioni e poteri', suggerimento: 'Organizzazioni, casate, alleanze e conflitti politici.' },
  { id: 'culti', titolo: 'Culti e società segrete', suggerimento: 'Gruppi clandestini, sette, ordini e obiettivi nascosti.' },
  { id: 'eserciti', titolo: 'Eserciti e conflitti', suggerimento: 'Forze militari, strategie, guerre e rivalità.' },
]
const props = defineProps({
  campagna: { type: Object, required: true },
})
const modificheMondo = reactive({})
const modificaMondoAperta = ref(false)
const messaggioMondo = ref('')
const capitoliCompilati = computed(() =>
  sezioniMondo.filter(({ id }) => String(props.campagna.ambientazione?.[id] || '').trim()),
)
watch(
  () => props.campagna.ambientazione,
  (ambientazione) => {
    for (const { id } of sezioniMondo) {
      modificheMondo[id] = String(ambientazione?.[id] || '')
    }
  },
  { immediate: true },
)
function salvaMondo() {
  const campi = Object.fromEntries(
    sezioniMondo.map(({ id }) => [id, String(modificheMondo[id] || '').trim()]),
  )
  const successo = aggiornaCampagna(props.campagna.id, {
    ambientazione: { ...props.campagna.ambientazione, ...campi },
  })
  messaggioMondo.value = successo
    ? 'Informazioni sul mondo salvate.'
    : 'Salvataggio non riuscito: verifica lo spazio disponibile.'
  if (successo) modificaMondoAperta.value = false
}
function annullaModificheMondo() {
  for (const { id } of sezioniMondo) {
    modificheMondo[id] = String(props.campagna.ambientazione?.[id] || '')
  }
  modificaMondoAperta.value = false
  messaggioMondo.value = ''
}
</script>

<template>
  <section class="panoramica">
    <h2>Panoramica</h2>

    <div class="descrizione dmc-pannello">
      <div class="intestazione">
        <h3>La tua avventura comincia qui</h3>

        <button
          type="button"
          class="pulsante secondario dmc-btn dmc-btn--secondary"
          @click="emit('modifica-campagna')"
        >
          Modifica campagna
        </button>
      </div>

      <p v-if="campagna.descrizione" class="testo">
        {{ campagna.descrizione }}
      </p>

      <p v-else class="testo secondario">
        Non hai ancora inserito una descrizione. Puoi aggiungere l'ambientazione, il conflitto
        principale e le informazioni fondamentali della campagna.
      </p>
    </div>

    <div v-if="conduzioneAttiva" class="ripresa-sessione dmc-pannello">
      <div>
        <small>SESSIONE IN CONDUZIONE</small>

        <h3>
          {{ conduzioneAttiva.sessione.titolo || 'Sessione senza titolo' }}
        </h3>

        <p>
          Scena {{ conduzioneAttiva.indice + 1 }} ·
          {{ conduzioneAttiva.scena.titolo?.trim() || `Scena ${conduzioneAttiva.indice + 1}` }}
        </p>
      </div>

      <button type="button" class="pulsante principale dmc-btn" @click="emit('riprendi-sessione')">
        Riprendi sessione →
      </button>
    </div>

    <section class="elenco-sessioni-campagna dmc-pannello" aria-labelledby="titolo-sessioni-campagna">
      <header class="intestazione">
        <div>
          <h3 id="titolo-sessioni-campagna">Sessioni della campagna</h3>
          <small>{{ sessioni.length }} {{ sessioni.length === 1 ? 'sessione' : 'sessioni' }}</small>
        </div>
        <button
          type="button"
          class="pulsante secondario dmc-btn dmc-btn--secondary"
          :aria-expanded="faseCreazione !== null"
          aria-controls="scelta-creazione-sessione"
          @click="cambiaFaseCreazione('scelta')"
        >
          {{ faseCreazione === null ? '+ Crea sessione' : '− Chiudi creazione' }}
        </button>
      </header>
      <div v-if="faseCreazione !== null" id="scelta-creazione-sessione" class="flusso-creazione-sessione">
        <div v-if="faseCreazione === 'scelta'" class="opzioni-creazione-sessione" role="group" aria-label="Modalità di creazione della sessione">
          <button type="button" class="scelta-creazione-sessione dmc-pannello dmc-carta" @click="faseCreazione = 'manuale'">
            <strong>Crea da zero</strong>
            <span>Prepara manualmente le scene e le informazioni della sessione.</span>
          </button>
          <button type="button" class="scelta-creazione-sessione dmc-pannello dmc-carta" @click="faseCreazione = 'chatgpt'">
            <strong>Crea con ChatGPT</strong>
            <span>Progetta la sessione e importa il JSON compatibile con DMC.</span>
          </button>
        </div>
        <template v-else>
          <button type="button" class="pulsante secondario dmc-btn dmc-btn--secondary" @click="faseCreazione = 'scelta'">
            ← Cambia modalità
          </button>
          <form v-if="faseCreazione === 'manuale'" class="creazione-sessione-campagna" @submit.prevent="creaSessione">
            <label>Titolo della nuova sessione
              <input v-model="nuovaSessione" class="dmc-campo" required maxlength="150" placeholder="Es. Il consiglio delle ombre" />
            </label>
            <button type="submit" class="pulsante principale dmc-btn">Crea sessione</button>
          </form>
          <div v-else-if="faseCreazione === 'chatgpt'" class="creazione-chatgpt-campagna">
            <CreazioneAssistitaCampagna modalita="sessioni" :campagna="campagna" />
          </div>
        </template>
      </div>
      <p v-if="erroreCreazione" role="alert" class="testo">{{ erroreCreazione }}</p>
      <p v-if="!sessioni.length" class="testo secondario">
        Nessuna sessione preparata. Creane una per iniziare.
      </p>
      <div v-else class="schede-sessioni-campagna">
        <button
          v-for="(sessione, indice) in sessioni"
          :key="sessione.id"
          type="button"
          class="scheda-sessione-campagna dmc-carta"
          @click="emit('apri-sessione', sessione.id)"
        >
          <span>
            <strong>{{ sessione.titolo || `Sessione ${indice + 1}` }}</strong>
            <small>{{ sessione.scene?.length || 0 }} scene</small>
          </span>
          <small v-if="conduzioneAttiva?.sessione.id === sessione.id" class="segnale-sessione">In conduzione</small>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>

    <details class="atlante-campagna dmc-pannello">
      <summary>
        <span>
          <strong>Il mondo della campagna</strong>
          <small>Storia, luoghi, divinità, fazioni e conflitti · {{ capitoliCompilati.length }}/{{ sezioniMondo.length }} sezioni compilate</small>
        </span>
      </summary>
      <div class="atlante-contenuto">
        <p class="testo secondario">
          Un archivio facoltativo per l'ambientazione. Compila solo le informazioni utili al tuo mondo.
        </p>
        <div class="schede-mondo" role="group" aria-label="Sezioni dell'ambientazione">
          <button
            v-for="sezione in sezioniMondo"
            :key="sezione.id"
            type="button"
            class="scheda-mondo"
            :class="{ 'scheda-mondo--attiva': schedaMondoAttiva === sezione.id }"
            :aria-pressed="schedaMondoAttiva === sezione.id"
            @click="schedaMondoAttiva = sezione.id"
          >
            {{ sezione.titolo }}
          </button>
        </div>
        <div class="contenuto-mondo">
          <template v-if="!modificaMondoAperta">
            <p class="testo" :class="{ secondario: !campagna.ambientazione?.[schedaMondoAttiva]?.trim() }">
              {{ campagna.ambientazione?.[schedaMondoAttiva]?.trim() || sezioniMondo.find((s) => s.id === schedaMondoAttiva)?.suggerimento }}
            </p>
            <button type="button" class="pulsante secondario dmc-btn dmc-btn--secondary" @click="modificaMondoAperta = true; messaggioMondo = ''">
              Modifica {{ sezioniMondo.find((s) => s.id === schedaMondoAttiva)?.titolo.toLowerCase() }}
            </button>
          </template>
          <form v-else class="atlante-modifica" @submit.prevent="salvaMondo">
            <label>
              {{ sezioniMondo.find((s) => s.id === schedaMondoAttiva)?.titolo }}
              <textarea class="dmc-campo" v-model="modificheMondo[schedaMondoAttiva]" rows="6" :placeholder="sezioniMondo.find((s) => s.id === schedaMondoAttiva)?.suggerimento"></textarea>
            </label>
            <div class="atlante-azioni">
              <button type="submit" class="pulsante principale dmc-btn">Salva</button>
              <button type="button" class="pulsante secondario dmc-btn dmc-btn--secondary" @click="annullaModificheMondo">Annulla</button>
            </div>
          </form>
        </div>
        <p v-if="messaggioMondo" role="status" class="testo">{{ messaggioMondo }}</p>
      </div>
    </details>
  </section>
</template>

<style scoped>
/*
 * DMC — Panoramica della campagna
 * UI.3 — Rifinitura visiva
 *
 * Design system condiviso; nessuna modifica
 * alla navigazione o alla logica della campagna.
 */

.panoramica {
  display: grid;
  gap: var(--dmc-space-4);
  min-width: 0;
}

.panoramica :is(h2, h3, p) {
  margin: 0;
}

.panoramica > h2 {
  color: var(--dmc-cream);
  font-family: var(--dmc-font-display);
  font-size: clamp(23px, 2.5vw, 28px);
  font-weight: 850;
  line-height: 1.2;
}

.panoramica h3 {
  color: var(--dmc-amber);
  font-family: var(--dmc-font-display);
  font-size: 19px;
  line-height: 1.3;
}

/* DESCRIZIONE DELLA CAMPAGNA */

.descrizione {
  display: grid;
  gap: var(--dmc-space-4);
  min-width: 0;
  padding: var(--dmc-space-5);
}

.intestazione {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--dmc-space-3);
}

.testo {
  max-width: 90ch;
  color: var(--dmc-cream);
  font-size: 14px;
  line-height: 1.7;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.testo.secondario {
  color: var(--dmc-muted-light);
}

/* PULSANTI */

.pulsante {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  gap: var(--dmc-space-2);
  min-height: 39px;
  padding: 9px 13px;
  font-family: var(--dmc-font-body);
  font-size: 13px;
  font-weight: 750;
  line-height: 1.25;
  cursor: pointer;
  transition:
    background-color var(--dmc-transition),
    color var(--dmc-transition),
    transform var(--dmc-transition);
}

.pulsante:hover {
  transform: translateY(-1px);
}

.pulsante:active {
  transform: translateY(1px);
}

/* SESSIONE IN CONDUZIONE */

.ripresa-sessione {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--dmc-space-4);
  min-width: 0;
  padding: var(--dmc-space-5);
}

.ripresa-sessione > div {
  display: grid;
  gap: var(--dmc-space-2);
  flex: 1 1 250px;
  min-width: 0;
  overflow-wrap: anywhere;
}

.ripresa-sessione small {
  color: var(--dmc-amber-light);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1px;
  line-height: 1.4;
}

.ripresa-sessione h3 {
  color: var(--dmc-cream);
  font-size: 21px;
}

.ripresa-sessione p {
  color: var(--dmc-muted-light);
  font-size: 13px;
  line-height: 1.5;
}

/* ACCESSI ALLE SEZIONI */

.collegamenti {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: stretch;
  gap: var(--dmc-space-3);
}

.collegamento {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: var(--dmc-space-3);
  min-width: 0;
  min-height: 145px;
  padding: var(--dmc-space-4);
  color: var(--dmc-cream);
  font-family: var(--dmc-font-body);
  text-align: left;
  cursor: pointer;
  transition:
    border-color var(--dmc-transition),
    background-color var(--dmc-transition),
    transform var(--dmc-transition),
    box-shadow var(--dmc-transition);
}

.collegamento:hover {
  transform: translateY(-2px);
}

.collegamento:active {
  transform: translateY(1px);
}

.nome {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--dmc-space-2);
  color: var(--dmc-amber-light);
  font-size: 16px;
  font-weight: 800;
  line-height: 1.3;
}

.nome span {
  font-size: 19px;
  transition: transform var(--dmc-transition);
}

.collegamento:hover .nome span {
  transform: translateX(3px);
}

.collegamento > strong {
  color: var(--dmc-cream);
  font-family: var(--dmc-font-display);
  font-size: 30px;
  font-weight: 850;
  line-height: 1.15;
}

.collegamento small {
  margin-top: auto;
  color: var(--dmc-muted-light);
  font-size: 13px;
  line-height: 1.5;
}

/* ACCESSIBILITÀ */

.collegamento:focus-visible,
.pulsante:focus-visible {
  outline: 3px solid var(--dmc-blue);
  outline-offset: 3px;
}

/* RESPONSIVE */

@media (max-width: 900px) {
  .collegamenti {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 680px) {
  .descrizione,
  .ripresa-sessione {
    padding: var(--dmc-space-4);
  }

  .collegamenti {
    grid-template-columns: 1fr;
  }

  .collegamento {
    min-height: 120px;
  }

  .ripresa-sessione .pulsante {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pulsante,
  .collegamento,
  .nome span {
    transition: none;
  }
}

/* Panoramica: sessioni visibili, archivio del mondo progressivo e facoltativo. */
.elenco-sessioni-campagna, .atlante-campagna {
  padding: var(--dmc-space-5);
  min-width: 0;
}
.elenco-sessioni-campagna .intestazione { margin-bottom: var(--dmc-space-3); }
.elenco-sessioni-campagna .intestazione > div { display: grid; gap: var(--dmc-space-1); }
.elenco-sessioni-campagna small, .atlante-campagna small { color: var(--dmc-muted-light); }
.schede-sessioni-campagna, .atlante-capitoli { display: grid; gap: var(--dmc-space-2); }
.scheda-sessione-campagna {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--dmc-space-3);
  width: 100%;
  padding: var(--dmc-space-3) var(--dmc-space-4);
  border: 1px solid var(--dmc-border-soft);
  color: var(--dmc-cream);
  background: var(--dmc-surface);
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.scheda-sessione-campagna > span:first-child { display: grid; gap: var(--dmc-space-1); }
.scheda-sessione-campagna strong { color: var(--dmc-amber-light); }
.scheda-sessione-campagna:hover, .scheda-sessione-campagna:focus-visible { border-color: var(--dmc-amber); }
.segnale-sessione { color: var(--dmc-amber-light) !important; }
.atlante-campagna > summary {
  display: flex;
  cursor: pointer;
  color: var(--dmc-amber);
  font-family: var(--dmc-font-display);
}
.atlante-campagna > summary strong { font-size: 19px; }
.atlante-campagna > summary span { display: grid; gap: var(--dmc-space-1); }
.atlante-contenuto {
  display: grid;
  gap: var(--dmc-space-4);
  padding-top: var(--dmc-space-4);
}
.atlante-capitolo {
  padding: var(--dmc-space-3);
  border: 1px solid var(--dmc-border-soft);
  border-radius: var(--dmc-radius-sm);
  background: var(--dmc-surface);
}
.atlante-capitolo summary { display: flex; justify-content: space-between; gap: 12px; color: var(--dmc-cream); font-weight: 750; cursor: pointer; }
.atlante-capitolo .testo { margin-top: var(--dmc-space-3); }
.atlante-modifica { display: grid; gap: var(--dmc-space-3); }
.atlante-modifica label { display: grid; gap: var(--dmc-space-1); color: var(--dmc-cream); }
.atlante-modifica textarea { width: 100%; min-height: 85px; resize: vertical; }
.atlante-azioni { display: flex; gap: var(--dmc-space-3); flex-wrap: wrap; }
@media (max-width: 680px) { .elenco-sessioni-campagna, .atlante-campagna { padding: var(--dmc-space-4); } }
.flusso-creazione-sessione { display: grid; gap: var(--dmc-space-3); margin-bottom: var(--dmc-space-4); }
.opzioni-creazione-sessione {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr));
  gap: var(--dmc-space-3);
}
.scelta-creazione-sessione {
  display: grid;
  align-content: start;
  gap: var(--dmc-space-2);
  width: 100%;
  min-height: 110px;
  padding: var(--dmc-space-4);
  color: var(--dmc-cream);
  text-align: left;
  cursor: pointer;
}
.scelta-creazione-sessione strong { color: var(--dmc-amber-light); font-size: 16px; }
.scelta-creazione-sessione span { color: var(--dmc-muted-light); font-size: 13px; line-height: 1.5; }
.scelta-creazione-sessione:hover, .scelta-creazione-sessione:focus-visible { border-color: var(--dmc-amber); }
.azioni-sessioni-campagna {
  display: flex;
  flex-wrap: wrap;
  gap: var(--dmc-space-2);
}
.creazione-sessione-campagna { display: flex; flex-wrap: wrap; align-items: end; gap: var(--dmc-space-3); margin-bottom: var(--dmc-space-3); }
.creazione-sessione-campagna label { display: grid; flex: 1 1 260px; gap: var(--dmc-space-2); color: var(--dmc-cream); }
.creazione-chatgpt-campagna { margin-bottom: var(--dmc-space-3); }
.schede-mondo { display: flex; flex-wrap: wrap; gap: 7px; }
.scheda-mondo {
  padding: 8px 11px;
  font: inherit;
  font-size: 13px;
  color: var(--dmc-cream);
  background: var(--dmc-surface);
  border: 1px solid var(--dmc-border-soft);
  border-radius: 7px;
  cursor: pointer;
}
.scheda-mondo:hover, .scheda-mondo:focus-visible { border-color: var(--dmc-amber); }
.scheda-mondo--attiva { border-color: var(--dmc-amber); background: var(--dmc-surface-raised); color: var(--dmc-amber); }
.contenuto-mondo { min-height: 130px; padding: var(--dmc-space-4); background: var(--dmc-surface-soft); border: 1px solid var(--dmc-border-soft); border-radius: var(--dmc-radius-sm); }
.contenuto-mondo > template, .contenuto-mondo .atlante-modifica { width: 100%; }
.contenuto-mondo .testo { margin-bottom: var(--dmc-space-3); }
</style>
