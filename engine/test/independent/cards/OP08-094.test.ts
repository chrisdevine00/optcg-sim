/**
 * OP08-094 Imperial Flame (Black Event, cost 2).
 * "[Main]/[Counter] You may place 3 cards from your trash at the bottom of your deck in any order:
 *  K.O. up to 1 of your opponent's Characters with a cost of 2 or less."
 * "[Trigger] Activate this card's [Main] effect."
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, passBlock, play } from '../helpers.ts';
import {
  canCounterWith,
  chars,
  count,
  deck,
  donOf,
  drive,
  hand,
  kind,
  mine,
  theirs,
  trash,
  triggerHit,
  useCounter,
  V,
} from './helpers-op08-ind-g4.ts';

const FLAME = 'OP08-094';
const T3 = [V.komachiyo, V.sunny, V.gordon];

function main(p2chars: string[], trashCards: string[] = T3) {
  const g = mine({ hand: [FLAME], trash: trashCards }, { characters: p2chars });
  play(g, g.find('p1', 'hand', FLAME));
  return g;
}

describe('OP08-094 Imperial Flame: [Main]/[Counter] place 3 trash cards at the deck bottom: K.O. cost 2 or less', () => {
  it('[Main]: pays 3 trash cards to the bottom of the deck, then K.O.s a cost 2 Character', () => {
    const g = main([V.c2]);
    drive(g, 'p1', {
      want: [...T3.map((c) => g.find('p1', 'trash', c)), g.find('p2', 'characters', V.c2)],
    });
    expect(chars(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2')).toEqual([V.c2]);
    expect(deck(g)).toHaveLength(18);
    expect(deck(g).slice(-3).sort()).toEqual([...T3].sort());
    // The 3 paid cards left the trash; the Event itself (trashed first, CR 8-4-2) stays there.
    expect(trash(g)).toEqual([FLAME]);
  });

  it('boundary: cost 2 is K.O.’d; a cost 3 Character is not offered (it stays)', () => {
    const g = main([V.c3]);
    drive(g, 'p1');
    expect(chars(g, 'p2')).toEqual([V.c3]);
  });

  it('may decline the cost: trash and deck unchanged, no K.O.', () => {
    const g = main([V.c2]);
    act(g, { type: 'optional', accept: false });
    expect(chars(g, 'p2')).toEqual([V.c2]);
    expect(deck(g)).toHaveLength(15);
    expect(trash(g)).toHaveLength(4);
  });

  it('fewer than 3 cards in the trash (the Event itself counts, CR 8-4-2): the cost cannot be paid, no K.O.', () => {
    const g = main([V.c2], [V.komachiyo]);
    drive(g, 'p1');
    expect(chars(g, 'p2')).toEqual([V.c2]);
    expect(deck(g)).toHaveLength(15);
  });

  it('CR 8-4-2: the Event is trashed before it resolves, so 2 other cards plus the Event itself make 3', () => {
    const g = main([V.c2], [V.komachiyo, V.sunny]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c2)] });
    expect(chars(g, 'p2')).toEqual([]);
    expect(deck(g)).toHaveLength(18);
  });

  it('"up to 1": may choose no target after paying (the 3 cards were still placed)', () => {
    const g = main([V.c2]);
    drive(g, 'p1', { want: [] });
    expect(chars(g, 'p2')).toEqual([V.c2]);
  });

  it('only one Character is K.O.’d', () => {
    const g = main([V.c1, V.c2]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c1), g.find('p2', 'characters', V.c2)] });
    expect(chars(g, 'p2')).toHaveLength(1);
  });

  it('[Counter]: during the opponent’s attack, K.O.s the attacking cost 2 Character and no damage is dealt', () => {
    const g = theirs({ hand: [FLAME], trash: T3 }, { characters: [V.c2] });
    attack(g, g.find('p2', 'characters', V.c2), g.leader('p1'));
    passBlock(g);
    expect(kind(g)).toBe('counter');
    expect(canCounterWith(g, g.find('p1', 'hand', FLAME))).toBe(true);
    useCounter(g, g.find('p1', 'hand', FLAME), g.leader('p1'));
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c2)] });
    expect(chars(g, 'p2')).toEqual([]);
    if (decision(g)?.kind === 'counter') act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
    expect(hand(g)).toEqual([]);
    expect(donOf(g, 'p1').active).toBe(8);
  });

  it('[Trigger]: activating it from Life runs the [Main] effect (3 cards from the trash, K.O. cost 2)', () => {
    const g = triggerHit(
      { life: [FLAME, V.gordon, V.gordon, V.gordon], trash: T3 },
      { characters: [V.c2] },
    );
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c2)] });
    expect(chars(g, 'p2')).toEqual([]);
    expect(count(g, 'p1', 'life')).toBe(3);
  });
});
