import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { debounce } from '../src/utils/debounce.js';

describe('debounce', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("n'appelle la fonction qu'une fois, avec les derniers arguments", () => {
    const callback = vi.fn();
    const debounced = debounce(callback, 300);

    debounced('d');
    debounced('du');
    debounced('dune');
    vi.advanceTimersByTime(300);

    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback).toHaveBeenCalledWith('dune');
  });

  it("n'appelle pas la fonction après cancel()", () => {
    const callback = vi.fn();
    const debounced = debounce(callback, 300);

    debounced('dune');
    debounced.cancel();
    vi.advanceTimersByTime(300);

    expect(callback).not.toHaveBeenCalled();
  });
});
