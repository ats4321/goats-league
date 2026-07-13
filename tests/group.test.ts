import { describe, it, expect } from 'vitest';
import { makeRng } from '../src/rng';
import { generateFixtures, computeStandings } from '../src/group';
import type { MatchResult } from '../src/types';

const m = (home: string, hg: number, away: string, ag: number): MatchResult => ({
  home,
  away,
  homeGoals: hg,
  awayGoals: ag,
});

describe('group', () => {
  it('generates 6 fixtures where every team plays 3', () => {
    const fx = generateFixtures(['A', 'B', 'C', 'D']);
    expect(fx).toHaveLength(6);
    const counts: Record<string, number> = {};
    for (const [h, a] of fx) {
      counts[h] = (counts[h] ?? 0) + 1;
      counts[a] = (counts[a] ?? 0) + 1;
    }
    expect(counts).toEqual({ A: 3, B: 3, C: 3, D: 3 });
  });

  it('orders by points, then goal difference, then goals for', () => {
    // A: 9pts, B: 6pts(GD+... ), etc. Straightforward, no ties.
    const results = [
      m('A', 3, 'B', 0),
      m('A', 2, 'C', 0),
      m('A', 1, 'D', 0),
      m('B', 2, 'C', 0),
      m('B', 2, 'D', 0),
      m('C', 1, 'D', 0),
    ];
    const table = computeStandings(['A', 'B', 'C', 'D'], results, makeRng(1));
    expect(table.map((s) => s.code)).toEqual(['A', 'B', 'C', 'D']);
    expect(table[0]!.points).toBe(9);
  });

  it('breaks an all-square tie by head-to-head result', () => {
    // A and B finish level on points, GD and GF overall; A beat B, so A ranks first.
    const results = [
      m('A', 2, 'B', 1), // A beat B head-to-head
      m('A', 3, 'C', 0),
      m('A', 0, 'D', 1),
      m('B', 3, 'C', 0),
      m('B', 1, 'D', 0),
      m('C', 0, 'D', 0),
    ];
    const table = computeStandings(['A', 'B', 'C', 'D'], results, makeRng(1));
    const a = table.find((s) => s.code === 'A')!;
    const b = table.find((s) => s.code === 'B')!;
    // sanity: they really are level overall
    expect([a.points, a.goalDiff, a.goalsFor]).toEqual([b.points, b.goalDiff, b.goalsFor]);
    expect(table.indexOf(a)).toBeLessThan(table.indexOf(b));
  });
});
