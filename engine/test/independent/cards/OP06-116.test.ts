/**
 * OP06-116 Reject (Yellow Event, cost 4, {Sky Island}/{Shandian Warrior}).
 * Text: "[Main] Choose one:
 *  - K.O. up to 1 of your opponent's Characters with a cost of 5 or less.
 *  - If your opponent has 1 Life card, deal 1 damage to your opponent.
 *  Then, add 1 card from the top of your Life cards to your hand.
 * [Trigger] Draw 1 card."
 * Q&A (OP06-116): choosing the damage mode when the opponent does not have exactly 1 Life: you cannot add the Life card
 * (the "Then" belongs to the damage mode). So the first mode adds nothing to the hand.
 */
import { describe, expect, it } from 'vitest';
import { act } from '../helpers.ts';
import {
  C,
  mine,
  theirs,
  zone,
  n,
  pickMode,
  offeredIds,
  choose,
  kind,
  drive,
  hitAndTrigger,
  takeDamage,
} from './helpers-op06-ind-g4.ts';

const REJ = 'OP06-116';
const LIFE = [C.c1, C.c2, C.c3, C.c4];

function play(p1: Parameters<typeof mine>[0] = {}, p2: Parameters<typeof mine>[1] = {}) {
  const g = mine({ hand: [REJ], life: LIFE, ...p1 }, p2);
  act(g, { type: 'playCard', card: g.find('p1', 'hand', REJ) });
  return g;
}

describe('OP06-116 Reject: K.O. a cost-5-or-less Character, or deal 1 damage to an opponent at 1 Life', () => {
  it('mode 1 offers only opposing Characters with cost 5 or less', () => {
    const g = play({ characters: [C.c1] }, { characters: [C.c3, C.c5, C.c6] });
    pickMode(g, 'K.O.');
    expect(offeredIds(g)).toEqual([C.c3, C.c5].sort());
  });

  it("mode 1: the chosen Character is K.O.'d", () => {
    const g = play({}, { characters: [C.c5, C.c6] });
    pickMode(g, 'K.O.');
    choose(g, [g.find('p2', 'characters', C.c5)]);
    expect(zone(g, 'p2', 'characters')).toEqual([C.c6]);
    expect(zone(g, 'p2', 'trash')).toEqual([C.c5]);
  });

  // DISAGREEMENT (see DISAGREEMENTS-OP-06-g4.md): the engine also adds the Life card to the hand after mode 1.
  it.fails(
    'mode 1 adds nothing from our Life to the hand (the "Then" is part of the damage mode)',
    () => {
      const g = play({}, { characters: [C.c5] });
      pickMode(g, 'K.O.');
      choose(g, [g.find('p2', 'characters', C.c5)]);
      expect(g.life('p1')).toBe(4);
      expect(zone(g, 'p1', 'hand')).toEqual([]);
    },
  );

  it('mode 1 "up to 1": may K.O. nobody', () => {
    const g = play({}, { characters: [C.c5] });
    pickMode(g, 'K.O.');
    choose(g, []);
    expect(zone(g, 'p2', 'characters')).toEqual([C.c5]);
    expect(kind(g)).toBe('main');
  });

  it('mode 2 with the opponent at exactly 1 Life: 1 damage, then 1 Life of ours goes to hand', () => {
    const g = play({}, { life: [C.c5] });
    pickMode(g, 'deal 1 damage');
    takeDamage(g); // the opponent is asked about the [Trigger] of the Life card: declines
    expect(g.life('p2')).toBe(0);
    expect(zone(g, 'p2', 'hand')).toEqual([C.c5]);
    drive(g, 'p1');
    expect(g.life('p1')).toBe(3);
    expect(zone(g, 'p1', 'hand')).toEqual([C.c1]);
  });

  it('Q&A: mode 2 with the opponent at 2 Life: no damage and no Life card is added to our hand', () => {
    const g = play({}, { life: [C.c5, C.c6] });
    pickMode(g, 'deal 1 damage');
    drive(g, 'p1');
    expect(g.life('p2')).toBe(2);
    expect(g.life('p1')).toBe(4);
    expect(zone(g, 'p1', 'hand')).toEqual([]);
  });

  it('mode 2 with the opponent at 0 Life: nothing happens either', () => {
    const g = play({}, { life: [] });
    pickMode(g, 'deal 1 damage');
    drive(g, 'p1');
    expect(g.life('p1')).toBe(4);
    expect(zone(g, 'p1', 'hand')).toEqual([]);
  });

  it('the Event goes to the trash after use', () => {
    const g = play({}, { characters: [C.c5] });
    pickMode(g, 'K.O.');
    choose(g, [g.find('p2', 'characters', C.c5)]);
    expect(zone(g, 'p1', 'trash')).toEqual([REJ]);
  });

  it('[Trigger]: draw 1 card', () => {
    const g = theirs({ life: [REJ, C.c1, C.c2, C.c3], deck: [C.c4, C.c5] }, {});
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    expect(n(g, 'p1', 'hand')).toBe(1);
    expect(n(g, 'p1', 'deck')).toBe(1);
    expect(zone(g, 'p1', 'trash')).toContain(REJ);
  });
});
