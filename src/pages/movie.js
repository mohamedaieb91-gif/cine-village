/**
 * Page de détail (movie.html?id=tt…) : fiche complète d'un film.
 */
import { getMovieById } from '../api/omdb.js';
import { createMovieDetails } from '../components/movieDetails.js';
import { setStatus } from '../components/status.js';
import { getRequiredElement } from '../utils/dom.js';
import { getQueryParam } from '../utils/url.js';

const IMDB_ID_PATTERN = /^tt\d{7,}$/;

const container = getRequiredElement('#movie');
const status = getRequiredElement('#movie-status');
const fallbackTitle = getRequiredElement('#movie-fallback-title');

/** @param {string} message */
function showError(message) {
  container.setAttribute('aria-busy', 'false');
  container.replaceChildren();
  fallbackTitle.textContent = 'Film introuvable';
  fallbackTitle.classList.remove('visually-hidden');
  setStatus(status, 'error', message);
}

async function init() {
  const id = getQueryParam('id');
  if (!id || !IMDB_ID_PATTERN.test(id)) {
    showError('Aucun film valide n’a été sélectionné. Revenez à l’accueil ou lancez une recherche.');
    return;
  }

  setStatus(status, 'loading', 'Chargement de la fiche du film…');

  try {
    const movie = await getMovieById(id, { plot: 'full' });
    document.title = `${movie.Title} — Ciné Village`;
    fallbackTitle.remove(); // La fiche contient son propre <h1>.
    container.replaceChildren(createMovieDetails(movie));
    container.setAttribute('aria-busy', 'false');
    setStatus(status, 'idle', '');
  } catch (error) {
    showError(error.message);
  }
}

init();
