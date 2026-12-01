import { ref } from 'vue'
import { trovaCampagna } from './statoCampagne.js'

const CHIAVE = 'dmc_ritorno_campagna_bestiario_v1'
export const ultimoPercorsoCampagna = ref(null)

function percorsoValido(percorso) {
  if (typeof percorso !== 'string' || !percorso.startsWith('/campagne/')) return null
  const parti = percorso.split('/').filter(Boolean)
  const id = parti[1]
  return id && trovaCampagna(id) ? percorso : null
}

try {
  ultimoPercorsoCampagna.value = percorsoValido(sessionStorage.getItem(CHIAVE))
} catch {
  // Navigazione ordinaria disponibile anche senza sessionStorage.
}

export function memorizzaRitornoCampagna(percorso) {
  ultimoPercorsoCampagna.value = percorsoValido(percorso)
  try {
    if (ultimoPercorsoCampagna.value) sessionStorage.setItem(CHIAVE, ultimoPercorsoCampagna.value)
    else sessionStorage.removeItem(CHIAVE)
  } catch {
    // Il percorso resta disponibile nella sessione corrente.
  }
}
