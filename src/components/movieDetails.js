import { translateGenres } from '../data/genres.js';
import { formatFrenchDate, parseOmdbDate, toIsoDate } from '../utils/date.js';
import { createElement } from '../utils/dom.js';
import {
  formatRatingValue,
  getRatingSourceLabel,
  ratingToPercent,
} from '../utils/rating.js';
import { createPoster } from './poster.js';

const NOT_AVAILABLE = 'Non renseigné';

/** @param {string | undefined} value */
const isAvailable = (value) => Boolean(value) && value !== 'N/A';

/**
 * Crée un élément <time> au format français, ou « Non renseigné ».
 * @param {string | undefined} omdbDate
 */
function createDate(omdbDate) {
  const date = parseOmdbDate(omdbDate);
  if (!date) return document.createTextNode(NOT_AVAILABLE);
  return createElement('time', { datetime: toIsoDate(date), textContent: formatFrenchDate(date) });
}

/**
 * Crée une liste à puces à partir d'une chaîne OMDb séparée par des virgules.
 * @param {string[]} items
 * @param {string} className
 */
function createInlineList(items, className) {
  if (items.length === 0) return document.createTextNode(NOT_AVAILABLE);
  return createElement(
    'ul',
    { className, role: 'list' },
    items.map((item) => createElement('li', { textContent: item })),
  );
}

/** @param {string | undefined} value */
const splitList = (value) => (isAvailable(value) ? value.split(',').map((item) => item.trim()) : []);

/**
 * Ligne « terme : définition » de la fiche technique.
 * @param {string} term
 * @param {Node} definition
 */
function createFact(term, definition) {
  return createElement('div', { className: 'facts__item' }, [
    createElement('dt', { className: 'facts__term', textContent: term }),
    createElement('dd', { className: 'facts__definition' }, [definition]),
  ]);
}

/** Bloc des notes (IMDb, Rotten Tomatoes, Metacritic). */
function createRatings(movie) {
  const ratings = movie.Ratings ?? [];
  if (ratings.length === 0) {
    return createElement('p', { className: 'muted', textContent: 'Aucune note disponible.' });
  }

  return createElement(
    'ul',
    { className: 'ratings', role: 'list' },
    ratings.map(({ Source, Value }) => {
      const percent = ratingToPercent(Value) ?? 0;
      return createElement('li', { className: 'rating' }, [
        createElement('span', { className: 'rating__source', textContent: getRatingSourceLabel(Source) }),
        createElement('span', { className: 'rating__value', textContent: formatRatingValue(Value) }),
        // Barre purement visuelle : la valeur est déjà lue en texte.
        createElement('span', { className: 'rating__bar', 'aria-hidden': 'true' }, [
          createElement('span', { className: 'rating__fill', style: `width: ${percent}%` }),
        ]),
      ]);
    }),
  );
}

/**
 * Crée la fiche complète d'un film (page movie.html).
 * @param {Record<string, any>} movie Réponse OMDb obtenue avec plot=full.
 * @returns {HTMLElement}
 */
export function createMovieDetails(movie) {
  const metaItems = [movie.Year, movie.Runtime, movie.Rated].filter(isAvailable);
  const imdbVotes = isAvailable(movie.imdbVotes) ? ` (${movie.imdbVotes.replaceAll(',', ' ')} votes)` : '';

  return createElement('article', { className: 'movie-details', 'aria-labelledby': 'movie-title' }, [
    createPoster(movie, {
      className: 'movie-details__poster',
      alt: `Affiche du film ${movie.Title}`,
      lazy: false,
    }),

    createElement('div', { className: 'movie-details__content' }, [
      createElement('header', { className: 'movie-details__header' }, [
        createElement('h1', { className: 'movie-details__title', id: 'movie-title', textContent: movie.Title }),
        metaItems.length > 0 &&
          createElement('p', { className: 'movie-details__meta', textContent: metaItems.join(' · ') }),
        createElement('h2', { className: 'visually-hidden', textContent: 'Genres' }),
        createInlineList(translateGenres(movie.Genre), 'tags'),
      ]),

      createElement('section', { className: 'movie-details__section', 'aria-labelledby': 'plot-title' }, [
        createElement('h2', { className: 'section-title', id: 'plot-title', textContent: 'Synopsis' }),
        createElement('p', {
          className: 'movie-details__plot',
          lang: 'en',
          textContent: isAvailable(movie.Plot) ? movie.Plot : 'Résumé non disponible.',
        }),
      ]),

      createElement('section', { className: 'movie-details__section', 'aria-labelledby': 'facts-title' }, [
        createElement('h2', { className: 'section-title', id: 'facts-title', textContent: 'Fiche technique' }),
        createElement('dl', { className: 'facts' }, [
          createFact('Genre', document.createTextNode(translateGenres(movie.Genre).join(', ') || NOT_AVAILABLE)),
          createFact('Réalisation', document.createTextNode(isAvailable(movie.Director) ? movie.Director : NOT_AVAILABLE)),
          createFact('Acteurs', createInlineList(splitList(movie.Actors), 'people')),
          createFact('Sortie en salles', createDate(movie.Released)),
          createFact('Sortie en DVD', createDate(movie.DVD)),
        ]),
      ]),

      createElement('section', { className: 'movie-details__section', 'aria-labelledby': 'ratings-title' }, [
        createElement('h2', { className: 'section-title', id: 'ratings-title', textContent: 'Notes' }),
        createRatings(movie),
        imdbVotes && createElement('p', { className: 'muted small', textContent: `Note IMDb${imdbVotes}` }),
      ]),
    ]),
  ]);
}
