import type { Nation, MatchResult } from './types';
import { simulateKnockout } from './match';

// Single-elimination bracket. Standard World Cup crossing: group winners meet
// the runners-up of an adjacent group, and the bracket keeps the two halves
// apart until the final.

export interface Tie {
  home: string;
  away: string;
  result: MatchResult;
  winner: string;
  loser: string;
}

export interface KnockoutResult {
  r16: Tie[];
  qf: Tie[];
  sf: Tie[];
  thirdPlace: Tie;
  final: Tie;
  champion: string;
  runnerUp: string;
  third: string;
  fourth: string;
}

/** Round-of-16 slots as (groupLetter + position). "A1" = winner of Group A. */
const R16_SLOTS: [string, string][] = [
  ['A1', 'B2'],
  ['C1', 'D2'],
  ['E1', 'F2'],
  ['G1', 'H2'],
  ['B1', 'A2'],
  ['D1', 'C2'],
  ['F1', 'E2'],
  ['H1', 'G2'],
];

/** `qualified[group] = [winnerCode, runnerUpCode]`. */
export function runKnockout(
  qualified: Record<string, [string, string]>,
  byCode: Map<string, Nation>,
  rng: () => number,
): KnockoutResult {
  const resolveSlot = (slot: string): string => {
    const group = slot[0]!;
    const pair = qualified[group];
    if (!pair) throw new Error(`no qualifiers for group ${group}`);
    return slot[1] === '1' ? pair[0] : pair[1];
  };

  const play = (homeCode: string, awayCode: string): Tie => {
    const home = byCode.get(homeCode);
    const away = byCode.get(awayCode);
    if (!home || !away) throw new Error(`unknown nation in tie: ${homeCode} vs ${awayCode}`);
    const result = simulateKnockout(home, away, rng);
    const winner = result.winner!;
    return { home: homeCode, away: awayCode, result, winner, loser: winner === homeCode ? awayCode : homeCode };
  };

  const r16 = R16_SLOTS.map(([h, a]) => play(resolveSlot(h), resolveSlot(a)));
  const qf = [
    play(r16[0]!.winner, r16[1]!.winner),
    play(r16[2]!.winner, r16[3]!.winner),
    play(r16[4]!.winner, r16[5]!.winner),
    play(r16[6]!.winner, r16[7]!.winner),
  ];
  const sf = [play(qf[0]!.winner, qf[1]!.winner), play(qf[2]!.winner, qf[3]!.winner)];
  const thirdPlace = play(sf[0]!.loser, sf[1]!.loser);
  const final = play(sf[0]!.winner, sf[1]!.winner);

  return {
    r16,
    qf,
    sf,
    thirdPlace,
    final,
    champion: final.winner,
    runnerUp: final.loser,
    third: thirdPlace.winner,
    fourth: thirdPlace.loser,
  };
}
