/**
 * What the face-off (FaceOff.tsx) opens with, lists and says, as data (design 2026-12-28, "The home
 * screen" and the two "Changing" sections). Nothing here reads storage, a clock or the network.
 */
import type { Card } from '@optcg/cards';
import { DEFAULT_MAIN } from '../../decks/mainDeck.ts';
import type { HomeChoice } from '../../decks/homeDeck.ts';
import { deckTitle } from '../../decks/names.ts';
import {
  isStarterDeck,
  starterBuild,
  starterText,
  type StarterOption,
} from '../../decks/starter.ts';
import { trainingDeck } from '../../decks/training.ts';
import { againstAi, type GameMeta, type GameSummary } from '../../store/types.ts';
import { nextUp, opponents, played, records, type Record3, type Tier } from '../../train/model.ts';
import type { Opponent, SetupChoice } from '../setup/choice.ts';
import {
  archetypeOf,
  ARCHETYPES,
  deckById,
  deckByLeader,
  DECKS,
  SAVED,
  TRAINING_DECKS,
  TUTORIAL_DECKS,
  type DeckOption,
} from '../setup/decks.ts';

type Games = readonly { meta: GameMeta }[];

/** The opponent of a deck with no matchup plan. */
export const kaido = (): string => (deckByLeader('OP17-058') ?? DECKS[0]!).id;

/** The next matchup for this deck, through that opponent's lists in turn, as Train offers it. */
export function suggestOpponent(deckId: string, games: Games): string {
  const training = trainingDeck(deckId);
  if (!training) return kaido();
  const recs = records(games, deckId);
  const next = nextUp(opponents(training), recs);
  if (!next) return kaido();
  const id = `${next.archetypeId}#${(played(recs.get(next.archetypeId)) % Math.max(1, next.lists)) + 1}`;
  return deckById(id) ? id : kaido();
}

export interface Opening {
  myDeck: string;
  /** Null: nobody picked one, so the next matchup is offered (`suggestOpponent`). */
  theirDeck: string | null;
  tier: Tier;
  hot: boolean;
}

const there = (id: string | null | undefined): string | undefined =>
  id && deckById(id) ? id : undefined;

/**
 * The address first, then what was picked on this screen, then the built-in deck. A link that starts
 * the game by itself (`start=1`) does not read what this browser remembers of the opponent: it is the
 * same game for everybody who opens it.
 */
export function opening(
  url: Partial<SetupChoice> & { start?: boolean },
  home: HomeChoice,
): Opening {
  const hot = url.opponent === 'hotseat';
  return {
    myDeck: there(url.myDeck) ?? there(home.deck) ?? DEFAULT_MAIN,
    theirDeck: there(url.theirDeck) ?? (url.start ? kaido() : (there(home.opponent) ?? null)),
    tier:
      url.opponent && url.opponent !== 'hotseat' ? url.opponent : url.start ? 'warlord' : home.tier,
    hot,
  };
}

export const tierName = (t: Tier): string => t[0]!.toUpperCase() + t.slice(1);

/** Who is on the other side: "Pirate AI", or the second player's name. */
export const rivalName = (opponent: Opponent, names: readonly [string, string]): string =>
  opponent === 'hotseat' ? names[1] || 'Player 2' : `${tierName(opponent)} AI`;

/**
 * A deck in two lines: the Leader, then the build. A saved deck's second line is its own name; its
 * Leader's name comes from the card (`cards`), or from the meta lists before that has loaded.
 */
