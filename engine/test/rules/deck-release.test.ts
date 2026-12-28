/**
 * The release gate (design 2026-12-24): a card with a date still ahead may not go in a Standard or
 * Extra deck unless the deck allows preview cards. The caller says what day it is.
 */
import { deckPool } from '../support/random-deck.ts';
import { describe, expect, it } from 'vitest';
import type { Card } from '@optcg/cards';
import { deckErrors, deckIssues, type DeckFormat, type DeckSpec } from '../../src/index.ts';
import { cards } from '../fixtures/index.ts';

const all = cards();
const LEADER = 'OP01-001';
const OUT = 'OP01-016';
const deck: DeckSpec = { leader: LEADER, main: [OUT] };
const DATE = '2027-01-29';

const dated =
  (...ids: string[]) =>
  (id: string): Card | undefined => {
    const card = all(id);
    return card && ids.includes(id) ? { ...card, availableFrom: DATE } : card;
  };

const unreleased = (
  today: string | undefined,
  over: Partial<DeckSpec> = {},
  f: DeckFormat = 'standard',
  ids = [OUT],
) =>
  deckIssues({ ...deck, ...over }, dated(...ids), f, undefined, undefined, today).filter(
    (i) => i.code === 'unreleased',
  );

describe('release gate', () => {
  it('stops an unreleased card in Standard and Extra, naming the date', () => {
    for (const f of ['standard', 'extra'] as const) {
      const found = unreleased('2027-01-28', {}, f);
      expect(found.map((i) => [i.severity, i.cards])).toEqual([['error', [OUT]]]);
      expect(found[0]!.message).toContain(DATE);
    }
  });

  it('lets it in on its release day', () => {
    expect(unreleased(DATE)).toEqual([]);
  });

  it('lets it in when the deck allows preview cards', () => {
    expect(unreleased('2027-01-28', { allowPreview: true })).toEqual([]);
  });

  it('catches an unreleased Leader', () => {
    expect(unreleased('2027-01-28', {}, 'standard', [LEADER]).map((i) => i.cards)).toEqual([
      [LEADER],
    ]);
  });

  it('does not apply in Free, or when no day is given', () => {
    expect(unreleased('2027-01-28', {}, 'free')).toEqual([]);
    expect(unreleased(undefined)).toEqual([]);
    expect(
      deckErrors(deck, dated(OUT), 'standard', undefined, '2027-01-28').map((i) => i.code),
    ).toContain('unreleased');
  });

  it('an unreleased card in an allowing deck is not warned about for a block not yet cited', () => {
    const unknown = (id: string): Card | undefined => {
      const card = dated(OUT)(id);
      return card && id === OUT
        ? { ...card, legality: { ...card.legality, standard: { status: 'unknown' } } }
        : card;
    };
    const issues = (allowPreview: boolean) =>
      deckIssues({ ...deck, allowPreview }, unknown, 'standard', undefined, undefined, '2027-01-28')
        .map((i) => i.code)
        .filter((c) => c === 'legalityUnknown');
    expect(issues(true)).toEqual([]);
    expect(issues(false)).toEqual(['legalityUnknown']);
  });
});

describe('random test decks', () => {
  it('never draw a preview card', () => {
    const card = dated(OUT)(OUT)!;
    const pool = deckPool([{ cards: [card, { ...card, preview: 'revealed' }] }], 'extra');
    expect([...pool.leaders, ...pool.others]).toEqual([card]);
  });
});
