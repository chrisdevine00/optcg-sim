/**
 * History's rows (M8 WP6, learning-ui §9): one per saved game, from its summary and its stored
 * review. Pure: sorting, filtering and the words a row says.
 */
import type { ReviewFlag } from '@optcg/ai';
import {
  ANALYSIS_VERSION,
  collect,
  isUnfinished,
  otherSide,
  playerWord,
  severityCounts,
} from '../play/review/model.ts';
import type { GameMeta, GameSummary, StoredReview } from '../store/types.ts';

export interface Row {
  id: string;
  meta: GameSummary['meta'];
  review: StoredReview | undefined;
  /** Why the game was found read-only when it was last opened, if it was. */
  stale: string | undefined;
}

const RESULT_WORDS = { won: 'Won against', lost: 'Lost to', draw: 'Draw with' } as const;

/** "Lost to Kaido": the result and the Leader on the other side. */
export const resultWords = (m: GameMeta): string =>
  `${isUnfinished(m) ? 'Unfinished against' : RESULT_WORDS[m.result]} ${m.opponentLeader || otherSide(m)}`;

/** "Lost", in one word, for My games. */
export const RESULT_WORD = (m: GameMeta): 'Won' | 'Lost' | 'Draw' | 'Unfinished' =>
  isUnfinished(m)
    ? 'Unfinished'
    : m.result === 'won'
      ? 'Won'
      : m.result === 'lost'
        ? 'Lost'
        : 'Draw';

/** "Today", "Yesterday", "Dec 24", and the year when it is another one. */
export function dayWords(t: number, now: number): string {
  const day = (x: number) => new Date(x).setHours(0, 0, 0, 0);
  const ago = Math.round((day(now) - day(t)) / 86_400_000);
  if (ago === 0) return 'Today';
  if (ago === 1) return 'Yesterday';
  const other = new Date(t).getFullYear() !== new Date(now).getFullYear();
  return new Date(t).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    ...(other ? { year: 'numeric' } : {}),
  });
}

/** "Against Linlin", or "Against Sam, Linlin" for a friend, and "Franky, 8 turns, Today". */
export const gameLine = (m: GameMeta, now: number): { against: string; facts: string } => ({
  against: `Against ${[m.mode === 'friend' && m.opponentName, m.opponentLeader].filter(Boolean).join(', ') || otherSide(m)}`,
  facts: [
    m.deckName || m.myLeader,
    `${m.turns} ${m.turns === 1 ? 'turn' : 'turns'}`,
    dayWords(m.endedAt, now),
  ]
    .filter(Boolean)
    .join(', '),
});

/** The severe flags are the turning points; "Clean game" is said only of a game with no flag at all. */
export function turningPoints(r: Row): string {
  if (incomplete(r)) return 'Not analyzed yet';
  const n = severeCount(r);
  if (n > 0) return `${n} turning ${n === 1 ? 'point' : 'points'}`;
  return flagsOf(r).length > 0 ? 'No turning point' : 'Clean game';
}

/** The reviewed seat's flags in a stored review. */
export function flagsOf(r: Row): ReviewFlag[] {
  if (!r.review) return [];
  return collect(Object.values(r.review.results), [], r.meta.me).flags;
}

/** True when the analysis did not finish (or is from an older analysis): "Analysis incomplete · Resume". */
export const incomplete = (r: Row): boolean =>
  !r.review || r.review.status !== 'complete' || r.review.analysisVersion !== ANALYSIS_VERSION;

export const severeCount = (r: Row): number =>
  flagsOf(r).filter((f) => f.severity === 'severe').length;

export function formatDate(t: number, timeZone?: string): string {
  return new Date(t).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...(timeZone ? { timeZone } : {}),
  });
}

/** "Practised: 1 solved, 1 not yet" for the flags of a game that were practised; '' when none. */
export function practisedText(r: Row): string {
  const p = Object.values(r.review?.practised ?? {});
  const solved = p.filter((x) => x === 'solved').length;
  const not = p.length - solved;
  if (p.length === 0) return '';
  return `Practiced: ${[solved ? `${solved} solved` : '', not ? `${not} not yet` : ''].filter(Boolean).join(', ')}`;
}

export const flagsText = (r: Row): string =>
  incomplete(r) && !r.review ? 'Not analyzed' : severityCounts(flagsOf(r));

/**
 * "Lost to Kaido, Pirate, 28 October 2026, 13 turns, 1 severe flag. Review." For a game with a friend
 * "vs Sam" takes the place of the tier.
 */
export function rowLabel(r: Row, timeZone?: string): string {
  const flags = flagsOf(r);
  const severe = flags.filter((f) => f.severity === 'severe').length;
  const tail = !r.review
    ? 'not analyzed'
    : severe > 0
      ? `${severe} severe ${severe === 1 ? 'flag' : 'flags'}`
      : flags.length > 0
        ? `${flags.length} ${flags.length === 1 ? 'flag' : 'flags'}`
        : 'no flags';
  return `${resultWords(r.meta)}, ${playerWord(r.meta)}, ${formatDate(r.meta.endedAt, timeZone)}, ${r.meta.turns} ${r.meta.turns === 1 ? 'turn' : 'turns'}, ${tail}. Review.`;
}

export interface Filters {
  result: 'all' | 'won' | 'lost' | 'draw';
  opponent: string;
  severe: boolean;
  sort: 'date' | 'severe';
}

export const NO_FILTERS: Filters = { result: 'all', opponent: 'all', severe: false, sort: 'date' };

export function visibleRows(rows: readonly Row[], f: Filters): Row[] {
  const out = rows.filter(
    (r) =>
      (f.result === 'all' || (r.meta.result === f.result && !isUnfinished(r.meta))) &&
      (f.opponent === 'all' || r.meta.opponentLeader === f.opponent) &&
      (!f.severe || severeCount(r) > 0),
  );
  return out.sort((a, b) =>
    f.sort === 'severe'
      ? severeCount(b) - severeCount(a) || b.meta.endedAt - a.meta.endedAt
      : b.meta.endedAt - a.meta.endedAt,
  );
}
