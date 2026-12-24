/**
 * `/train` as data (owner, 2026-11-30): a training deck against the decks it has to face today.
 * The opponents are the meta archetypes of `docs/research/meta-lists.json`, biggest share first;
 * each row carries the plan from the deck's own archetype guide (its Matchups table) and the
 * player's record with this deck against that archetype, read from their saved games. Pure: the
 * page passes the guides and the games in.
 */
import meta from '../../../docs/research/meta-lists.json';
import { EXTRA_ARCHETYPES } from '../decks/extra-archetypes.ts';
import { leaderNames } from '../decks/names.ts';
import type { TrainingDeck } from '../decks/training.ts';
import type { Guide, GuideMatchup, Span } from '../meta/types.ts';
import { againstAi, type GameMeta } from '../store/types.ts';
import { extraPlan, HARD_MATCHUPS, isHard } from './plans.ts';

interface MetaArchetype {
  id: string;
  leaderId: string;
  name: string;
  colors: string[];
  metaShare: number;
  guidePending?: boolean;
  lists: { main: { id: string; count: number }[] }[];
}
const META = (meta as unknown as { archetypes: MetaArchetype[] }).archetypes;
/** The meta archetypes, then the decks to play against that the meta file does not hold. */
const ARCHETYPES: MetaArchetype[] = [
  ...META,
  ...EXTRA_ARCHETYPES.filter((x) => !META.some((a) => a.leaderId === x.leaderId)),
];
const CARD_ID = /\b([A-Z]{1,3}\d{2}-\d{3})\b/g;

export const metaAsOf = (): string => (meta as unknown as { asOf: string }).asOf;

export interface Record3 {
  won: number;
  lost: number;
  drawn: number;
}
export interface Opponent {
  archetypeId: string;
  leaderId: string;
  name: string;
  colors: string[];
  /** Share of top-8 placings in the counted window, in percent. */
  share: number;
  /** No guide or playbook yet: the AI plays it from its list alone, and some cards may not be automated. */
  pending: boolean;
  /** How many tournament lists the app holds for it (the Play link rotates through them). */
  lists: number;
  /** The same archetype as the deck being trained. */
  mirror: boolean;
  /** One of the trained deck's hard matchups (train/plans.ts): learned first. */
  hard: boolean;
  /** Not from the meta file: a deck added to play against, with no top-8 share to show. */
  extra: boolean;
}

/** Every meta archetype, biggest share first (ties: the file's order). */
export function opponents(deck: TrainingDeck): Opponent[] {
  return ARCHETYPES.map((a, i) => ({ a, i }))
    .sort((x, y) => y.a.metaShare - x.a.metaShare || x.i - y.i)
    .map(({ a }) => ({
      archetypeId: a.id,
      leaderId: a.leaderId,
      name: a.name,
      colors: a.colors,
      share: a.metaShare,
      pending: !!a.guidePending,
      lists: a.lists.length,
      mirror: a.id === deck.archetypeId,
      hard: isHard(deck.archetypeId, a.leaderId),
      extra: !META.includes(a),
    }));
}

/** The hard matchups first, in the order they are to be learned; then the rest as they were. */
export function hardFirst(deck: TrainingDeck, list: readonly Opponent[]): Opponent[] {
  const order = HARD_MATCHUPS[deck.archetypeId] ?? [];
  const at = (o: Opponent) => (o.hard ? order.indexOf(o.leaderId) : order.length);
  return list
    .map((o, i) => ({ o, i }))
    .sort((a, b) => at(a.o) - at(b.o) || a.i - b.i)
    .map((x) => x.o);
}

/** Games that count: finished against the AI with this deck, not rewound and not replayed from a review. */
export const counts = (m: GameMeta, deckId: string): boolean =>
  againstAi(m) && m.myDeck === deckId && !!m.opponentArchetype && m.tags.length === 0;

/** This deck's record against each archetype, from the saved games. */
export function records(
  games: readonly { meta: GameMeta }[],
  deckId: string,
): Map<string, Record3> {
  const out = new Map<string, Record3>();
  for (const g of games) {
    if (!counts(g.meta, deckId)) continue;
    const r = out.get(g.meta.opponentArchetype!) ?? { won: 0, lost: 0, drawn: 0 };
    if (g.meta.result === 'won') r.won++;
    else if (g.meta.result === 'lost') r.lost++;
    else r.drawn++;
    out.set(g.meta.opponentArchetype!, r);
  }
  return out;
}

export const played = (r: Record3 | undefined): number => (r ? r.won + r.lost + r.drawn : 0);

export function total(recs: ReadonlyMap<string, Record3>): Record3 {
  const t = { won: 0, lost: 0, drawn: 0 };
  for (const r of recs.values()) {
    t.won += r.won;
    t.lost += r.lost;
    t.drawn += r.drawn;
  }
  return t;
}

export const recordWords = (r: Record3 | undefined): string =>
  !r || played(r) === 0
    ? 'Not played yet'
    : `${r.won} won, ${r.lost} lost${r.drawn ? `, ${r.drawn} drawn` : ''}`;

