import type { BenchSide } from './arena';
import type { MatchRecord, Outcome } from './match';
import { emptyStats, type BehaviorStats } from './scrum';
import type { MarkName } from './spoof-types';

/**
 * Your team's stats (#89): running totals over every match it plays, and a
 * log of its latest matches. Plain data, saved with the team by
 * `src/storage/`, and worked out here without touching the browser.
 *
 * Outcomes only (Decision 7): no skills, comps or pawn subtypes. Each spoof's
 * behavior stats are summed for later, but no screen shows them (design
 * notes, Stats).
 *
 * Averages (points per match, points per scrum, +/− per scrum) aren't saved:
 * they're worked out from these totals when shown.
 */

/** Your team plays home in every match (Decision 4), so its side of a match record is home. */
const YOURS: BenchSide = 'home';
const THEIRS: BenchSide = 'visitor';

/** How many matches the log keeps (the owner, #88). Older ones still count in the totals. */
export const LOG_LENGTH = 20;

/** A match's result for your team. A forfeit (#90) is a loss you walked away from. */
export type Result = Outcome | 'forfeited';

/** Wins, losses, ties and forfeits. */
export interface Results {
  readonly won: number;
  readonly lost: number;
  readonly tied: number;
  /** Matches left unfinished (#90). They count as losses in a record. */
  readonly forfeited: number;
}

/** A spoof's totals over every match it was on the team for. */
export interface SpoofTotals {
  /** Matches it played at least one scrum in. */
  readonly matches: number;
  readonly scrums: number;
  readonly points: number;
  /** For each scrum it played, its team's points minus the opponent's, summed. */
  readonly plusMinus: number;
  /** Summed over its scrums. Saved for later, never shown. */
  readonly behavior: BehaviorStats;
  /**
   * The name and mark it had in its latest match (#106), so a spoof that has
   * left the team can still be shown (#100). Missing for totals saved before.
   */
  readonly name?: string;
  readonly mark?: MarkName;
  /** Set when it left the team (#100): replaced, or retired with it on a re-draft (#111). */
  readonly retired?: Retirement;
}

/** When a spoof retired (#100). */
export interface Retirement {
  /** The day, as `YYYY-MM-DD`. */
  readonly date: string;
  /**
   * Its place among the team's retirements, from 1: the higher, the more
   * recent. A day alone can't order two retirements on the same day.
   */
  readonly order: number;
}

/** One match in the log. */
export interface LoggedMatch {
  /** The day it was played, as `YYYY-MM-DD`. */
  readonly date: string;
  /** The local time it was played, as `HH:MM` (#95). Missing for a match logged before it. */
  readonly time?: string;
  readonly opponent: { readonly name: string; readonly logo: string };
  readonly result: Result;
  /** The final score, or the score so far for a forfeit. */
  readonly score: { readonly yours: number; readonly theirs: number };
  readonly scoreByScrum: { readonly yours: readonly number[]; readonly theirs: readonly number[] };
  /** Your spoofs, with their names as they were that day, and their points by scrum (null: sat out). */
  readonly spoofs: readonly {
    readonly id: string;
    readonly name: string;
    readonly pointsByScrum: readonly (number | null)[];
  }[];
}

export interface TeamStats {
  /** The day the team was created, as `YYYY-MM-DD`, or null for a team saved before #89. */
  readonly joined: string | null;
  readonly results: Results;
  /** Points scored in finished matches. Forfeits don't count (#88). */
  readonly points: number;
  /** The highest score in a finished match, or null before the first. */
  readonly best: number | null;
  /** Your record against each opponent, by its name. */
  readonly opponents: Readonly<Record<string, Results>>;
  /** Each spoof's totals, by its id, so a renamed spoof keeps its line. */
  readonly spoofs: Readonly<Record<string, SpoofTotals>>;
  /** The latest matches, newest first, at most `LOG_LENGTH`. */
  readonly log: readonly LoggedMatch[];
}

export function noResults(): Results {
  return { won: 0, lost: 0, tied: 0, forfeited: 0 };
}

/** A new team's stats: no matches yet. */
export function emptyTeamStats(joined: string | null): TeamStats {
  return {
    joined,
    results: noResults(),
    points: 0,
    best: null,
    opponents: {},
    spoofs: {},
    log: [],
  };
}

/** Matches finished, not forfeited: the ones points per match and best score count. */
export function finishedMatches(results: Results): number {
  return results.won + results.lost + results.tied;
}

/** Every match played, forfeits included. */
export function matchesPlayed(results: Results): number {
  return finishedMatches(results) + results.forfeited;
}

function withResult(results: Results, result: Result): Results {
  return { ...results, [result]: results[result] + 1 };
}

function addBehavior(a: BehaviorStats, b: BehaviorStats): BehaviorStats {
  const sum = emptyStats();
  for (const key of Object.keys(sum) as (keyof BehaviorStats)[]) sum[key] = a[key] + b[key];
  return sum;
}

/**
 * The stats with one more match added: a finished one, or with `forfeit`, one
 * left unfinished (#90), whose record holds the scrums played so far. The log
 * keeps the newest `LOG_LENGTH` matches.
 */
