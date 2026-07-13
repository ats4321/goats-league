import type { MatchResult, Standing } from './types';

// Group stage: round-robin fixtures + standings with FIFA tiebreakers.

/** Round-robin pairings for a 4-team group (each side plays 3). Returns [home, away]. */
export function generateFixtures(codes: string[]): [string, string][] {
  if (codes.length !== 4) throw new Error(`group needs exactly 4 teams, got ${codes.length}`);
  const [a, b, c, d] = codes as [string, string, string, string];
  return [
    [a, b],
    [c, d],
    [a, c],
    [d, b],
    [a, d],
    [b, c],
  ];
}

function blank(code: string): Standing {
  return { code, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, goalDiff: 0, points: 0 };
}

function applyResult(table: Map<string, Standing>, r: MatchResult): void {
  const h = table.get(r.home);
  const a = table.get(r.away);
  if (!h || !a) return; // ignore matches outside this table (used by head-to-head)
  h.played++;
  a.played++;
  h.goalsFor += r.homeGoals;
  h.goalsAgainst += r.awayGoals;
  a.goalsFor += r.awayGoals;
  a.goalsAgainst += r.homeGoals;
  if (r.homeGoals > r.awayGoals) {
    h.won++;
    a.lost++;
    h.points += 3;
  } else if (r.homeGoals < r.awayGoals) {
    a.won++;
    h.lost++;
    a.points += 3;
  } else {
    h.drawn++;
    a.drawn++;
    h.points++;
    a.points++;
  }
  h.goalDiff = h.goalsFor - h.goalsAgainst;
  a.goalDiff = a.goalsFor - a.goalsAgainst;
}

function buildTable(codes: string[], results: MatchResult[]): Map<string, Standing> {
  const table = new Map(codes.map((c) => [c, blank(c)]));
  for (const r of results) applyResult(table, r);
  return table;
}

/** Points -> goal difference -> goals for. */
function cmpOverall(x: Standing, y: Standing): number {
  return y.points - x.points || y.goalDiff - x.goalDiff || y.goalsFor - x.goalsFor;
}
function overallEqual(x: Standing, y: Standing): boolean {
  return x.points === y.points && x.goalDiff === y.goalDiff && x.goalsFor === y.goalsFor;
}

// Break ties among an exactly-level block using the mini-league of matches
// played between only those teams (FIFA rules), then a seeded draw of lots.
function resolveHeadToHead(block: Standing[], allResults: MatchResult[], rng: () => number): Standing[] {
  const codes = block.map((s) => s.code);
  const codeSet = new Set(codes);
  const mini = buildTable(
    codes,
    allResults.filter((r) => codeSet.has(r.home) && codeSet.has(r.away)),
  );
  const lot = new Map(block.map((s) => [s.code, rng()])); // stable seeded draw of lots
  return [...block].sort((x, y) => {
    const mx = mini.get(x.code)!;
    const my = mini.get(y.code)!;
    return cmpOverall(mx, my) || lot.get(x.code)! - lot.get(y.code)!;
  });
}

/** Final, fully-ordered group table. */
export function computeStandings(codes: string[], results: MatchResult[], rng: () => number): Standing[] {
  const rows = [...buildTable(codes, results).values()].sort(cmpOverall);
  const out: Standing[] = [];
  let i = 0;
  while (i < rows.length) {
    let j = i + 1;
    while (j < rows.length && overallEqual(rows[i]!, rows[j]!)) j++;
    const block = rows.slice(i, j);
    out.push(...(block.length > 1 ? resolveHeadToHead(block, results, rng) : block));
    i = j;
  }
  return out;
}