export function deckWords(
  d: DeckOption,
  cards?: ReadonlyMap<string, Card>,
): { name: string; build: string } {
  if (d.archetype === SAVED) {
    const leader =
      cards?.get(d.leader)?.name ?? ARCHETYPES.find((a) => a.leaderId === d.leader)?.name;
    return leader ? { name: short(leader), build: d.name } : { name: d.name, build: '' };
  }
  if (isStarterDeck(d)) return { name: spaced(short(d.leaderName)), build: starterBuild(d) };
  const [first, ...rest] = deckTitle(d).split(' · ');
  // "Tutorial deck ST-21 · Monkey.D.Luffy": the product is the build.
  if (d.archetype === 'tutorial') return { name: short(rest.join(' · ')), build: first! };
  return { name: short(first!), build: rest.join(' · ') };
}
const short = (name: string): string => name.replace(/^Monkey\.D\./, '');
export const shortName = short;
/** Eustass "Captain" Kid, Mr.0 (Crocodile): the cards print these as one word, too long for a line. */
const spaced = (name: string): string =>
  name.replace(/(\S)("[^"]+")(\S)/, '$1 $2 $3').replace(/(\S)\(/, '$1 (');

// ---- the lists ----

export interface Row {
  id: string;
  deck: DeckOption;
  /** What the search reads. */
  text: string;
}

const row = (deck: DeckOption): Row => ({
  id: deck.id,
  deck,
  text: (isStarterDeck(deck)
    ? starterText(deck)
    : `${deckTitle(deck)} ${deck.leader} ${deck.source} ${
        ARCHETYPES.find((a) => a.leaderId === deck.leader)?.name ?? ''
      }`
  ).toLowerCase(),
});

/**
 * Your decks: the favorites in their order, then your own, the training decks and the tournament
 * lists; the starter decks are a group of their own, once they are here.
 */
export function deckRows(
  favorites: readonly string[],
  saved: readonly DeckOption[],
  starters: readonly StarterOption[] = [],
): { favorites: Row[]; rest: Row[]; starters: Row[] } {
  const all = [...saved, ...TRAINING_DECKS, ...DECKS, ...starters];
  // (A favorite of a deck that is gone is not there to be shown.)
  const fav = favorites.flatMap((id) => all.find((d) => d.id === id) ?? []);
  return {
    favorites: fav.map(row),
    rest: all.filter((d) => !fav.includes(d) && !isStarterDeck(d)).map(row),
    starters: starterRows(starters.filter((d) => !fav.includes(d))),
  };
}

export const starterRows = (starters: readonly StarterOption[]): Row[] => starters.map(row);

const SHARE = new Map(
  (ARCHETYPES as unknown as { id: string; metaShare?: number }[]).map((a) => [
    a.id,
    a.metaShare ?? 0,
  ]),
);

/** The decks to play against: tournament lists by share, then training, your own and the tutorial's. */
export const opponentRows = (saved: readonly DeckOption[]): Row[] =>
  [
    ...[...DECKS].sort((a, b) => (SHARE.get(b.archetype) ?? 0) - (SHARE.get(a.archetype) ?? 0)),
    ...TRAINING_DECKS,
    ...saved,
    ...TUTORIAL_DECKS,
  ].map(row);

export const matches = (r: Pick<Row, 'text'>, find: string): boolean =>
  find
    .toLowerCase()
    .split(/\s+/)
    .every((w) => r.text.includes(w));

// ---- records ----

/** A finished game against the AI, not rewound and not replayed from a review. */
const counted = (m: GameMeta): boolean => againstAi(m) && m.tags.length === 0;

function tally(games: Games, key: (m: GameMeta) => string | undefined): Map<string, Record3> {
  const out = new Map<string, Record3>();
  for (const { meta } of games) {
    const k = counted(meta) ? key(meta) : undefined;
    if (!k) continue;
    const r = out.get(k) ?? { won: 0, lost: 0, drawn: 0 };
    if (meta.result === 'won') r.won++;
    else if (meta.result === 'lost') r.lost++;
    else r.drawn++;
    out.set(k, r);
  }
  return out;
}

/** Your record with each deck, whatever the opponent. */
export const recordsWith = (games: Games) => tally(games, (m) => m.myDeck);
/** Your record against each archetype, with any deck. */
export const recordsAgainst = (games: Games) => tally(games, (m) => m.opponentArchetype);
/** The archetype a row's record is kept under; none for your own and the tutorial decks. */
export const archetypeKey = (id: string): string | undefined => archetypeOf(id);

// ---- the line at the bottom left ----

export interface HomeLine {
  text: string;
  link: { to: string; label: string };
}

const LAST = { won: 'won against', lost: 'lost to', draw: 'drew with' } as const;

/** One line, the first that applies; null while the games are still being read. */
export function homeLine(
  step: { step: number; of: number } | null,
  games: readonly GameSummary[] | null,
  tutorialDone: boolean,
): HomeLine | null {
  if (step)
    return {
      text: '',
      link: {
        to: '/tutorial',
        label: `Continue the tutorial, step ${step.step + 1} of ${step.of}`,
      },
    };
  if (games === null) return null;
  const last = games[0];
  if (last)
    return {
      text: `Last game: ${
        last.meta.tags.includes('Unfinished') ? 'unfinished against' : LAST[last.meta.result]
      } ${short(last.meta.opponentLeader) || 'the other side'}`,
      link: { to: `/reviews/${encodeURIComponent(last.id)}`, label: 'Review it' },
    };
  return tutorialDone
    ? null
    : { text: '', link: { to: '/tutorial?restart=1', label: 'Learn the game' } };
}
