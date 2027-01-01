/** What the deck builder's card grid shows, and what it says about it, as data. No rules here. */
import type { Card, CardCategory } from '@optcg/cards';
import { manifest } from '@optcg/cards/browser';
import { emptyFilters, filterCards, type CostFilter } from '../../cards/filters.ts';
import { META_IDS } from '../../cards/meta.ts';
import { DECK_SIZE, fitsLeader, legalIn, playableOn } from '../model.ts';
import type { SavedDeck } from '../store.ts';

export interface BuilderFilters {
  query: string;
  kinds: CardCategory[];
  costs: CostFilter[];
  /** Only cards in the Leader's colors. On until the player turns it off, as `legal` is. */
  fit: boolean;
  legal: boolean;
  meta: boolean;
  automated: boolean;
}
export const START: BuilderFilters = {
  query: '',
  kinds: [],
  costs: [],
  fit: true,
  legal: true,
  meta: false,
  automated: false,
};
export const KINDS = ['Character', 'Event', 'Stage'] as const;
export const COSTS: CostFilter[] = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10+'];
export const FORMATS = { standard: 'Standard', extra: 'Extra Regulation' } as const;

const setIndex = new Map(manifest.sets.map((s, i) => [s.code, i]));
const setOrder = (code: string) => setIndex.get(code) ?? 999;

type Deck = Pick<SavedDeck, 'format' | 'allowPreview'>;

/** The cards to show, for this Leader; without one, the Leaders to choose from. */
export function findCards(
  cards: ReadonlyMap<string, Card>,
  f: BuilderFilters,
  deck: Deck,
  leader: Card | undefined,
): Card[] {
  const found = filterCards(
    [...cards.values()],
    {
      ...emptyFilters('all'),
      query: f.query,
      categories: leader ? (f.kinds.length ? f.kinds : [...KINDS]) : ['Leader'],
      automatedOnly: f.automated,
    },
    setOrder,
  ).filter(
    (c) =>
      (!leader || !f.fit || fitsLeader(c, leader)) &&
      (!leader || !f.costs.length || f.costs.includes(costOf(c))) &&
      (!f.legal || legalIn(c, deck.format)) &&
      playableOn(c, deck as SavedDeck) &&
      (!f.meta || META_IDS.has(c.id)),
  );
  if (f.query.trim()) return found;
  // No search: meta-list cards first, then the newest sets.
  const rank = (c: Card) => (META_IDS.has(c.id) ? 0 : 1);
  return found
    .map((c, i) => ({ c, i }))
    .sort((a, b) => rank(a.c) - rank(b.c) || setOrder(b.c.set) - setOrder(a.c.set) || a.i - b.i)
    .map((x) => x.c);
}
const costOf = (c: Card): CostFilter =>
  (c.cost === null ? '' : c.cost >= 10 ? '10+' : String(c.cost)) as CostFilter;

export interface Change {
  label: string;
  /** The filters without it. */
  off: BuilderFilters;
}
/** What the player changed, each to be taken off by itself. What is on from the start is none. */
export function changes(f: BuilderFilters, deck: Deck, hasLeader = true): Change[] {
  const out: Change[] = [];
  if (hasLeader) {
    for (const k of f.kinds)
      out.push({ label: `${k}s`, off: { ...f, kinds: f.kinds.filter((x) => x !== k) } });
    for (const c of f.costs)
      out.push({ label: `Cost ${c}`, off: { ...f, costs: f.costs.filter((x) => x !== c) } });
    if (!f.fit) out.push({ label: 'All colors', off: { ...f, fit: true } });
  }
  if (!f.legal)
    out.push({ label: `Not legal in ${FORMATS[deck.format]} too`, off: { ...f, legal: true } });
  if (f.meta) out.push({ label: 'In meta lists', off: { ...f, meta: false } });
  if (f.automated) out.push({ label: 'Fully automated', off: { ...f, automated: false } });
  return out;
}

const list = (words: readonly string[], join: string) =>
  words.length < 2
    ? (words[0] ?? '')
    : `${words.slice(0, -1).join(', ')} ${join} ${words[words.length - 1]!}`;
export const colorWords = (c: Pick<Card, 'colors'>, join = 'and') => list(c.colors, join);

const cardsWord = (n: number, noun: string) =>
  `${n.toLocaleString('en')} ${noun}${n === 1 ? '' : 's'}`;

/** "723 cards. Green and Purple, legal in Standard" */
export function resultLine(
  n: number,
  f: BuilderFilters,
  deck: Deck,
  leader: Card | undefined,
): string {
  const what = [
    leader && f.fit ? colorWords(leader) : '',
    f.legal ? `legal in ${FORMATS[deck.format]}` : '',
  ].filter(Boolean);
  const said = what.join(', ');
  return [
    `${cardsWord(n, leader ? 'card' : 'Leader')}.`,
    said && said[0]!.toUpperCase() + said.slice(1),
  ]
    .filter(Boolean)
    .join(' ');
}

export interface NothingFound {
  title: string;
  why: string;
  /** What shows the cards it speaks of. */
  label: string;
  next: BuilderFilters;
}
/** Nothing matches: which filter hides what was looked for, and how many cards it hides. */
export function whyNothing(
  cards: ReadonlyMap<string, Card>,
  f: BuilderFilters,
  deck: Deck,
  leader: Card | undefined,
): NothingFound {
  const q = f.query.trim();
  const colors = leader && f.fit ? `${colorWords(leader, 'or')} ` : '';
  const title = `No ${colors}${leader ? 'card' : 'Leader'} matches${q ? ` “${q}”` : ''}`;
  const show = (n: number) => (n === 1 ? 'Show it' : 'Show them');
  if (leader && f.fit) {
    const next = { ...f, fit: false };
    const found = findCards(cards, next, deck, leader);
    if (found.length) {
      const all = [...new Set(found.flatMap((c) => c.colors))].filter(
        (c) => !leader.colors.includes(c),
      );
      const n = found.length;
      const color = all.length === 1 ? `${all[0]!} ` : '';
      return {
        title,
        why:
          n === 1
            ? `One ${color}card does, but ${leader.name}’s deck can’t use it.`
            : `${n} ${color || 'other '}cards do, but ${leader.name}’s deck can’t use them.`,
        label: show(n),
        next,
      };
    }
  }
  if (f.legal) {
    const next = { ...f, legal: false };
    const n = findCards(cards, next, deck, leader).length;
    if (n)
      return {
        title,
        why:
          n === 1
            ? `One does, but it isn’t legal in ${FORMATS[deck.format]}.`
            : `${n} do, but they aren’t legal in ${FORMATS[deck.format]}.`,
        label: show(n),
        next,
      };
  }
  const plain = { ...START, query: f.query };
  if (changes(f, deck, !!leader).length && findCards(cards, plain, deck, leader).length)
    return {
      title,
      why: 'Your filters hide what does.',
      label: 'Clear the filters',
      next: plain,
    };
  return {
    title,
    why: 'Check the spelling, or look for a type or a card number.',
    label: 'Clear the search',
    next: { ...f, query: '' },
  };
}

/** "Legal in Standard", or the one thing to do first. The builder and the import say the same. */
export function verdictOf(
  deck: Pick<SavedDeck, 'leader' | 'main' | 'format'>,
  legal: boolean,
): string {
  const wants = DECK_SIZE - deck.main.length;
  if (!deck.leader) return 'Choose a Leader first';
  if (wants > 0) return `Add ${wants} more`;
  if (wants < 0) return `Take out ${-wants}`;
  return `${legal ? 'Legal' : 'Not legal'} in ${FORMATS[deck.format]}`;
}
