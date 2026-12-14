/**
 * Deck insight (owner's slice 15, D9): a deck's cost curve and its playstyle tags, both worked out
 * from the list alone. One pure module, so the preview, the deck list and the tests agree.
 */
import type { Card } from '@optcg/cards';

type Lookup = (id: string) => Card | undefined;

/** The top bucket of the curve: cards that cost this much or more. */
export const CURVE_TOP = 8;

export interface CurveBar {
  /** "0" to "7", then "8+". */
  label: string;
  cost: number;
  count: number;
  characters: number;
}

/** Cards by cost, 0 to 8+. Cards whose data did not load are left out. */
export function costCurve(main: readonly string[], lookup: Lookup): CurveBar[] {
  const bars: CurveBar[] = Array.from({ length: CURVE_TOP + 1 }, (_, cost) => ({
    label: cost === CURVE_TOP ? `${cost}+` : String(cost),
    cost,
    count: 0,
    characters: 0,
  }));
  for (const id of main) {
    const c = lookup(id);
    if (!c || c.cost === null) continue;
    const bar = bars[Math.min(CURVE_TOP, Math.max(0, c.cost))]!;
    bar.count++;
    if (c.category === 'Character') bar.characters++;
  }
  return bars;
}

/** "Most cards cost 2 to 5; the average is 3.6." The curve in words, for the eye and a screen reader. */
export function curveWords(bars: readonly CurveBar[]): string {
  const total = bars.reduce((s, b) => s + b.count, 0);
  if (!total) return 'No costs to show.';
  const avg = bars.reduce((s, b) => s + b.cost * b.count, 0) / total;
  const peak = bars.reduce((a, b) => (b.count > a.count ? b : a));
  return `Average cost ${avg.toFixed(1)}; the most cards (${peak.count}) cost ${peak.label}.`;
}

export const TAGS = [
  'Aggressive',
  'Midrange',
  'Control',
  'Removal focused',
  'Wide board',
  'Big bodies',
] as const;
export type Tag = (typeof TAGS)[number];

/** What each tag means, in a line (shown as the tag's tooltip and in the preview). */
export const TAG_MEANING: Record<Tag, string> = {
  Aggressive: 'Cheap cards and early attacks: it wants the game over fast.',
  Midrange: 'A spread of costs: it fights for the board through the middle turns.',
  Control: 'Expensive cards and answers: it wins late.',
  'Removal focused': 'Many cards that K.O., bounce or shrink the other side’s Characters.',
  'Wide board': 'Many cheap Characters: it fills the Character area.',
  'Big bodies': 'Many Characters with 7000 power or more.',
};

/** Text that takes an opponent's Character off the field or out of a fight. */
const REMOVAL =
  /K\.O\. up to|K\.O\. all|(return|place) up to \d+ (of your opponent's )?characters?[^.]*(to (the|its) owner's hand|bottom of)|opponent's characters?[^.]*[−-]\d{4} power|[−-]\d{4} power[^.]*opponent|rest up to \d+ of your opponent's (characters|cards)|trash up to \d+ of your opponent's characters/i;

export interface DeckFigures {
  cards: number;
  averageCost: number;
  /** Cards costing 2 or less, and 7 or more. */
  cheap: number;
  expensive: number;
  characters: number;
  cheapCharacters: number;
  big: number;
  removal: number;
  rush: number;
}

export function deckFigures(main: readonly string[], lookup: Lookup): DeckFigures {
  const f: DeckFigures = {
    cards: 0,
    averageCost: 0,
    cheap: 0,
    expensive: 0,
    characters: 0,
    cheapCharacters: 0,
    big: 0,
    removal: 0,
    rush: 0,
  };
  let cost = 0;
  for (const id of main) {
    const c = lookup(id);
    if (!c) continue;
    f.cards++;
    const k = c.cost ?? 0;
    cost += k;
    if (k <= 2) f.cheap++;
    if (k >= 7) f.expensive++;
    if (c.category === 'Character') {
      f.characters++;
      if (k <= 3) f.cheapCharacters++;
      if ((c.power ?? 0) >= 7000) f.big++;
    }
    const text = c.effectText ?? '';
    if (REMOVAL.test(text)) f.removal++;
    if (/\[Rush\]/.test(text)) f.rush++;
  }
  f.averageCost = f.cards ? cost / f.cards : 0;
  return f;
}

/** Hand-written tags for a deck whose list misleads the rules, by deck id (D9: the override). */
export const TAG_OVERRIDES: Readonly<Record<string, readonly Tag[]>> = {};

/**
 * A deck's playstyle tags, two at most: its pace (Aggressive, Midrange or Control), then the one
 * trait it shows most clearly, if any.
 */
export function playstyleTags(main: readonly string[], lookup: Lookup, deckId?: string): Tag[] {
  const over = deckId ? TAG_OVERRIDES[deckId] : undefined;
  if (over) return over.slice(0, 2);
  const f = deckFigures(main, lookup);
  if (f.cards === 0) return [];
  const share = (n: number) => n / f.cards;
  const pace: Tag =
    f.averageCost <= PACE.aggressive || share(f.cheap) >= PACE.cheapShare
      ? 'Aggressive'
      : // Control is paid for at the top: a high average alone (a deck of 5-cost cards) is not it.
        (f.averageCost >= PACE.control && share(f.expensive) >= PACE.topShare) ||
          share(f.expensive) >= PACE.topHeavy
        ? 'Control'
        : 'Midrange';
  // Each trait's strength is how far it is past its mark; the strongest one past its mark shows.
  const traits: [Tag, number][] = [
    ['Removal focused', share(f.removal) / TRAIT.removal],
    ['Wide board', share(f.cheapCharacters) / TRAIT.wide],
    ['Big bodies', share(f.big) / TRAIT.big],
  ];
  const [trait, strength] = traits.reduce((a, b) => (b[1] > a[1] ? b : a));
  return strength >= 1 ? [pace, trait] : [pace];
}

/** The marks the rules use (shares of the deck's cards), set against the shipped decks. */
export const PACE = {
  aggressive: 2.9,
  cheapShare: 0.6,
  control: 4.1,
  topShare: 0.14,
  topHeavy: 0.24,
};
export const TRAIT = { removal: 0.3, wide: 0.44, big: 0.3 };