/** The plan against an opponent, from the guide of the deck's own archetype. */
export const planFor = (
  guides: readonly Guide[],
  deck: TrainingDeck,
  opponentLeader: string,
): GuideMatchup | undefined =>
  guides
    .find((g) => g.leaderId === deck.leader)
    ?.matchups.find((m) => m.opponent === opponentLeader);

/**
 * The plan as spans, wherever it comes from: the guide's row, else a training plan (train/plans.ts:
 * a deck with no guide yet, or the mirror), which is always our reasoning.
 */
export function planSpans(
  guides: readonly Guide[],
  deck: TrainingDeck,
  opponentLeader: string,
): Span[] | undefined {
  const row = planFor(guides, deck, opponentLeader);
  if (row) return row.plan;
  const extra = extraPlan(deck.archetypeId, opponentLeader);
  return extra ? [{ kind: 'text', text: `${extra} ` }, { kind: 'inference' }] : undefined;
}

/** Card numbers in a piece of plan text, in order, once each. */
export function cardIdsIn(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(CARD_ID)) if (!out.includes(m[1]!)) out.push(m[1]!);
  return out;
}

/** The archetype's tournament lists, as the file has them. */
export const listsOf = (archetypeId: string): { main: { id: string; count: number }[] }[] =>
  ARCHETYPES.find((a) => a.id === archetypeId)?.lists ?? [];

/** An opponent by its Leader id (the matchup page's address). */
export const opponentByLeader = (deck: TrainingDeck, leaderId: string): Opponent | undefined =>
  opponents(deck).find((o) => o.leaderId === leaderId);

/** Every card in the archetype's tournament lists (the page loads them to name a card a plan mentions). */
export const archetypeCardIds = (deck: TrainingDeck): string[] => [
  ...new Set(
    (ARCHETYPES.find((a) => a.id === deck.archetypeId)?.lists ?? []).flatMap((l) =>
      l.main.map((c) => c.id),
    ),
  ),
];

/**
 * Cards a plan names that this list does not run. The guide's plans were written for the
 * archetype's tournament lists, so a plan may lean on a card the training list cut: a card
 * counts when one of those tournament lists runs it and this list has none.
 */
export function planCardsNotInList(planText: string, deck: TrainingDeck): string[] {
  const mine = new Set(deck.main.map(([, id]) => id));
  const archetype = new Set(
    (ARCHETYPES.find((a) => a.id === deck.archetypeId)?.lists ?? []).flatMap((l) =>
      l.main.map((c) => c.id),
    ),
  );
  const out: string[] = [];
  for (const m of planText.matchAll(CARD_ID)) {
    const id = m[1]!;
    if (archetype.has(id) && !mine.has(id) && !out.includes(id)) out.push(id);
  }
  return out;
}

export type Tier = 'rookie' | 'pirate' | 'warlord' | 'emperor';
export const TIERS: { v: Tier; label: string }[] = [
  { v: 'pirate', label: 'Pirate (plays each deck’s game plan)' },
  { v: 'warlord', label: 'Warlord (searches deeper)' },
  { v: 'emperor', label: 'Emperor (strongest)' },
  { v: 'rookie', label: 'Rookie (easiest)' },
];

/**
 * The link that starts the game: this deck against the opponent's next tournament list (the lists
 * rotate with the games already played, so all of them are met), at the chosen AI tier.
 */
export function playHref(deck: TrainingDeck, o: Opponent, tier: Tier, gamesPlayed: number): string {
  const list = (gamesPlayed % Math.max(1, o.lists)) + 1;
  return `/play?p1=${encodeURIComponent(deck.id)}&p2=${encodeURIComponent(`${o.archetypeId}#${list}`)}&opp=${tier}&start=1`;
}

/**
 * What to play next: the opponent with the fewest games; among those, a hard matchup before the
 * rest, then the biggest share. A deck with no guide is offered only when it is a hard matchup.
 */
export function nextUp(
  list: readonly Opponent[],
  recs: ReadonlyMap<string, Record3>,
): Opponent | undefined {
  return [...list]
    .filter((o) => !o.pending || o.hard)
    .sort(
      (a, b) =>
        played(recs.get(a.archetypeId)) - played(recs.get(b.archetypeId)) ||
        Number(b.hard) - Number(a.hard) ||
        b.share - a.share,
    )[0];
}

const NAMES = leaderNames(ARCHETYPES);

export interface MatchupRow {
  archetypeId: string;
  leaderId: string;
  /** "Luffy (Black)": told apart by colour where two archetypes share a Leader name. */
  name: string;
  rec: Record3;
}

/** A deck's record by opposing archetype, most games first: the Progress page's main-deck table. */
export function matchupRows(games: readonly { meta: GameMeta }[], deckId: string): MatchupRow[] {
  const recs = records(games, deckId);
  return ARCHETYPES.flatMap((a) => {
    const rec = recs.get(a.id);
    return rec
      ? [{ archetypeId: a.id, leaderId: a.leaderId, name: NAMES.get(a.leaderId) ?? a.name, rec }]
      : [];
  }).sort((x, y) => played(y.rec) - played(x.rec));
}
