/** Noms courts des sources de notes renvoyées par OMDb. */
const SOURCE_LABELS = {
  'Internet Movie Database': 'IMDb',
  'Rotten Tomatoes': 'Rotten Tomatoes',
  Metacritic: 'Metacritic',
};

/**
 * Convertit une note OMDb en pourcentage (0-100).
 * Formats gérés : « 7.8/10 », « 91% », « 74/100 ».
 * @param {string} value
 * @returns {number | null}
 */
export function ratingToPercent(value) {
  const percent = /^(\d+(?:\.\d+)?)%$/.exec(value);
  if (percent) return Number(percent[1]);

  const fraction = /^(\d+(?:\.\d+)?)\/(\d+)$/.exec(value);
  if (fraction) return Math.round((Number(fraction[1]) / Number(fraction[2])) * 100);

  return null;
}

/**
 * Nom d'affichage de la source d'une note.
 * @param {string} source
 */
export function getRatingSourceLabel(source) {
  return SOURCE_LABELS[source] ?? source;
}

/**
 * Formate une note pour l'affichage français : « 7.8/10 » devient « 7,8/10 ».
 * @param {string} value
 */
export function formatRatingValue(value) {
  return value.replace('.', ',');
}
