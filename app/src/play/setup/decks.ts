/**
 * The 12 meta archetypes' sourced lists (docs/research/meta-lists.json) as playable decks, and the
 * card data a game needs, loaded per set on demand.
 */
import type { Card, Color } from '@optcg/cards';
import { coverage, loadScripts, setCodeOf } from '@optcg/cards';
import { loadSet } from '@optcg/cards/browser';
import type { DeckSpec } from '@optcg/engine';
import { SCRIPTED } from '../../cards/scripts.ts';
import meta from '../../../../docs/research/meta-lists.json';
import { EXTRA_ARCHETYPES } from '../../decks/extra-archetypes.ts';
import { leaderNames } from '../../decks/names.ts';
import { parseSealedDeckId, poolOf, SEALED_LEADER } from '../../sealed/model.ts';
import { sealedEvent } from '../../sealed/store.ts';
import { isStarter, starterById } from '../../decks/starter.ts';
import { savedDeck, savedDecks, type SavedDeck } from '../../decks/store.ts';
import {
  TRAINING_DECKS as TRAINING_LISTS,
  trainingDeck,
  trainingSpec,
} from '../../decks/training.ts';
import { TUTORIAL_DECK_IDS, TUTORIAL_DECK_ST21, TUTORIAL_DECK_ST22 } from '../../tutorial/decks.ts';

export interface DeckOption {
  id: string;
  archetype: string;
  leader: string;
  /** The Leader's card name for a meta list; a deck's own name otherwise. */
  name: string;
  /** What a meta list is built for ("Standard", "Tempo tech"): decks/names.ts. */
  build?: string;
  /** "Kaido · Tempo tech": the Leader and the build, where a deck is chosen or shown. */
  title?: string;
  /** One or two sentences on what the list is (the training decks; meta lists compute theirs). */
  about?: string;
  colors: Color[];
  /** "6th · ChinoizeCup #122 Tuesday · 2026-10-13" */
  source: string;
  url: string;
  spec: DeckSpec;
}

interface MetaList {
  event: string;
  date: string;
  placing: string;
  url: string;
  leader: string;
  main: { id: string; count: number }[];
  build?: string;
}
interface MetaArchetype {
  id: string;
  leaderId: string;
  name: string;
  colors: Color[];
  lists: MetaList[];
}

/**
 * The meta file's archetypes, then the decks to play against that it does not hold
 * (decks/extra-archetypes.ts). One that the meta file has since gained is left out here.
 */
const META_ARCHETYPES = (meta as unknown as { archetypes: MetaArchetype[] }).archetypes;
export const ARCHETYPES: MetaArchetype[] = [
  ...META_ARCHETYPES,
  ...EXTRA_ARCHETYPES.filter((x) => !META_ARCHETYPES.some((a) => a.leaderId === x.leaderId)),
];

const LEADER_NAMES = leaderNames(ARCHETYPES);

/** The lists of one archetype as the file has them (the preview names a list against its siblings). */
export const archetypeLists = (archetype: string): readonly { id: string; count: number }[][] =>
  ARCHETYPES.find((a) => a.id === archetype)?.lists.map((l) => l.main) ?? [];

export const DECKS: DeckOption[] = ARCHETYPES.flatMap((a) =>
  a.lists.map((l, i) => ({
    id: `${a.id}#${i + 1}`,
    archetype: a.id,
    leader: a.leaderId,
    name: a.name,
    build: l.build ?? `List ${i + 1}`,
    title: `${LEADER_NAMES.get(a.leaderId) ?? a.name} · ${l.build ?? `List ${i + 1}`}`,
    colors: a.colors,
    source: `${l.placing} · ${l.event.replace(/^\[[^\]]*\]\s*/, '')} · ${l.date}`,
    url: l.url,
    spec: {
      leader: l.leader,
      main: l.main.flatMap((c) => Array.from({ length: c.count }, () => c.id)),
    },
  })),
);

/** The archetype value of saved decks in Setup's pickers. */
export const SAVED = 'saved';

/** The archetype value of the two tutorial decks (M7 WP6): the cards of ST-21 and ST-22 in counts of our own. */
export const TUTORIAL = 'tutorial';

/** The tutorial decks as playable options: the first game after the tutorial uses them (flows F2). */
export const TUTORIAL_DECKS: DeckOption[] = [
  {
    id: TUTORIAL_DECK_IDS.mine,
    archetype: TUTORIAL,
    leader: TUTORIAL_DECK_ST21.leader,
    name: 'Tutorial deck ST-21 · Monkey.D.Luffy',
    colors: ['Red'],
    source: 'The tutorial deck',
    url: '',
    spec: TUTORIAL_DECK_ST21,
  },
  {
    id: TUTORIAL_DECK_IDS.theirs,
    archetype: TUTORIAL,
    leader: TUTORIAL_DECK_ST22.leader,
    name: 'Tutorial deck ST-22 · Ace & Newgate',
    colors: ['Blue'],
    source: 'The tutorial deck',
    url: '',
    spec: TUTORIAL_DECK_ST22,
  },
];

