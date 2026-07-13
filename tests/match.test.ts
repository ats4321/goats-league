import { describe, it, expect } from 'vitest';
import { makeRng } from '../src/rng';
import { simulateMatch, simulateKnockout, expectedGoals } from '../src/match';
import type { Nation } from '../src/types';

const strong: Nation = { code: 'STR', name: 'Strong', rating: 90 };
const weak: Nation = { code: 'WEK', name: 'Weak', rating: 70 };

describe('match', () => {
  it('stronger team has higher expected goals', () => {
    expect(expectedGoals(strong, weak)).toBeGreaterThan(expectedGoals(weak, strong));
  });

  it('knockout ties always produce a winner', () => {
    for (let seed = 0; seed < 200; seed++) {
      const r = simulateKnockout(strong, weak, makeRng(seed));
      expect(r.winner === strong.code || r.winner === weak.code).toBe(true);
      // A level scoreline is only legal if it went to penalties.
      if (r.homeGoals === r.awayGoals) expect(r.penalties).toBeDefined();
      if (r.penalties) expect(r.penalties.home).not.toBe(r.penalties.away);
    }
  });

  it('the stronger side wins the clear majority of knockout ties', () => {
    let strongWins = 0;
    for (let seed = 0; seed < 500; seed++) {
      if (simulateKnockout(strong, weak, makeRng(seed)).winner === strong.code) strongWins++;
    }
    expect(strongWins).toBeGreaterThan(300); // >60%
  });

  it('group matches may draw', () => {
    let draws = 0;
    for (let seed = 0; seed < 500; seed++) {
      const r = simulateMatch(strong, strong, makeRng(seed));
      if (r.homeGoals === r.awayGoals) draws++;
    }
    expect(draws).toBeGreaterThan(0);
  });
});
