import placeholderPoster from '../assets/poster-placeholder.svg';
import { createElement } from '../utils/dom.js';

/**
 * Crée l'image d'affiche d'un film, avec une affiche de remplacement
 * si OMDb n'en fournit pas (« N/A ») ou si l'image ne se charge pas.
 *
 * @param {{ Poster?: string }} movie
 * @param {{ className: string, alt: string, lazy?: boolean }} options
 *   alt vide si l'image est décorative (titre déjà affiché juste à côté).
 */
export function createPoster(movie, { className, alt, lazy = true }) {
  const hasPoster = movie.Poster && movie.Poster !== 'N/A';

  const image = createElement('img', {
    className,
    src: hasPoster ? movie.Poster : placeholderPoster,
    alt,
    width: 300,
    height: 450,
    loading: lazy ? 'lazy' : 'eager',
    decoding: 'async',
  });

  image.addEventListener(
    'error',
    () => {
      image.src = placeholderPoster;
    },
    { once: true },
  );

  return image;
}