/** The archetype value of the owner's training decks (decks/training.ts). */
export const TRAINING = 'training';

/** The training decks as playable options (`training:franky-gp`, ...). */
export const TRAINING_DECKS: DeckOption[] = TRAINING_LISTS.map((d) => ({
  id: d.id,
  archetype: TRAINING,
  leader: d.leader,
  name: d.name,
  about: `${d.from} ${d.note}`,
  colors: ARCHETYPES.find((a) => a.id === d.archetypeId)?.colors ?? [],
  source: 'A training deck',
  url: d.url,
  spec: trainingSpec(d),
}));

function savedOption(d: SavedDeck | undefined): DeckOption | undefined {
  if (!d?.leader) return undefined;
  return {
    id: d.id,
    archetype: SAVED,
    leader: d.leader,
    name: d.name,
    colors: [],
    source: `Your deck · ${d.main.length} cards · ${d.format === 'standard' ? 'Standard' : 'Extra Regulation'}`,
    url: '',
    spec: {
      leader: d.leader,
      main: d.main.slice(),
      ...(d.allowPreview ? { allowPreview: true } : {}),
    },
  };
}

/** Saved decks with a Leader, newest first (M6). */
export const savedOptions = (): DeckOption[] =>
  [...savedDecks()]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .flatMap((d) => savedOption(d) ?? []);

/** The archetype value of a sealed event's decks (sealed/model.ts). */
export const SEALED = 'sealed';

/**
 * A deck of a sealed event (`sealed:<event>:r<round>:me` or `:opp`): the player's current build, or
 * that round's opponent, both on the event Leader. The deck is read when it is asked for, so a
 * change made between rounds is the deck the next round uses.
 */
function sealedOption(id: string): DeckOption | undefined {
  const at = parseSealedDeckId(id);
  const e = at ? sealedEvent(at.eventId) : undefined;
  const opp = e?.opponents[(at?.round ?? 0) - 1];
  if (!at || !e || !opp) return undefined;
  const mine = at.seat === 'me';
  return {
    id,
    archetype: SEALED,
    leader: SEALED_LEADER,
    name: mine ? 'Your sealed deck' : opp.name,
    title: mine ? `Your sealed deck · round ${at.round}` : `${opp.name} · round ${at.round}`,
    about: mine
      ? 'The 40 cards you built from your six packs.'
      : 'A 40-card deck an AI opponent built from its own six packs.',
    colors: [],
    source: `Sealed event, ${e.set}`,
    url: '',
    spec: { leader: SEALED_LEADER, main: (mine ? e.deck : opp.deck).slice() },
  };
}

/** The cards a sealed deck must come from: the player's opened packs; an opponent's deck is its own pool. */
export function sealedPoolOf(id: string): string[] | undefined {
  const at = parseSealedDeckId(id);
  const e = at ? sealedEvent(at.eventId) : undefined;
  if (!at || !e) return undefined;
  return at.seat === 'me' ? poolOf(e) : e.opponents[at.round - 1]?.deck.slice();
}

/**
 * A meta list (`OP17-039-rocks#1`), a saved deck (`saved:...`), a sealed event's deck, or a starter
 * deck (`starter:st15`) once those are fetched (decks/starter.ts; `StarterGate` waits for them when
 * the address or the main deck names one).
 */
export const deckById = (id: string): DeckOption | undefined =>
  DECKS.find((d) => d.id === id) ??
  TUTORIAL_DECKS.find((d) => d.id === id) ??
  TRAINING_DECKS.find((d) => d.id === id) ??
  (id.startsWith('saved:')
    ? savedOption(savedDeck(id))
    : id.startsWith('sealed:')
      ? sealedOption(id)
      : isStarter(id)
        ? starterById(id)
        : undefined);

/**
 * The format a deck is checked in: a saved deck's own, sealed for a sealed event's, Standard
 * otherwise. A starter deck is an official product that is played as sold, so the engine checks the
 * rules of the game alone (`free`): many have rotated out of Standard, and one has a banned Leader.
 */
export const deckFormat = (id: string): 'standard' | 'extra' | 'sealed' | 'free' =>
  id.startsWith('sealed:')
    ? 'sealed'
    : isStarter(id)
      ? 'free'
      : (savedDeck(id)?.format ?? 'standard');

