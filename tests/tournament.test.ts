import { describe, it, expect } from 'vitest';
import { runTournament, GROUPS } from '../src/tournament';
import { runKnockout } from '../src/knockout';
import { makeRng } from '../src/rng';
import { NATIONS } from '../src/nations';
import type { Nation } from '../src/types';

describe('tournament', () => {
  it('requires exactly 32 nations', () => {
    expect(() => runTournament(NATIONS.slice(0, 31), 1)).toThrow(/32 nations/);
  });

  it('draws 8 groups of 4 unique nations covering all 32', () => {
    const t = runTournament(NATIONS, 1);
    const seen = new Set<string>();
    expect(GROUPS).toHaveLength(8);
    for (const g of GROUPS) {
      expect(t.groups[g]).toHaveLength(4);
      expect(t.fixtures[g]).toHaveLength(6);
      expect(t.standings[g]).toHaveLength(4);
      for (const n of t.groups[g]!) seen.add(n.code);
    }
    expect(seen.size).toBe(32);
  });

  it('produces a full knockout bracket ending in a distinct champion/runner-up/third', () => {
    const t = runTournament(NATIONS, 1);
    const k = t.knockout;
    expect(k.r16).toHaveLength(8);
    expect(k.qf).toHaveLength(4);
    expect(k.sf).toHaveLength(2);
    const podium = new Set([k.champion, k.runnerUp, k.third, k.fourth]);
    expect(podium.size).toBe(4);
    expect(NATIONS.some((n) => n.code === t.champion)).toBe(true);
  });

  it('is deterministic: same seed → same champion, different seeds differ somewhere', () => {
    expect(runTournament(NATIONS, 99).champion).toBe(runTournament(NATIONS, 99).champion);
    const champs = new Set(Array.from({ length: 12 }, (_, s) => runTournament(NATIONS, s).champion));
    expect(champs.size).toBeGreaterThan(1); // not every seed crowns the same nation
  });

  it('knockout winners actually come from each tie', () => {
    const byCode = new Map<string, Nation>(NATIONS.map((n) => [n.code, n]));
    const q: Record<string, [string, string]> = {};
    GROUPS.forEach((g, i) => {
      q[g] = [NATIONS[i * 2]!.code, NATIONS[i * 2 + 1]!.code];
    });
    const k = runKnockout(q, byCode, makeRng(5));
    for (const tie of [...k.r16, ...k.qf, ...k.sf, k.thirdPlace, k.final]) {
      expect([tie.home, tie.away]).toContain(tie.winner);
      expect(tie.winner).not.toBe(tie.loser);
    }
  });
});
