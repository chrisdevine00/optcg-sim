/**
 * Watch mode (owner, 2026-12-05: "a mode where I can watch the AI play Franky against a deck to see
 * what it would do so we can refine logic and the decks together"). The AI plays both seats; the
 * page shows each decision with its reason, and the moves the owner flags go out as notes or as a
 * game file that rebuilds the exact position. Pure: the route and its tests share it.
 */
import type { AiTier, Explanation } from '@optcg/ai';
import type { Action, PlayerId } from '@optcg/engine';
import type { SessionRecord } from '../session/index.ts';

export const WATCH_TIERS: readonly AiTier[] = ['rookie', 'pirate', 'warlord'];
export const tierWord = (t: AiTier): string => t[0]!.toUpperCase() + t.slice(1);

export interface WatchChoice {
  /** Side A's deck (shown at the bottom) and side B's. */
  a: string;
  b: string;
  tierA: AiTier;
  tierB: AiTier;
  /** Who goes first: side A, side B, or the game's own roll. */
  first: 'a' | 'b' | 'roll';
  /** Absent: a new seed each game. */
  seed?: number;
  /**
   * The search's effort by count, not by time: the same seed plays the same game on any machine,
   * and the AI is the one the batch tests run. Off: the effort the app gives it in a game.
   */
  repeatable: boolean;
}

const isTier = (t: string | null): t is AiTier =>
  t !== null && (WATCH_TIERS as readonly string[]).includes(t);

/** The choice an address describes (`/watch?a=…&b=…&ta=pirate&tb=warlord&first=a&seed=7`). */
export function choiceFromQuery(
  search: string,
  fallback: { a: string; b: string },
  known: (id: string) => boolean,
): WatchChoice & { start: boolean } {
  const q = new URLSearchParams(search);
  const deck = (k: string, d: string) => {
    const v = q.get(k);
    return v && known(v) ? v : d;
  };
  const seed = q.get('seed');
  const first = q.get('first');
  return {
    a: deck('a', fallback.a),
    b: deck('b', fallback.b),
    tierA: isTier(q.get('ta')) ? (q.get('ta') as AiTier) : 'pirate',
    tierB: isTier(q.get('tb')) ? (q.get('tb') as AiTier) : 'pirate',
    first: first === 'a' || first === 'b' ? first : 'roll',
    ...(seed && /^\d+$/.test(seed) ? { seed: Number(seed) } : {}),
    repeatable: q.get('timed') !== '1',
    start: q.get('start') === '1',
  };
}

/** The address that sets up this choice again (with the seed a game was played on, if given). */
export function queryOf(c: WatchChoice, seed?: number): string {
  const q = new URLSearchParams({ a: c.a, b: c.b, ta: c.tierA, tb: c.tierB });
  if (c.first !== 'roll') q.set('first', c.first);
  const s = seed ?? c.seed;
  if (s !== undefined) q.set('seed', String(s));
  if (!c.repeatable) q.set('timed', '1');
  return `?${q.toString()}`;
}

/** Both sides' names on the board: the Leaders' names, with A and B when they are the same. */
export function sideNames(leaderA: string, leaderB: string): Record<PlayerId, string> {
  return leaderA === leaderB
    ? { p1: `${leaderA} (A)`, p2: `${leaderB} (B)` }
    : { p1: leaderA, p2: leaderB };
}

/** A decision as the panel and the notes show it. */
export interface DecisionRow {
  /** The action index it was applied at, and its move's log index. */
  index: number;
  move: number;
  seat: PlayerId;
  turn: number;
  kind: string;
  /** The move in words, from the log ("Played Zambai."). */
  text: string;
  explanation: Explanation | null;
  options: number;
  ms: number;
  rollouts?: number;
  planned?: boolean;
  action: Action;
}

export interface Flag {
  /** The decision's action index. */
  index: number;
  note: string;
}

export interface WatchHeader {
  names: Record<PlayerId, string>;
  decks: Record<PlayerId, { id: string; title: string }>;
  tiers: Record<PlayerId, AiTier>;
  seed: number;
  repeatable: boolean;
  /** Who went first, once known. */
  first: PlayerId | null;
  /** "Spandam won on turn 9", or "In progress, turn 4". */
  status: string;
  /** The address that sets this game up again. */
  url: string;
}

const why = (e: Explanation | null) => (e ? e.claim : 'no reason given');

/**
 * The flagged moves as text to paste into a conversation: enough to find each one again (the
 * seed, the decks and the action index) and what the AI said, and the owner's note.
 */
export function notesText(
  h: WatchHeader,
  rows: readonly DecisionRow[],
  flags: readonly Flag[],
): string {
  const side = (p: PlayerId) =>
    `${h.names[p]}: ${h.decks[p].title} (${h.decks[p].id}), ${tierWord(h.tiers[p])}`;
  const out = [
    '# Watch notes',
    '',
    `- ${side('p1')}`,
    `- ${side('p2')}`,
    `- Seed ${h.seed}${h.repeatable ? ' (repeatable: the same seed plays the same game)' : ' (timed search: the seed fixes the shuffle only)'}${h.first ? `, ${h.names[h.first]} went first` : ''}`,
    `- ${h.status}`,
    `- Set up again: ${h.url}`,
    '',
  ];
  const byIndex = new Map(rows.map((r) => [r.index, r] as const));
  const flagged = [...flags].sort((x, y) => x.index - y.index);
  if (!flagged.length) out.push('No moves flagged.');
  else out.push(`## Flagged moves (${flagged.length})`, '');
  flagged.forEach((f, i) => {
    const r = byIndex.get(f.index);
    if (!r) return;
    out.push(
      `${i + 1}. Turn ${r.turn}, ${h.names[r.seat]}, action ${r.index}: ${r.text || r.kind}`,
      `   - The AI's reason: ${why(r.explanation)}`,
      ...(r.explanation?.evidence.length
        ? [`   - Its evidence: ${r.explanation.evidence.map((e) => e.text).join(' ')}`]
        : []),
      `   - It had ${r.options} legal ${r.options === 1 ? 'answer' : 'answers'}${r.rollouts ? `, ${r.rollouts} rollouts` : ''}${r.planned ? ', from its turn plan' : ''}`,
      `   - Note: ${f.note.trim() || '(none)'}`,
    );
  });
  return out.join('\n');
}

/** The game file: the record rebuilds every position; the decisions and flags say what was asked. */
export interface WatchFile {
  kind: 'optcg-sim.watch';
  version: 1;
  header: WatchHeader;
  flags: Flag[];
  decisions: {
    index: number;
    seat: PlayerId;
    turn: number;
    kind: string;
    text: string;
    claim: string;
    options: number;
    rollouts?: number;
    planned?: boolean;
    action: Action;
  }[];
  record: SessionRecord;
}

export function watchFile(
  h: WatchHeader,
  rows: readonly DecisionRow[],
  flags: readonly Flag[],
  record: SessionRecord,
): WatchFile {
  return {
    kind: 'optcg-sim.watch',
    version: 1,
    header: h,
    flags: [...flags].sort((x, y) => x.index - y.index),
    decisions: rows.map((r) => ({
      index: r.index,
      seat: r.seat,
      turn: r.turn,
      kind: r.kind,
      text: r.text,
      claim: why(r.explanation),
      options: r.options,
      ...(r.rollouts !== undefined ? { rollouts: r.rollouts } : {}),
      ...(r.planned !== undefined ? { planned: r.planned } : {}),
      action: r.action,
    })),
    record,
  };
}