export function addMatch(
  stats: TeamStats,
  record: MatchRecord,
  date: string,
  { forfeit = false, time }: { forfeit?: boolean; time?: string } = {},
): TeamStats {
  const result: Result = forfeit ? 'forfeited' : record.result;
  const opponent = record.teams[THEIRS];
  const byScrum = record.scoreByScrum;
  const yours = record.score[YOURS];

  const spoofs = { ...stats.spoofs };
  for (const line of record.spoofs) {
    if (line.team !== YOURS || line.scrumsPlayed === 0) continue;
    let plusMinus = 0;
    line.pointsByScrum.forEach((points, i) => {
      if (points !== null) plusMinus += (byScrum[YOURS][i] ?? 0) - (byScrum[THEIRS][i] ?? 0);
    });
    const before = spoofs[line.id] ?? {
      matches: 0,
      scrums: 0,
      points: 0,
      plusMinus: 0,
      behavior: emptyStats(),
    };
    const mark = line.mark ?? before.mark;
    spoofs[line.id] = {
      matches: before.matches + 1,
      scrums: before.scrums + line.scrumsPlayed,
      points: before.points + line.points,
      plusMinus: before.plusMinus + plusMinus,
      behavior: addBehavior(before.behavior, line.stats),
      name: line.name,
      ...(mark === undefined ? {} : { mark }),
    };
  }

  const logged: LoggedMatch = {
    date,
    ...(time === undefined ? {} : { time }),
    opponent: { name: opponent, logo: record.logos[THEIRS] },
    result,
    score: { yours, theirs: record.score[THEIRS] },
    scoreByScrum: { yours: byScrum[YOURS], theirs: byScrum[THEIRS] },
    spoofs: record.spoofs
      .filter((s) => s.team === YOURS)
      .map((s) => ({ id: s.id, name: s.name, pointsByScrum: s.pointsByScrum })),
  };

  return {
    joined: stats.joined,
    results: withResult(stats.results, result),
    points: forfeit ? stats.points : stats.points + yours,
    best: forfeit || (stats.best !== null && stats.best >= yours) ? stats.best : yours,
    opponents: {
      ...stats.opponents,
      [opponent]: withResult(stats.opponents[opponent] ?? noResults(), result),
    },
    spoofs,
    log: [logged, ...stats.log].slice(0, LOG_LENGTH),
  };
}

/** The spoof as it was when it left: its id, name and mark. */
export interface Leaving {
  readonly id: string;
  readonly name: string;
  readonly mark: MarkName;
}

/**
 * The stats with these spoofs retired on `date` (#100): each keeps its
 * totals, with its name and mark as it left. A spoof replaced retires alone;
 * a re-draft (#111) retires the whole team at once. They're listed in the
 * order given, so the first is ordered as the most recent. A spoof with no
 * totals never played, so it has nothing to keep and is left out, as is one
 * already retired.
 */
export function retireSpoofs(
  stats: TeamStats,
  leaving: readonly Leaving[],
  date: string,
): TeamStats {
  const spoofs = { ...stats.spoofs };
  let order = Math.max(0, ...Object.values(spoofs).map((t) => t.retired?.order ?? 0));
  for (const spoof of [...leaving].reverse()) {
    const totals = spoofs[spoof.id];
    if (!totals || totals.retired) continue;
    order += 1;
    spoofs[spoof.id] = { ...totals, name: spoof.name, mark: spoof.mark, retired: { date, order } };
  }
  return { ...stats, spoofs };
}

/** A retired spoof's line on the Stats tab (#100). */
export interface RetiredSpoof {
  readonly id: string;
  readonly name: string;
  readonly mark: MarkName;
  readonly totals: SpoofTotals;
  /** Null for a spoof that left before retirements were saved. */
  readonly retired: Retirement | null;
}

/** The name a retired spoof shows when its totals have none and the log doesn't hold it. */
export const RETIRED_NAME = 'Retired spoof';
/** The mark a retired spoof shows when its totals have none. */
export const RETIRED_MARK: MarkName = 'dot';

/**
 * Your retired spoofs (#100): every spoof with totals that isn't on the team
 * now, most recently retired first. One that left before retirements were
 * saved (#110's swaps in development) comes last. Its name, if its totals
 * have none (saved before #106), is its newest in the log, or
 * `RETIRED_NAME`; its mark, `RETIRED_MARK`.
 */
export function retiredSpoofs(
  stats: TeamStats,
  team: { readonly spoofs: readonly { readonly id: string }[] },
): RetiredSpoof[] {
  const onTeam = new Set(team.spoofs.map((s) => s.id));
  const retired: RetiredSpoof[] = [];
  for (const [id, totals] of Object.entries(stats.spoofs)) {
    if (onTeam.has(id)) continue;
    const logged = stats.log.flatMap((m) => m.spoofs).find((s) => s.id === id);
    retired.push({
      id,
      name: totals.name ?? logged?.name ?? RETIRED_NAME,
      mark: totals.mark ?? RETIRED_MARK,
      totals,
      retired: totals.retired ?? null,
    });
  }
  // Stable, so those with no retirement keep their saved order.
  return retired.sort((a, b) => (b.retired?.order ?? 0) - (a.retired?.order ?? 0));
}

/**
 * A re-draft's fresh start (#111): the team's spoofs retire on `date`,
 * keeping their lines with the spoofs retired before, and everything else
 * starts over, except the day the team joined.
 */
export function restartStats(
  stats: TeamStats,
  leaving: readonly Leaving[],
  date: string,
): TeamStats {
  return { ...emptyTeamStats(stats.joined), spoofs: retireSpoofs(stats, leaving, date).spoofs };
}
