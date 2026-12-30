/** The builder's filters and words (owner, 2026-12-30; decks/builder/filters.ts). */
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Card, SetFile } from '@optcg/cards';
import { effectLines, splitLine } from '../src/cards/CardWords.tsx';
import { changes, findCards, resultLine, START, whyNothing } from '../src/decks/builder/filters.ts';
import { mostOf } from '../src/decks/model.ts';

const cards = new Map<string, Card>();
const dir = new URL('../../cards/data/sets/', import.meta.url);
for (const f of readdirSync(dir))
  for (const c of (JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as SetFile).cards)
    cards.set(c.id, c);
const franky = cards.get('OP18-021')!;
const deck = { format: 'standard' as const, leader: franky.id };

describe('what the grid shows', () => {
  it('starts with the Leader’s colors, legal, and says so', () => {
    const all = findCards(cards, START, deck, franky);
    expect(all.length).toBeGreaterThan(500);
    expect(all.every((c) => c.colors.every((x) => franky.colors.includes(x)))).toBe(true);
    expect(resultLine(all.length, START, deck, franky)).toMatch(
      /^\d+ cards\. Green and Purple, legal in Standard$/,
    );
    expect(changes(START, deck)).toEqual([]);
  });
  it('takes several costs and kinds at once, and each comes off by itself', () => {
    const f = { ...START, kinds: ['Event', 'Stage'] as never[], costs: ['1', '10+'] as never[] };
    const found = findCards(cards, f, deck, franky);
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((c) => c.category !== 'Character')).toBe(true);
    expect(found.every((c) => c.cost === 1 || c.cost! >= 10)).toBe(true);
    const on = changes(f, deck);
    expect(on.map((c) => c.label)).toEqual(['Events', 'Stages', 'Cost 1', 'Cost 10+']);
    expect(on[0]!.off.kinds).toEqual(['Stage']);
  });
  it('counts only what the player changed', () => {
    expect(changes({ ...START, legal: false, meta: true }, deck).map((c) => c.label)).toEqual([
      'Not legal in Standard too',
      'In meta lists',
    ]);
  });
  it('without a Leader it lists Leaders only', () => {
    const all = findCards(cards, START, deck, undefined);
    expect(all.every((c) => c.category === 'Leader')).toBe(true);
    expect(resultLine(all.length, START, deck, undefined)).toMatch(/Leaders\. Legal in Standard$/);
  });
});

describe('nothing found: why, and the way out', () => {
  it('names the color that hides it', () => {
    const f = { ...START, query: 'Zeus' };
    const why = whyNothing(cards, f, deck, franky);
    expect(why.title).toBe('No Green or Purple card matches “Zeus”');
    expect(why.why).toBe('One Yellow card does, but Franky’s deck can’t use it.');
    expect(why.label).toBe('Show it');
    expect(findCards(cards, why.next, deck, franky)).toHaveLength(1);
  });
  it('a word no card has: clears the search', () => {
    const why = whyNothing(cards, { ...START, query: 'qqqq' }, deck, franky);
    expect(why.next.query).toBe('');
  });
});

describe('the most copies', () => {
  it('is four, and the deck’s size for a card that says "any number"', () => {
    const any = [...cards.values()].find((c) => /any number of this card/.test(c.effectText))!;
    expect(mostOf(deck, 'OP18-022')).toBe(4);
    expect(mostOf(deck, any.id)).toBe(50);
  });
});

describe('a line of card text', () => {
  it('starts anew where an effect does, though the card is written on one line', () => {
    expect(effectLines(cards.get('EB01-034')!.effectText).map((l) => splitLine(l).tags)).toEqual([
      '[Blocker]',
      "[On Your Opponent's Attack][Once Per Turn]",
    ]);
    // No word is lost, on any card, and no name in brackets starts a line of its own.
    for (const c of cards.values()) {
      const flat = (t: string) => t.replace(/\s+/g, '');
      expect(flat(effectLines(c.effectText).join(' ')), c.id).toBe(flat(c.effectText));
    }
    expect(effectLines('Draw 1 card. [Nami] gains [Rush].')).toHaveLength(1);
  });
  it('has the keywords it opens with over its words', () => {
    expect(splitLine('[On Play] / [When Attacking] Draw 1 card.')).toEqual({
      tags: '[On Play]/[When Attacking]',
      words: 'Draw 1 card.',
    });
    expect(splitLine('[Nami] gains [Rush].')).toEqual({ tags: '', words: '[Nami] gains [Rush].' });
    expect(splitLine('[Blocker]')).toEqual({ tags: '[Blocker]', words: '' });
  });
});
