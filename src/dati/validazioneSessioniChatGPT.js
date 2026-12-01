// Validazione condivisa dei JSON generati da ChatGPT per importare sessioni.
// Non modifica mai dati della campagna.
const oggetto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const testo = (v, limite) => typeof v === 'string' && v.length <= limite
const titolo = (v) => testo(v, 150) && v.trim().length > 0
const facoltativo = (v, limite) => v === undefined || testo(v, limite)
const guidaValida = (v) =>
  v === undefined ||
  (Array.isArray(v) &&
    v.length <= 30 &&
    v.every(
      (passo) =>
        oggetto(passo) &&
        testo(passo.testo, 1500) && passo.testo.trim().length > 0 &&
        facoltativo(passo.condizione, 5000) &&
        facoltativo(passo.narrazione, 15000),
    ))
const indiziValidi = (v) =>
  v === undefined ||
  (Array.isArray(v) &&
    v.length <= 50 &&
    v.every((indizio) => oggetto(indizio) && testo(indizio.testo, 1500) && indizio.testo.trim().length > 0))
const incontroValido = (v) =>
  v === undefined ||
  v === null ||
  (oggetto(v) &&
    Array.isArray(v.nemici) &&
    v.nemici.length === 0 &&
    (v.opzionale === undefined || typeof v.opzionale === 'boolean') &&
    facoltativo(v.noteBilanciamento, 15000) &&
    (v.richiedeCreature === undefined ||
      (Array.isArray(v.richiedeCreature) &&
        v.richiedeCreature.length <= 30 &&
        v.richiedeCreature.every((nome) => testo(nome, 200)))))

export function validaSessioneChatGPT(s) {
  if (
    !oggetto(s) ||
    !titolo(s.titolo) ||
    !facoltativo(s.data, 100) ||
    !facoltativo(s.obiettivi, 15000) ||
    (s.pgPrevisti !== undefined &&
      (!Number.isInteger(s.pgPrevisti) || s.pgPrevisti < 1 || s.pgPrevisti > 20)) ||
    (s.livelloPrevisto !== undefined &&
      (!Number.isInteger(s.livelloPrevisto) || s.livelloPrevisto < 1 || s.livelloPrevisto > 20)) ||
    !Array.isArray(s.scene) ||
    s.scene.length > 100
  )
    return false
  return s.scene.every(
    (sc) =>
      oggetto(sc) &&
      titolo(sc.titolo) &&
      testo(sc.descrizione, 30000) &&
      ['orario', 'note', 'alternativa', 'personaggi'].every((k) => facoltativo(sc[k], 15000)) &&
      guidaValida(sc.guida) &&
      indiziValidi(sc.indizi) &&
      incontroValido(sc.incontro),
  )
}
export function verificaArchivioSessioniChatGPT(dati) {
  if (
    !oggetto(dati) ||
    dati.formato !== 'dmc-sessioni' ||
    dati.versione !== 1 ||
    !Array.isArray(dati.sessioni) ||
    dati.sessioni.length === 0 ||
    dati.sessioni.length > 30 ||
    !dati.sessioni.every(validaSessioneChatGPT)
  ) {
    throw new Error(
      'Formato non valido. Sono richiesti formato dmc-sessioni, versione 1 e sessioni con scene valide. Gli incontri con creature non sono ancora supportati.',
    )
  }
  return true
}
