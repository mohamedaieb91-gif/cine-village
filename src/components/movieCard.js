import { createElement } from '../utils/dom.js';
import { buildMovieUrl } from '../utils/url.js';
import { createPoster } from './poster.js';

/**
 * Crée la carte d'un film pour une grille (accueil ou résultats de recherche).
 * Toute la carte est cliquable grâce au lien « étiré » (voir movie-card.css).
 *
 * @param {{ imdbID: string, Title: string, Year: string, Poster?: string, Plot?: string }} movie
 * @param {{ showPlot?: boolean }} [options] Affiche le petit résumé (page d'accueil).
 * @returns {HTMLLIElement}
 */
export function createMovieCard(movie, { showPlot = false } = {}) {
  const titleId = `movie-${movie.imdbID}-title`;
  const hasPlot = showPlot && movie.Plot && movie.Plot !== 'N/A';

  return createElement('li', { className: 'movie-card' }, [
    createElement('article', { className: 'movie-card__inner', 'aria-labelledby': titleId }, [
      // Image décorative : le titre est lu juste après, un alt répété serait redondant.
      createPoster(movie, { className: 'movie-card__poster', alt: '' }),
      createElement('div', { className: 'movie-card__body' }, [
        createElement('h3', { className: 'movie-card__title', id: titleId, textContent: movie.Title }),
        createElement('p', { className: 'movie-card__year' }, [
          createElement('span', { className: 'visually-hidden', textContent: 'Année : ' }),
          movie.Year,
        ]),
        hasPlot && createElement('p', { className: 'movie-card__plot', lang: 'en', textContent: movie.Plot }),
        createElement('a', { className: 'movie-card__link', href: buildMovieUrl(movie.imdbID) }, [
          'En savoir plus',
          createElement('span', { className: 'visually-hidden', textContent: ` sur ${movie.Title}` }),
        ]),
      ]),
    ]),
  ]);
}

/**
 * Crée des cartes « squelettes » affichées pendant le chargement.
 * Masquées aux lecteurs d'écran (le statut aria-live annonce déjà le chargement).
 * @param {number} count
 * @returns {HTMLLIElement[]}
 */
export function createSkeletonCards(count) {
  return Array.from({ length: count }, () =>
    createElement('li', { className: 'movie-card movie-card--skeleton', 'aria-hidden': 'true' }, [
      createElement('div', { className: 'movie-card__inner' }, [
        createElement('div', { className: 'movie-card__poster skeleton' }),
        createElement('div', { className: 'movie-card__body' }, [
          createElement('div', { className: 'skeleton skeleton--line' }),
          createElement('div', { className: 'skeleton skeleton--line skeleton--short' }),
        ]),
      ]),
    ]),
  );
}

/**
 * Place le focus sur le lien de la première carte ajoutée,
 * pour qu'un utilisateur clavier continue sa lecture là où commencent les nouveaux films.
 * @param {HTMLElement | undefined} card
 */
export function focusCardLink(card) {
  card?.querySelector('.movie-card__link')?.focus();
}
