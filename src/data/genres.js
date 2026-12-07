/** Traduction en français des genres renvoyés (en anglais) par OMDb. */
const GENRES_FR = {
  Action: 'Action',
  Adult: 'Adulte',
  Adventure: 'Aventure',
  Animation: 'Animation',
  Biography: 'Biographie',
  Comedy: 'Comédie',
  Crime: 'Policier',
  Documentary: 'Documentaire',
  Drama: 'Drame',
  Family: 'Famille',
  Fantasy: 'Fantastique',
  'Film-Noir': 'Film noir',
  History: 'Historique',
  Horror: 'Horreur',
  Music: 'Musique',
  Musical: 'Comédie musicale',
  Mystery: 'Mystère',
  Romance: 'Romance',
  'Sci-Fi': 'Science-fiction',
  Short: 'Court métrage',
  Sport: 'Sport',
  Thriller: 'Thriller',
  War: 'Guerre',
  Western: 'Western',
};

/**
 * Convertit la chaîne OMDb « Action, Adventure, Sci-Fi » en liste de genres français.
 * @param {string | undefined} value
 * @returns {string[]}
 */
export function translateGenres(value) {
  if (!value || value === 'N/A') return [];
  return value.split(',').map((genre) => GENRES_FR[genre.trim()] ?? genre.trim());
}
