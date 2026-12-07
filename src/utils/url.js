/**
 * Construit le lien vers la fiche détaillée d'un film.
 * @param {string} imdbId
 */
export function buildMovieUrl(imdbId) {
  return `movie.html?id=${encodeURIComponent(imdbId)}`;
}

/**
 * Lit un paramètre de l'URL courante.
 * @param {string} name
 */
export function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

/**
 * Met à jour un paramètre de l'URL sans recharger la page ni créer d'entrée d'historique.
 * Permet de retrouver sa recherche après un retour arrière depuis movie.html.
 * @param {string} name
 * @param {string} value Valeur vide = suppression du paramètre.
 */
export function replaceQueryParam(name, value) {
  const url = new URL(window.location.href);
  if (value) url.searchParams.set(name, value);
  else url.searchParams.delete(name);
  window.history.replaceState(null, '', url);
}
