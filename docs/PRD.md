# Product Requirements Document
## Project Codename: "Kickoff Live" — Browser-Based Soccer Simulation with World Cup Mode

**Version:** 1.0
**Status:** Draft for planning
**Author:** Product/Eng Planning Doc

---

## 0. Important Scoping Note (read first)

This PRD specs an **original soccer game** inspired by the genre EA Sports FC/FIFA occupies — not a clone that reuses FIFA's name, UI, real player likenesses, real team crests/kits, or licensed league branding. Those are protected trademarks and licensed IP (player unions, leagues, federations all license out likeness rights). Building an "exact replica" using real names/logos would be a legal minefield regardless of engine choice.

What you *can* legitimately build:
- A fully custom soccer sim with **fictional teams and players** (like early Sensible Soccer, Sega's early soccer titles, or how Football Manager handles unlicensed leagues — generated names).
- A **World Cup–style international tournament mode** using fictional countries/nations, or real country names playing under generic kits (real country names/flags are generally lower-risk than club branding, but real federation logos and official emblems are still protected).
- An architecture flexible enough that if you ever licensed real data (there are open community stat databases, or paid licensing), you could swap in assets later.

Everything below assumes this framing.

---

## 1. Product Overview

### 1.1 Vision
A browser-playable, no-install 3D soccer simulation with arcade-to-sim controls, a full match engine (physics, AI, animations, commentary, effects), and a single-elimination/group-stage **World Cup mode** as the flagship single-player experience.

### 1.2 Goals
- Deliver console-quality *feel* (ball physics, player responsiveness, camera work) inside a browser tab, no plugins.
- Ship a complete match loop: kickoff → live play → fouls/cards → stoppage → full-time → post-match stats.
- Ship a World Cup mode: qualify or select from 32 fictional nations → group stage → knockout bracket → final.
- Support keyboard + gamepad input, with responsive controls (<100ms input-to-action).
- Run at a stable 60fps on mid-range laptops/desktops in Chrome/Firefox/Edge/Safari.

### 1.3 Non-Goals (v1)
- Real player likenesses, real team/league licensing, voice-acted real commentator names.
- Mobile touch controls (stretch goal, not v1).
- Full career/manager mode depth (transfers, contracts) — v1 is match + tournament only.
- Cross-platform native ports.

---

## 2. Target Platform & Tech Stack

### 2.1 Why not Unreal Engine
Unreal doesn't compile to run natively client-side in a browser anymore (WebGL export was removed after UE4.24). The only browser path with modern UE is **Pixel Streaming** — a cloud GPU instance renders every frame and streams it as video to the browser, like a game-streaming service. That means:
- Real infrastructure cost per concurrent player (GPU-hours), not a static site.
- Added input latency from network round-trip.
- Massively higher hosting complexity for a project like this.

**Recommendation:** Skip Unreal for v1. Only revisit it if you later want console/PC-native ports (UE or Unity would make sense there) or you're prepared to run and pay for a streaming backend.

### 2.2 Recommended Stack

| Layer | Choice | Why |
|---|---|---|
| Renderer | **Babylon.js** (or Three.js) with WebGPU fallback to WebGL2 | Mature 3D engines built for the browser; Babylon has stronger built-in physics/animation tooling out of the box |
| Physics | **Havok** (Babylon's built-in physics, via WASM) or Rapier (Rust/WASM) | Deterministic-enough ball/player collision at 60fps |
| Animation | Skeletal animation via glTF + animation blending/state machines | Standard pipeline, exports from Blender/Mixamo-style rigs |
| Networking (later) | WebRTC (P2P for 1v1) or WebSockets + authoritative server (for online modes) | Not required for v1 single-player World Cup mode |
| Audio | Web Audio API, spatial audio for crowd/ball impacts | Needed for stadium atmosphere |
| UI/Menus | React (or vanilla) overlay on top of the canvas | Cleanest way to build tournament brackets, squad screens |
| Build | Vite + TypeScript | Fast iteration, type safety across a large codebase |
| Asset pipeline | Blender → glTF export, Draco/meshopt compression | Keeps load times reasonable in-browser |

### 2.3 Performance Budget (v1 target)
- Initial load: <8s on broadband to interactive main menu.
- In-match: 60fps target, 30fps floor on mid-range GPUs.
- Total downloaded assets for a match: <150MB (streamed/lazy-loaded per stadium/team).

---

## 3. Core Gameplay Systems

### 3.1 Match Engine
- **Ball physics:** mass, spin (Magnus effect for curved shots/free kicks), surface friction (grass vs. wet pitch modifier).
- **Player movement:** acceleration/deceleration curves per player attribute (pace, agility), momentum-based turning (no instant 180s at top speed).
- **Controls scheme:**
  - Movement: WASD / left stick
  - Pass: one button, short/lofted based on hold duration
  - Shoot: one button, power bar on hold
  - Sprint: modifier key/trigger
  - Skill moves: directional input combos (stretch goal for v1.1)
  - Switch player: auto + manual (nearest-to-ball heuristic)
- **Fouls & set pieces:** tackle timing windows, foul detection radius, resulting free kicks/penalties/corners/throw-ins with dedicated mini-engines (wall physics for free kicks, penalty aim+power minigame).
- **Referee AI:** card thresholds (yellow/red), advantage rule, offside detection (line-based, using player positions at pass-release frame).

### 3.2 Player AI (teammates & opponents)
- Formation-based positioning (4-4-2, 4-3-3, etc.) with dynamic role adjustment based on ball position.
- Off-ball movement: runs into space, pressing triggers, defensive line management (offside trap behavior).
- Difficulty tiers: adjust AI reaction time, decision quality, and physical attribute scaling (not just "aim-bot" harder AI).

### 3.3 Camera System
- Broadcast camera (default, dynamic follow + zoom on key moments)
- Replay system: last 10s buffer, slow-mo replays on goals/fouls, multiple camera angles.

### 3.4 Visual Effects & Presentation
- Grass shader with mow-pattern stripes, wear-and-tear (worn patches near goal, center circle).
- Weather system: clear/rain/overcast affecting lighting and ball behavior (wet pitch = more skidding).
- Player sweat/breath (cold matches) shader details for late-game realism.
- Crowd: instanced/animated crowd sprites or low-poly meshes with GPU instancing (tens of thousands of "fans" cheaply).
- Dynamic lighting: day/night match settings, floodlights for night matches, lens flare on broadcast camera.
- Particle effects: turf kick-up on tackles/sprints, net physics (cloth-simulated goal net), confetti/pyro for tournament final.
- Post-processing: bloom, depth-of-field on replays, motion blur (subtle), color grading per "broadcast package" theme.

### 3.5 Audio
- Dynamic crowd volume/reaction tied to match events (near-miss gasp, goal roar, boos).
- Procedural/templated commentary system (banked phrase clips or text-to-speech assembled from event tags — avoid impersonating real commentators).
- Stadium ambience per venue, chants tied to fictional team identities.
- UI sound design for menus or tournament bracket reveals.

---

## 4. World Cup Mode (Flagship Feature)

### 4.1 Structure
- 32 fictional (or user-customizable) national teams.
- **Group Stage:** 8 groups of 4, round-robin, top 2 advance (standard points/goal-difference/head-to-head tiebreakers).
- **Knockout Stage:** Round of 16 → Quarterfinals → Semifinals → 3rd Place Match → Final.
- Extra time + penalty shootout engine for knockout draws.

### 4.2 Player Experience
- **Team select screen:** browse 32 nations, view fictional squad/ratings, kits, stadium.
- **Tournament hub:** interactive bracket UI, standings tables, fixture list with dates/kickoff times.
- **Match day flow:** pre-match lineup screen → tunnel walkout cutscene → kickoff → live match → full-time stats → post-match highlights reel → advance to next fixture.
- **Trophy ceremony:** cutscene sequence for the final (confetti, trophy lift, credits roll).

### 4.3 Difficulty & Replayability
- Adjustable AI difficulty per tournament.
- Randomized seeding option vs. "realistic" seeding by fictional team rating.
- Injury/suspension system affecting knockout rounds (cards carried over, injuries forcing substitutions).

### 4.4 Data Model (high-level)
```
Tournament
 ├─ Nations[] (32)
 │   ├─ Squad[] (23 players: name, position, attributes, rating)
 │   ├─ Kit (home/away)
 │   └─ Stadium (home venue, if hosting)
 ├─ Groups[8] → Fixtures[] → Results[]
 ├─ KnockoutBracket (tree structure, round → matchups → winners propagate up)
 └─ PlayerStats (tournament top scorer, assists, cards, MVP tracking)
```

---

## 5. Additional Modes (Post-v1 / Stretch)
- Quick Match (single exhibition game, any two teams)
- Career/Manager mode (transfers, training, multi-season)
- Online multiplayer (1v1 or co-op vs. AI)
- Skill-move training/tutorial mode
- Custom team/kit editor (user-generated content)

---

## 6. Non-Functional Requirements
- **Browser support:** latest 2 versions of Chrome, Firefox, Edge, Safari (WebGL2 minimum, WebGPU where available).
- **Accessibility:** colorblind-safe UI palettes, remappable controls, subtitle/caption option for commentary.
- **Save data:** tournament progress persisted via IndexedDB (local) with optional account sync later.
- **Telemetry:** anonymized performance/crash telemetry to catch frame-rate regressions across hardware.

---

## 7. Milestones (Suggested)

| Phase | Deliverable | Rough Effort |
|---|---|---|
| M0 | Tech spike: Babylon.js + physics prototype, one player controllable on a pitch | 2–4 weeks |
| M1 | Core match engine: passing, shooting, AI teammates/opponents, fouls, one stadium | 8–12 weeks |
| M2 | Full match presentation: cameras, replays, effects, audio, referee logic | 6–8 weeks |
| M3 | World Cup mode: group stage, knockout bracket, tournament UI | 6–8 weeks |
| M4 | Polish pass: performance optimization, accessibility, cross-browser QA | 4 weeks |

*(Timelines assume a small team of 2–4; solo dev should expect 2–3x longer.)*

---

## 8. Open Questions
- Fictional teams: procedurally generated names/attributes, or hand-authored roster of 32 nations?
- Art style: photorealistic (expensive, longer asset pipeline) vs. stylized/low-poly (faster to build, still looks great — see how *Sociable Soccer* or *Ultimate Rivals* lean stylized)?
- Multiplayer: is online play a v1 requirement or explicitly deferred?
- Will you self-author 3D player models/animations, or use marketplace assets (Mixamo, Sketchfab CC-licensed, etc.) to start faster?

---

## 9. Summary Recommendation
Skip Unreal/Pixel Streaming for v1 — build on **Babylon.js + WASM physics** for a true client-side browser game with no server rendering cost. Focus first on nailing the core match-engine feel (ball physics + responsive controls) before layering presentation effects, since that's what makes or breaks a soccer game's fun factor. The World Cup mode is mostly a data/state-management layer (brackets, standings, fixtures) sitting on top of that core engine — build the engine first, then the tournament wrapper.
