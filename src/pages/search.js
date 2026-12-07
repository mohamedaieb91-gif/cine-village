/**
 * Page de recherche (search.html) : résultats en temps réel, sans rechargement de page.
 */
import { SEARCH_PAGE_SIZE, searchMovies } from '../api/omdb.js';
import { createMovieCard, createSkeletonCards, focusCardLink } from '../components/movieCard.js';
import { setStatus } from '../components/status.js';
import { debounce } from '../utils/debounce.js';
import { getRequiredElement } from '../utils/dom.js';
import { getQueryParam, replaceQueryParam } from '../utils/url.js';

const MIN_QUERY_LENGTH = 3;
const TYPING_DELAY_MS = 400;

const form = /** @type {HTMLFormElement} */ (getRequiredElement('#search-form'));
const input = /** @type {HTMLInputElement} */ (getRequiredElement('#search-input'));
const list = getRequiredElement('#search-results');
const status = getRequiredElement('#search-status');
const loadMoreButton = /** @type {HTMLButtonElement} */ (getRequiredElement('#load-more'));

const state = {
  query: '',
  page: 0,
  total: 0,
  /** Identifiants déjà affichés (OMDb renvoie parfois des doublons). */
  shownIds: new Set(),
  /** @type {AbortController | null} Requête en cours, annulée si l'utilisateur continue de taper. */
  controller: null,
};

function resetResults() {
  state.controller?.abort();
  state.controller = null;
  state.page = 0;
  state.total = 0;
  state.shownIds.clear();
  list.replaceChildren();
  list.setAttribute('aria-busy', 'false');
  loadMoreButton.hidden = true;
}

/** @param {number} count */
const pluralize = (count, word) => `${count} ${word}${count > 1 ? 's' : ''}`;

/**
 * Charge la page de résultats suivante pour la recherche courante.
 * @param {{ append: boolean }} options append = clic sur « Charger plus ».
 */
async function loadNextPage({ append }) {
  const controller = new AbortController();
  state.controller = controller;

  const skeletons = createSkeletonCards(append ? 4 : 8);
  list.append(...skeletons);
  list.setAttribute('aria-busy', 'true');
  loadMoreButton.disabled = true;
  setStatus(status, 'loading', 'Recherche en cours…');

  try {
    const { movies, total } = await searchMovies(state.query, state.page + 1, {
      signal: controller.signal,
    });
    state.page += 1;
    state.total = total;

    const newMovies = movies.filter((movie) => !state.shownIds.has(movie.imdbID));
    newMovies.forEach((movie) => state.shownIds.add(movie.imdbID));

    skeletons.forEach((skeleton) => skeleton.remove());
    const cards = newMovies.map((movie) => createMovieCard(movie));
    list.append(...cards);

    if (total === 0) {
      setStatus(status, 'info', `Aucun film ne correspond à « ${state.query} ». Essayez le titre original en anglais.`);
    } else {
      setStatus(
        status,
        'success',
        `${pluralize(total, 'résultat')} pour « ${state.query} » (${list.children.length} affichés).`,
      );
    }

    loadMoreButton.hidden = state.page * SEARCH_PAGE_SIZE >= total;
    if (append) focusCardLink(cards[0]);
  } catch (error) {
    // Requête annulée par une nouvelle saisie : rien à afficher.
    if (error.name === 'AbortError') return;
    skeletons.forEach((skeleton) => skeleton.remove());
    setStatus(status, 'error', error.message);
  } finally {
    if (state.controller === controller) {
      state.controller = null;
      list.setAttribute('aria-busy', 'false');
      loadMoreButton.disabled = false;
    }
  }
}

/**
 * Lance une nouvelle recherche si le texte saisi a changé.
 * @param {string} rawQuery
 * @param {{ force?: boolean }} [options] force = relancer même si le texte est identique (ex. après une erreur).
 */
function runSearch(rawQuery, { force = false } = {}) {
  const query = rawQuery.trim();
  if (query === state.query && !force) return;

  state.query = query;
  replaceQueryParam('q', query);
  resetResults();

  if (query.length === 0) {
    setStatus(status, 'idle', '');
  } else if (query.length < MIN_QUERY_LENGTH) {
    const missing = MIN_QUERY_LENGTH - query.length;
    setStatus(status, 'info', `Encore ${pluralize(missing, 'caractère')} pour lancer la recherche.`);
  } else {
    loadNextPage({ append: false });
  }
}

const runSearchWhileTyping = debounce(runSearch, TYPING_DELAY_MS);

input.addEventListener('input', () => runSearchWhileTyping(input.value));

// Entrée dans le champ : recherche immédiate, sans rechargement de la page.
form.addEventListener('submit', (event) => {
  event.preventDefault();
  runSearchWhileTyping.cancel();
  runSearch(input.value, { force: true });
});

loadMoreButton.addEventListener('click', () => loadNextPage({ append: true }));

// Restaure la recherche présente dans l'URL (ex. retour depuis la fiche d'un film).
const initialQuery = getQueryParam('q');
if (initialQuery) {
  input.value = initialQuery;
  runSearch(initialQuery);
}
