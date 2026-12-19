/**
 * OP02-052 Cabaji (Blue Character, cost 2, 3000, Counter 1000, type Buggy Pirates).
 *
 * Card text: "[On Play] If you have [Mohji], draw 2 cards and trash 1 card from your hand."
 *
 * Rules: "[Mohji]" is an exact card name (CR 2-1-2) and means a card you have on the field; cards in
 * hand or trash are not "had". The trash is mandatory and exactly 1 card.
 */
import { describe, expect, it } from 'vitest';
import { decision, play } from '../helpers.ts';
import {
  BLUE,
  choiceCards,
  choose,
  count,
  kind,
  myTurn,
  RED,
  side,
  sortedIds,
  VAN,
} from './kit.ts';
import { SC } from './helpers-op02-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

const CABAJI = 'OP02-052';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.crocLeader, BLUE, {
      hand: [CABAJI, VAN.sai],
      costArea: { active: 2, rested: 0 },
      deck: [VAN.marco, VAN.thatch, ...Array.from({ length: 12 }, () => BLUE)],
      characters: [SC.mohji],
      ...p1,
    }),
    side(SC.luffy, RED, p2),
  );
}

describe('OP02-052 Cabaji: [On Play] if you have [Mohji], draw 2 and trash 1', () => {
  it('with a [Mohji]: draws 2, then trashes 1 card of your choice from the hand', () => {
    const g = game();
    play(g, g.find('p1', 'hand', CABAJI));
    expect(count(g, 'p1', 'hand')).toBe(3);
    expect(count(g, 'p1', 'deck')).toBe(12);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'hand', VAN.sai)]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.marco, VAN.thatch].sort());
    expect(sortedIds(g, 'p1', 'trash')).toEqual([VAN.sai]);
  });

  it('the trash happens after the draw: a just-drawn card can be trashed', () => {
    const g = game();
    play(g, g.find('p1', 'hand', CABAJI));
    expect(choiceCards(g)).toEqual([VAN.marco, VAN.sai, VAN.thatch].sort());
    choose(g, [g.find('p1', 'hand', VAN.thatch)]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([VAN.thatch]);
  });

  it('the trash is exactly 1 card and is not optional', () => {
    const g = game();
    play(g, g.find('p1', 'hand', CABAJI));
    const d = decision(g)!;
    expect([d.min, d.max]).toEqual([1, 1]);
  });

  it('without a [Mohji]: nothing is drawn and nothing is trashed', () => {
    const g = game({ characters: [VAN.marco] });
    play(g, g.find('p1', 'hand', CABAJI));
    expect(kind(g)).toBe('main');
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.sai]);
    expect(count(g, 'p1', 'deck')).toBe(14);
    expect(count(g, 'p1', 'trash')).toBe(0);
  });

  it('a [Mohji] in hand does not count', () => {
    const g = game({ characters: [], hand: [CABAJI, SC.mohji] });
    play(g, g.find('p1', 'hand', CABAJI));
    expect(kind(g)).toBe('main');
    expect(count(g, 'p1', 'hand')).toBe(1);
  });

  it('a [Mohji] in the trash does not count', () => {
    const g = game({ characters: [], trash: [SC.mohji] });
    play(g, g.find('p1', 'hand', CABAJI));
    expect(kind(g)).toBe('main');
    expect(count(g, 'p1', 'hand')).toBe(1);
  });

  it('the opponent’s [Mohji] does not count', () => {
    const g = game({ characters: [] }, { characters: [SC.mohji] });
    play(g, g.find('p1', 'hand', CABAJI));
    expect(kind(g)).toBe('main');
    expect(count(g, 'p1', 'hand')).toBe(1);
  });

  it('a rested [Mohji] counts', () => {
    const g = game({ characters: [{ card: SC.mohji, rested: true }] });
    play(g, g.find('p1', 'hand', CABAJI));
    expect(kind(g)).toBe('choose');
    expect(count(g, 'p1', 'hand')).toBe(3);
  });

  it('any card named [Mohji] counts, not only the blue cost 1 one', () => {
    const g = game({ characters: ['OP15-018'] });
    play(g, g.find('p1', 'hand', CABAJI));
    expect(kind(g)).toBe('choose');
    expect(count(g, 'p1', 'hand')).toBe(3);
  });
});
