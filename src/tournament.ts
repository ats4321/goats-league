import type { Nation, MatchResult, Standing } from './types';
import { makeRng, shuffle } from './rng';
import { simulateMatch } from './match';
import { generateFixtures, computeStandings } from './group';
import { runKnockout, type KnockoutResult } from './knockout';

export const GROUPS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const;
export type GroupName = (typeof GROUPS)[number];

export interface TournamentResult {
  /** Drawn groups, by letter, in seeded order. */
  groups: Record<string, Nation[]>;
  /** Final ordered table per group. */
  standings: Record<string, Standing[]>;
  /** Group-stage results per group. */
  fixtures: Record<string, MatchResult[]>;
  knockout: KnockoutResult;
  champion: string;
}

/**
 * Run a full 32-nation World Cup from a single seed.
 * Draw: nations ranked by rating into 4 pots of 8, each pot shuffled, then one
 * from every pot placed into each group (mirrors the real seeded draw).
 */
export function runTournament(nations: Nation[], seed: number): TournamentResult {
  if (nations.length !== 32) {
    throw new Error(`World Cup requires exactly 32 nations, got ${nations.length}`);
  }
  const rng = makeRng(seed);
  const byCode = new Map(nations.map((n) => [n.code, n]));

  const ranked = [...nations].sort((a, b) => b.rating - a.rating);
  const pots = [0, 1, 2, 3].map((p) => shuffle(ranked.slice(p * 8, p * 8 + 8), rng));

  const groups: Record<string, Nation[]> = {};
  GROUPS.forEach((g, i) => {
    groups[g] = pots.map((pot) => pot[i]!);
  });

  const standings: Record<string, Standing[]> = {};
  const fixtures: Record<string, MatchResult[]> = {};
  const qualified: Record<string, [string, string]> = {};

  for (const g of GROUPS) {
    const codes = groups[g]!.map((n) => n.code);
    const results = generateFixtures(codes).map(([h, a]) =>
      simulateMatch(byCode.get(h)!, byCode.get(a)!, rng),
    );
    fixtures[g] = results;
    const table = computeStandings(codes, results, rng);
    standings[g] = table;
    qualified[g] = [table[0]!.code, table[1]!.code];
  }

  const knockout = runKnockout(qualified, byCode, rng);
  return { groups, standings, fixtures, knockout, champion: knockout.champion };
}
