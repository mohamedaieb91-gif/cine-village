import { describe, expect, it } from 'vitest';
import { formatFrenchDate, parseOmdbDate, toIsoDate } from '../src/utils/date.js';

describe('parseOmdbDate', () => {
  it('convertit une date OMDb en Date UTC', () => {
    const date = parseOmdbDate('05 Feb 2019');
    expect(date?.toISOString()).toBe('2019-02-05T00:00:00.000Z');
  });

  it('accepte un jour sur un seul chiffre', () => {
    expect(parseOmdbDate('7 Dec 2021')?.getUTCDate()).toBe(7);
  });

  it.each(['N/A', '', undefined, '2019-02-05', '05 Foo 2019', '31 Feb 2019'])(
    'renvoie null pour une valeur absente ou invalide (%s)',
    (value) => {
      expect(parseOmdbDate(value)).toBeNull();
    },
  );
});

describe('formatFrenchDate', () => {
  it('formate au format jj/mm/aaaa', () => {
    expect(formatFrenchDate(new Date(Date.UTC(2019, 1, 5)))).toBe('05/02/2019');
  });
});

describe('toIsoDate', () => {
  it('formate au format aaaa-mm-jj', () => {
    expect(toIsoDate(new Date(Date.UTC(2019, 11, 25)))).toBe('2019-12-25');
  });
});
