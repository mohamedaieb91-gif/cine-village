/**
 * Page d'accueil (index.html) : films en tendance, chargés par lots.
 */
import { getMovieById } from '../api/omdb.js';
import { createMovieCard, createSkeletonCards, focusCardLink } from '../components/movieCard.js';
import { setStatus } from '../components/status.js';
import { TRENDING_MOVIE_IDS } from '../data/trending.js';
import { getRequiredElement } from '../utils/dom.js';

const BATCH_SIZE = 6;

const list = getRequiredElement('#trending-list');
const status = getRequiredElement('#trending-status');
const loadMoreButton = /** @type {HTMLButtonElement} */ (getRequiredElement('#load-more'));

let nextIndex = 0;

/**
 * Charge et affiche le lot suivant de films en tendance.
 * @param {{ moveFocus?: boolean }} [options] Déplace le focus sur le premier nouveau film.
 */
async function loadNextBatch({ moveFocus = false } = {}) {
  const ids = TRENDING_MOVIE_IDS.slice(nextIndex, nextIndex + BATCH_SIZE);
  if (ids.length === 0) return;

  const skeletons = createSkeletonCards(ids.length);
  list.append(...skeletons);
  list.setAttribute('aria-busy', 'true');
  loadMoreButton.disabled = true;
  setStatus(status, 'loading', 'Chargement des films…');

  // allSettled : un film en erreur n'empêche pas d'afficher les autres.
  const results = await Promise.allSettled(ids.map((id) => getMovieById(id)));
  const movies = results.filter((result) => result.status === 'fulfilled').map((result) => result.value);

  skeletons.forEach((skeleton) => skeleton.remove());
  const cards = movies.map((movie) => createMovieCard(movie, { showPlot: true }));
  list.append(...cards);
  list.setAttribute('aria-busy', 'false');

  if (movies.length === 0) {
    const reason = results.find((result) => result.status === 'rejected')?.reason;
    setStatus(status, 'error', `Impossible de charger les films. ${reason?.message ?? ''}`.trim());
    loadMoreButton.textContent = 'Réessayer';
  } else {
    nextIndex += ids.length;
    setStatus(status, 'success', `${list.children.length} films à l'affiche.`);
    loadMoreButton.textContent = 'Charger plus de films';
    if (moveFocus) focusCardLink(cards[0]);
  }

  loadMoreButton.disabled = false;
  loadMoreButton.hidden = nextIndex >= TRENDING_MOVIE_IDS.length;
}

loadMoreButton.addEventListener('click', () => loadNextBatch({ moveFocus: true }));
loadNextBatch();
