import { describe, expect, it } from 'vitest';
import { formatRatingValue, getRatingSourceLabel, ratingToPercent } from '../src/utils/rating.js';

describe('ratingToPercent', () => {
  it.each([
    ['7.8/10', 78],
    ['91%', 91],
    ['74/100', 74],
  ])('convertit %s en %i %%', (value, expected) => {
    expect(ratingToPercent(value)).toBe(expected);
  });

  it('renvoie null pour un format inconnu', () => {
    expect(ratingToPercent('N/A')).toBeNull();
  });
});

describe('getRatingSourceLabel', () => {
  it('raccourcit le nom de la source IMDb', () => {
    expect(getRatingSourceLabel('Internet Movie Database')).toBe('IMDb');
  });
});

describe('formatRatingValue', () => {
  it('utilise la virgule décimale', () => {
    expect(formatRatingValue('7.8/10')).toBe('7,8/10');
  });
});
