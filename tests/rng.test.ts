import { describe, it, expect } from 'vitest';
import { makeRng, poisson, shuffle } from '../src/rng';

describe('rng', () => {
  it('is deterministic for a given seed', () => {
    const a = Array.from({ length: 5 }, makeRng(42));
    const b = Array.from({ length: 5 }, makeRng(42));
    expect(a).toEqual(b);
    expect(makeRng(1)()).not.toEqual(makeRng(2)());
  });

  it('poisson mean converges to lambda', () => {
    const rng = makeRng(7);
    const n = 50000;
    let sum = 0;
    for (let i = 0; i < n; i++) sum += poisson(1.5, rng);
    expect(sum / n).toBeCloseTo(1.5, 1);
  });

  it('shuffle is a permutation and does not mutate input', () => {
    const src = [1, 2, 3, 4, 5];
    const out = shuffle(src, makeRng(3));
    expect(src).toEqual([1, 2, 3, 4, 5]);
    expect([...out].sort()).toEqual(src);
  });
});
