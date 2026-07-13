import { NATIONS } from './nations';
import { runTournament, GROUPS } from './tournament';
import type { Tie } from './knockout';

// Runs one full World Cup and prints a readable summary.
// Usage: npm run demo -- [seed]

const seed = Number(process.argv[2] ?? 2026);
const t = runTournament(NATIONS, seed);
const name = (code: string) => NATIONS.find((n) => n.code === code)?.name ?? code;

const score = (tie: Tie): string => {
  const r = tie.result;
  let s = `${r.homeGoals}-${r.awayGoals}`;
  if (r.penalties) s += ` (pens ${r.penalties.home}-${r.penalties.away})`;
  else if (r.extraTime) s += ' (a.e.t.)';
  return s;
};
const line = (tie: Tie) =>
  `    ${name(tie.home)} ${score(tie)} ${name(tie.away)}  →  ${name(tie.winner)}`;

console.log(`\n⚽  GOATS LEAGUE — World Cup (seed ${seed})\n`);

console.log('GROUP STAGE');
for (const g of GROUPS) {
  console.log(`  Group ${g}`);
  for (const s of t.standings[g]!) {
    console.log(
      `    ${name(s.code).padEnd(10)} ${s.points}pts  ` +
        `${s.won}-${s.drawn}-${s.lost}  GD ${s.goalDiff >= 0 ? '+' : ''}${s.goalDiff}`,
    );
  }
}

console.log('\nROUND OF 16');
t.knockout.r16.forEach((tie) => console.log(line(tie)));
console.log('\nQUARTERFINALS');
t.knockout.qf.forEach((tie) => console.log(line(tie)));
console.log('\nSEMIFINALS');
t.knockout.sf.forEach((tie) => console.log(line(tie)));
console.log('\nTHIRD PLACE');
console.log(line(t.knockout.thirdPlace));
console.log('\nFINAL');
console.log(line(t.knockout.final));

console.log(`\n🏆  CHAMPIONS: ${name(t.champion)}`);
console.log(`🥈  Runner-up: ${name(t.knockout.runnerUp)}`);
console.log(`🥉  Third:     ${name(t.knockout.third)}\n`);