/** The meta archetype a deck counts as in the saved games: a training deck's own; none for a saved deck. */
export function archetypeOf(id: string): string | undefined {
  const d = deckById(id);
  if (!d) return undefined;
  if (d.archetype === TRAINING) return trainingDeck(d.id)?.archetypeId;
  return ARCHETYPES.some((a) => a.id === d.archetype) ? d.archetype : undefined;
}

export interface DeckCoverage {
  /** Different card numbers in the deck, Leader included. */
  total: number;
  /** Cards with an effect script. */
  scripted: number;
  /** Cards with no effect text, or only printed keywords: they play fully without a script. */
  noScriptNeeded: number;
  /** Cards whose effect does not happen in play (no script, text to automate, or unknown card). */
  notAutomated: number;
  /** `scripted + noScriptNeeded`. */
  fully: number;
}

/**
 * How fully each different card number in a deck plays (Leader included). Vanilla and keywords-only cards
 * need no script, so they count as fully playing; a card the data does not know counts as not automated.
 */
export function deckCoverage(d: DeckOption, cards: ReadonlyMap<string, Card>): DeckCoverage {
  const ids = [...new Set([d.spec.leader, ...d.spec.main])];
  const known = ids.flatMap((id) => cards.get(id) ?? []);
  const c = coverage(known, SCRIPTED);
  return {
    total: ids.length,
    scripted: c.scripted,
    noScriptNeeded: c.noScriptNeeded,
    notAutomated: ids.length - c.fully,
    fully: c.fully,
  };
}

/**
 * Plain-language automation status of one seat's deck (review M4a-15): counted by different card
 * numbers, never claiming more than the scripts do. A card with no effect text has nothing to
 * automate and is not called scripted; cards that do not fully play still play for their stats and
 * verified keywords.
 */
export function automationLine(
  d: DeckOption,
  seat: string,
  cards: ReadonlyMap<string, Card>,
): string {
  const { scripted, noScriptNeeded, notAutomated, fully, total } = deckCoverage(d, cards);
  const head = `${seat} (${d.name}): `;
  const split = `${scripted} with scripted effects, ${noScriptNeeded} with no effect to script`;
  if (notAutomated === 0)
    return noScriptNeeded === 0
      ? `${head}all ${total} different cards are scripted; their effects happen in play.`
      : `${head}all ${total} different cards play fully: ${split}.`;
  if (fully === 0)
    return `${head}no card effects are scripted yet; cards play for their power, cost, Counter and verified keywords only.`;
  return `${head}${fully} of ${total} different cards play fully (${split}); the other ${notAutomated} play for their power, cost, Counter and verified keywords only.`;
}
/** A deck by leader id (URL parameters accept `OP17-039`), the first list. */
export const deckByLeader = (leader: string) => DECKS.find((d) => d.leader === leader);

/** What a load found: the cards, and the ids whose set could not be fetched (a network failure, M10 WP7). */
export interface CardsLoad {
  cards: Map<string, Card>;
  /** Card numbers whose set exists but failed to load: "unavailable", never "unknown". */
  unavailable: Set<string>;
}

/** Every card in these decks, loaded from their sets; a set that fails to load is reported, not hidden. */
export async function loadCardsReport(ids: Iterable<string>): Promise<CardsLoad> {
  const wanted = new Set(ids);
  const setOf = new Map<string, string>();
  for (const id of wanted) {
    try {
      setOf.set(id, setCodeOf(id));
    } catch {
      // Not a card number: reported as an unknown card by the deck check.
    }
  }
  const sets = [...new Set(setOf.values())];
  // A set that does not exist (a mistyped number in a saved deck) leaves its cards unknown, so
  // the deck check names them; it does not fail the others (review M6-4).
  // Effect scripts load per set too (M6b-0): every card a game may build needs its script.
  const [files] = await Promise.all([
    Promise.allSettled(sets.map((s) => loadSet(s))),
    loadScripts(wanted),
  ]);
  const out = new Map<string, Card>();
  const failed = new Set<string>();
  files.forEach((f, i) => {
    if (f.status === 'fulfilled') {
      for (const c of f.value.cards) if (wanted.has(c.id)) out.set(c.id, c);
    } else if (!/^Unknown set /.test(String((f.reason as Error)?.message ?? f.reason)))
      failed.add(sets[i]!);
  });
  const unavailable = new Set<string>();
  for (const [id, set] of setOf) if (failed.has(set)) unavailable.add(id);
  return { cards: out, unavailable };
}

/** Every card in these decks, loaded from their sets. */
export async function loadCards(ids: Iterable<string>): Promise<Map<string, Card>> {
  return (await loadCardsReport(ids)).cards;
}
