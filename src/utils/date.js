/** Index (0-11) des mois abrégés utilisés par OMDb, ex. « 15 Feb 2019 ». */
const OMDB_MONTHS = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

const frenchDateFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
});

/**
 * Convertit une date OMDb (« 15 Feb 2019 ») en objet Date (UTC).
 * @param {string | undefined} value
 * @returns {Date | null} null si la date est absente (« N/A ») ou invalide.
 */
export function parseOmdbDate(value) {
  const match = /^(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})$/.exec(value?.trim() ?? '');
  if (!match) return null;

  const [, day, monthName, year] = match;
  const month = OMDB_MONTHS[monthName];
  if (month === undefined) return null;

  const date = new Date(Date.UTC(Number(year), month, Number(day)));
  // Rejette les dates impossibles comme « 31 Feb 2019 ».
  return date.getUTCDate() === Number(day) ? date : null;
}

/**
 * Formate une date au format français jj/mm/aaaa.
 * @param {Date} date
 */
export function formatFrenchDate(date) {
  return frenchDateFormatter.format(date);
}

/**
 * Formate une date au format ISO aaaa-mm-jj (attribut datetime de <time>).
 * @param {Date} date
 */
export function toIsoDate(date) {
  return date.toISOString().slice(0, 10);
}
