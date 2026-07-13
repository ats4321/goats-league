// Core data model for the Goats League tournament engine.
// All types are framework-agnostic (no DOM / render deps) so the 3D match
// engine described in the PRD can later replace `simulateMatch` without
// touching the tournament layer.

/** A fictional national team. Real names/crests are intentionally avoided (see README §IP). */
export interface Nation {
  /** Unique 3-letter code, e.g. "AZU". */
  code: string;
  /** Fictional country name. */
  name: string;
  /** Overall strength, ~70-90. Drives the stand-in match simulation. */
  rating: number;
}

/** Outcome of a single match. Penalties/extraTime/winner only set for knockout ties. */
export interface MatchResult {
  home: string; // nation code
  away: string; // nation code
  homeGoals: number;
  awayGoals: number;
  extraTime?: boolean;
  penalties?: { home: number; away: number };
  /** Decided side of a knockout tie (never set for group matches). */
  winner?: string;
}

/** A row in a group table. */
export interface Standing {
  code: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDiff: number;
  points: number;
}
