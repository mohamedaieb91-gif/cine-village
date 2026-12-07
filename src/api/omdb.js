/**
 * Client de l'API OMDb (https://www.omdbapi.com/).
 * Toutes les requêtes réseau du site passent par ce module.
 */

const BASE_URL = 'https://www.omdbapi.com/';
const API_KEY = import.meta.env.VITE_OMDB_API_KEY;

/** Nombre de résultats renvoyés par OMDb pour une page de recherche. */
export const SEARCH_PAGE_SIZE = 10;

/** Traduction des messages d'erreur renvoyés par OMDb. */
const ERROR_MESSAGES = {
  'Movie not found!': 'Aucun film trouvé.',
  'Too many results.': 'Trop de résultats : précisez votre recherche.',
  'Invalid API key!': 'Clé API invalide : vérifiez votre fichier .env.',
  'No API key provided.': 'Clé API manquante : vérifiez votre fichier .env.',
  'Request limit reached!': 'Limite quotidienne de requêtes OMDb atteinte. Réessayez demain.',
  'Incorrect IMDb ID.': 'Identifiant de film invalide.',
  'Error getting data.': 'Film introuvable.',
};

export class OmdbError extends Error {
  /**
   * @param {string} message Message lisible (en français).
   * @param {string} [code] Message d'origine renvoyé par OMDb.
   */
  constructor(message, code = message) {
    super(message);
    this.name = 'OmdbError';
    this.code = code;
  }
}

/**
 * Envoie une requête à OMDb et renvoie la réponse JSON.
 * @param {Record<string, string>} params Paramètres de la requête.
 * @param {{ signal?: AbortSignal }} [options]
 */
async function request(params, { signal } = {}) {
  if (!API_KEY) {
    throw new OmdbError(
      'Clé API manquante : copiez .env.example en .env et renseignez VITE_OMDB_API_KEY.',
    );
  }

  const url = new URL(BASE_URL);
  url.search = new URLSearchParams({ apikey: API_KEY, ...params }).toString();

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new OmdbError(`Le serveur OMDb a répondu avec une erreur (${response.status}).`);
  }

  const data = await response.json();
  if (data.Response === 'False') {
    throw new OmdbError(ERROR_MESSAGES[data.Error] ?? data.Error, data.Error);
  }
  return data;
}

/**
 * Recherche des films par titre.
 * @param {string} query Titre (de préférence original, en anglais).
 * @param {number} [page] Page de résultats (10 films par page).
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<{ movies: object[], total: number }>}
 */
export async function searchMovies(query, page = 1, options = {}) {
  try {
    const data = await request({ s: query, type: 'movie', page: String(page) }, options);
    return { movies: data.Search, total: Number(data.totalResults) };
  } catch (error) {
    // Pour une recherche, « aucun résultat » n'est pas une erreur.
    if (error instanceof OmdbError && error.code === 'Movie not found!') {
      return { movies: [], total: 0 };
    }
    throw error;
  }
}

/**
 * Récupère le détail d'un film à partir de son identifiant IMDb.
 * @param {string} imdbId Identifiant, ex. « tt1375666 ».
 * @param {{ plot?: 'short' | 'full', signal?: AbortSignal }} [options]
 */
export function getMovieById(imdbId, { plot = 'short', signal } = {}) {
  return request({ i: imdbId, plot }, { signal });
}
