/**
 * OP08-104 Charlotte Poire (Yellow Character, cost 1, 2000, Counter +1000, {Big Mom Pirates}).
 * No effect text. "[Trigger] You may trash 1 card from your hand: Play this card. Then, draw 1 card."
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import {
  chars,
  count,
  deck,
  drive,
  hand,
  kind,
  mine,
  trash,
  triggerHit,
  V,
} from './helpers-op08-ind-g4.ts';

const POIRE = 'OP08-104';
const LIFE = [POIRE, V.gordon, V.gordon, V.gordon];

describe('OP08-104 Charlotte Poire: [Trigger] trash 1 from hand: play this card, then draw 1', () => {
  it('activated and paid: Poire is played, one hand card is trashed, 1 card is drawn', () => {
    const g = triggerHit({ life: LIFE, hand: [V.c3] });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c3)] });
    expect(chars(g)).toEqual([POIRE]);
    expect(trash(g)).toEqual([V.c3]);
    expect(deck(g)).toHaveLength(14);
    expect(hand(g)).toHaveLength(1);
    expect(count(g, 'p1', 'life')).toBe(3);
  });

  it('the card drawn is the top card of the deck', () => {
    const g = triggerHit({ life: LIFE, hand: [V.c3], deck: [V.c7, ...Array(14).fill(V.gordon)] });
    act(g, { type: 'trigger', activate: true });
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c3)] });
    expect(hand(g)).toEqual([V.c7]);
  });

  it('declining the [Trigger]: Poire goes to the hand, nothing is played or drawn', () => {
    const g = triggerHit({ life: LIFE, hand: [V.c3] });
    act(g, { type: 'trigger', activate: false });
    expect(hand(g).sort()).toEqual([POIRE, V.c3].sort());
    expect(chars(g)).toEqual([]);
    expect(deck(g)).toHaveLength(15);
  });

  it('empty hand: the cost cannot be paid, so activating the [Trigger] is not offered and Poire cannot be played', () => {
    const g = triggerHit({ life: LIFE, hand: [] });
    expect(kind(g)).toBe('trigger');
    expect(g.legal().some((a) => a.type === 'trigger' && a.activate)).toBe(false);
    act(g, { type: 'trigger', activate: false });
    expect(chars(g)).toEqual([]);
    expect(deck(g)).toHaveLength(15);
    expect(hand(g)).toEqual([POIRE]);
  });

  it('only one hand card is trashed, the rest stays', () => {
    const g = triggerHit({ life: LIFE, hand: [V.c3, V.c4, V.c5] });
    act(g, { type: 'trigger', activate: true });
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c4)] });
    expect(trash(g)).toEqual([V.c4]);
    expect(hand(g)).toHaveLength(3);
  });

  it('played by the Trigger, Poire enters active (it can block on this turn)', () => {
    const g = triggerHit({ life: LIFE, hand: [V.c3] });
    act(g, { type: 'trigger', activate: true });
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c3)] });
    expect(g.card(g.find('p1', 'characters', POIRE)).rested).toBe(false);
  });

  it('as an ordinary play from hand Poire has no [On Play]: no draw', () => {
    const g = mine({ hand: [POIRE] });
    play(g, g.find('p1', 'hand', POIRE));
    expect(kind(g)).toBe('main');
    expect(deck(g)).toHaveLength(15);
    expect(chars(g)).toEqual([POIRE]);
  });
});
