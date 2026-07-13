import './styles.css';
import { NATIONS } from './nations';
import { runTournament, GROUPS, type TournamentResult } from './tournament';
import type { Tie } from './knockout';

// Browser front-end for the tournament engine: renders a full simulated World
// Cup (groups + knockout bracket) from a seed. Pure DOM, no framework. All
// strings come from our own constants, so innerHTML is safe here.

const nameOf = (code: string): string => NATIONS.find((n) => n.code === code)?.name ?? code;

function scoreText(t: Tie): string {
  const r = t.result;
  let s = `${r.homeGoals}–${r.awayGoals}`;
  if (r.penalties) s += ` <span class="tag">pens ${r.penalties.home}–${r.penalties.away}</span>`;
  else if (r.extraTime) s += ` <span class="tag">a.e.t.</span>`;
  return s;
}

function tieRow(t: Tie): string {
  const homeWin = t.winner === t.home;
  return `<div class="tie">
    <span class="team ${homeWin ? 'win' : ''}">${nameOf(t.home)}</span>
    <span class="score">${scoreText(t)}</span>
    <span class="team right ${homeWin ? '' : 'win'}">${nameOf(t.away)}</span>
  </div>`;
}

function groupsHtml(t: TournamentResult): string {
  return GROUPS.map((g) => {
    const rows = t.standings[g]!
      .map(
        (s, i) => `<tr class="${i < 2 ? 'qualified' : ''}">
          <td class="pos">${i + 1}</td>
          <td class="nm">${nameOf(s.code)}</td>
          <td>${s.played}</td><td>${s.won}</td><td>${s.drawn}</td><td>${s.lost}</td>
          <td>${s.goalDiff >= 0 ? '+' : ''}${s.goalDiff}</td>
          <td class="pts">${s.points}</td>
        </tr>`,
      )
      .join('');
    return `<div class="group">
      <h3>Group ${g}</h3>
      <table>
        <thead><tr><th></th><th></th><th>P</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>Pts</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
  }).join('');
}

function bracketHtml(t: TournamentResult): string {
  const k = t.knockout;
  const col = (title: string, ties: Tie[]) =>
    `<div class="round"><h4>${title}</h4>${ties.map(tieRow).join('')}</div>`;
  return (
    col('Round of 16', k.r16) +
    col('Quarterfinals', k.qf) +
    col('Semifinals', k.sf) +
    col('Third place', [k.thirdPlace]) +
    col('Final', [k.final])
  );
}

function render(seed: number): void {
  const t = runTournament(NATIONS, seed);
  const app = document.querySelector('#app')!;
  app.innerHTML = `
    <header>
      <h1>⚽ Goats League</h1>
      <p class="sub">World Cup — 32 fictional nations, simulated from a seed</p>
      <div class="controls">
        <label>Seed <input id="seed" type="number" value="${seed}" /></label>
        <button id="sim">Simulate</button>
        <button id="rand">Random</button>
      </div>
    </header>
    <section class="champion">
      <span class="trophy">\u{1F3C6}</span>
      <div>
        <strong>${nameOf(t.champion)}</strong> are World Champions
        <div class="podium">\u{1F948} ${nameOf(t.knockout.runnerUp)} · \u{1F949} ${nameOf(t.knockout.third)}</div>
      </div>
    </section>
    <h2>Group Stage</h2>
    <div class="groups">${groupsHtml(t)}</div>
    <h2>Knockout</h2>
    <div class="bracket">${bracketHtml(t)}</div>
    <footer>Original teams, no licensed IP · <a href="https://github.com/ats4321/goats-league">source on GitHub</a></footer>
  `;

  (document.querySelector('#sim') as HTMLButtonElement).onclick = () => {
    const v = Number((document.querySelector('#seed') as HTMLInputElement).value);
    render(Number.isFinite(v) ? v : 0);
  };
  (document.querySelector('#rand') as HTMLButtonElement).onclick = () =>
    render(Math.floor(Math.random() * 100000));
}

render(2026);
