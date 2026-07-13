# Goats League

A browser-based soccer simulation with a flagship **World Cup mode** — original
teams and players, no real-world licensed IP.

> Codename in the PRD: *Kickoff Live*. This repo is the **Goats League** project.

## What's in this repo right now

The PRD (`docs/PRD.md`) describes a multi-month effort: a 3D match engine
(Babylon.js + WASM physics), AI, presentation, and the tournament wrapper. Per
the PRD's own §9, the tournament layer is *"mostly a data/state-management
layer sitting on top of the core engine"* — so it's the tractable first slice
and the backbone everything else plugs into.

This slice is the **World Cup tournament engine**, in pure TypeScript with no
3D/render dependencies:

- **Seeded draw** — 32 fictional nations → 4 rating pots → 8 groups of 4.
- **Group stage** — round-robin fixtures, standings with full FIFA tiebreakers
  (points → goal difference → goals for → head-to-head mini-league → drawn lots).
- **Knockout bracket** — R16 → QF → SF → 3rd-place → Final, with the standard
  World Cup crossing, extra time, and penalty shootouts.
- **Deterministic** — a whole tournament is reproducible from one integer seed.

A rating-based match simulation (`src/match.ts`) stands in for the future 3D
match engine. It exposes the same `(home, away, rng) => MatchResult` signature,
so the real engine can drop in later without touching the tournament code.

## Run it

```bash
npm install
npm run demo          # simulate one full World Cup (default seed 2026)
npm run demo -- 7     # any seed
npm test              # unit tests (vitest)
npm run typecheck     # tsc --noEmit
```

## Layout

```
src/
  types.ts       data model (Nation, MatchResult, Standing)
  rng.ts         seeded PRNG + Poisson + shuffle
  nations.ts     32 fictional nations
  match.ts       stand-in match sim, extra time, shootout
  group.ts       fixtures + standings + tiebreakers
  knockout.ts    single-elim bracket
  tournament.ts  full-tournament orchestration
  demo.ts        printable end-to-end run
tests/           vitest suites per module
```

## IP note (from PRD §0)

Everything is **fictional** — invented nation names, codes, and ratings. No real
federation names, crests, flags, kits, or player likenesses. The data lives
behind a small interface (`src/nations.ts`), so a licensed or community dataset
can be swapped in later without engine changes.

## Roadmap

The tournament engine is milestone **M3** in the PRD. Still ahead:

- **M0/M1** — Babylon.js + physics spike, then the real match engine (ball
  physics, controls, player AI). This replaces `simulateMatch`.
- **M2** — presentation: cameras, replays, effects, audio, referee logic.
- **M4** — performance, accessibility, cross-browser QA.

Post-v1 stretch: quick match, career mode, online multiplayer, kit editor.
See `docs/PRD.md` for the full spec.

## License

MIT
