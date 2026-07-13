import type { Nation, MatchResult } from './types';
import { poisson } from './rng';

// Stand-in match simulation. The PRD's real deliverable is a 3D physics match
// engine; until that exists, we model a scoreline from team ratings so the
// tournament runs end-to-end. Same signature the real engine will expose:
// (home, away, rng) -> MatchResult.

const BASE_GOALS = 1.35; // ~avg goals per team per match

/** Expected goals for `team` against `opp`, tilted by the rating gap. */
export function expectedGoals(team: Nation, opp: Nation): number {
  const gap = (team.rating - opp.rating) / 100;
  return Math.max(0.15, BASE_GOALS * Math.exp(gap));
}

/** A group match: draws are allowed, no winner is forced. */
export function simulateMatch(home: Nation, away: Nation, rng: () => number): MatchResult {
  return {
    home: home.code,
    away: away.code,
    homeGoals: poisson(expectedGoals(home, away), rng),
    awayGoals: poisson(expectedGoals(away, home), rng),
  };
}

/** A knockout tie: 90' -> extra time -> penalties, until someone wins. */
export function simulateKnockout(home: Nation, away: Nation, rng: () => number): MatchResult {
  const r = simulateMatch(home, away, rng);
  if (r.homeGoals !== r.awayGoals) {
    r.winner = r.homeGoals > r.awayGoals ? home.code : away.code;
    return r;
  }
  // Extra time: ~1/3 scoring rate over the added 30 minutes.
  r.extraTime = true;
  r.homeGoals += poisson(expectedGoals(home, away) / 3, rng);
  r.awayGoals += poisson(expectedGoals(away, home) / 3, rng);
  if (r.homeGoals !== r.awayGoals) {
    r.winner = r.homeGoals > r.awayGoals ? home.code : away.code;
    return r;
  }
  // Penalty shootout.
  r.penalties = shootout(home, away, rng);
  r.winner = r.penalties.home > r.penalties.away ? home.code : away.code;
  return r;
}

// ponytail: naive shootout — always plays all 5 kicks per side then sudden
// death, rather than stopping early once mathematically decided. The winner
// distribution is unaffected; the number of "kicks taken" is not modeled.
function shootout(home: Nation, away: Nation, rng: () => number): { home: number; away: number } {
  const convert = (n: Nation) => 0.68 + (n.rating - 75) / 300; // ~0.6-0.75
  let h = 0;
  let a = 0;
  for (let i = 0; i < 5; i++) {
    if (rng() < convert(home)) h++;
    if (rng() < convert(away)) a++;
  }
  while (h === a) {
    if (rng() < convert(home)) h++;
    if (rng() < convert(away)) a++;
  }
  return { home: h, away: a };
}
