/**
 * OP03-018 Fire Fist (Red Event, cost 3, {Whitebeard Pirates}).
 * "[Main] You may trash 1 Event from your hand: K.O. up to 1 of your opponent's Characters with
 * 5000 power or less and up to 1 of your opponent's Characters with 4000 power or less."
 * "[Trigger] K.O. up to 1 of your opponent's Characters with 5000 power or less."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  at,
  charsOf,
  choose,
  chooseNone,
  decline,
  donOf,
  handOf,
  kind,
  offeredCards,
  OPP,
  p2Swing,
  passBlock,
  payWith,
  playFromHand,
  pos,
  trashOf,
} from './helpers-op03-ind-g2.ts';

const X = 'OP03-018';
const EVENT = 'OP03-019'; // Fiery Doll, an Event in hand to trash
const LOW = OPP.c2; // OP01-012 Sai, 4000 power
const FIVE = OPP.c3; // OP01-023 Marco, 5000 power
const SIX = OPP.c4; // OP01-018 Hajrudin, 6000 power

/** Play Fire Fist and pay the trash cost with the Event. */
function fire(g: ReturnType<typeof pos>, pay = EVENT) {
  playFromHand(g, X);
  if (kind(g) === 'optional') accept(g);
  payWith(g, [at(g, 'p1', 'hand', pay)]);
}

describe('OP03-018 Fire Fist', () => {
  it('trashes an Event from hand, then K.O.s a 5000-or-less and a different 4000-or-less Character; costs 3', () => {
    const g = pos({ hand: [X, EVENT] }, { characters: [FIVE, LOW] });
    fire(g);
    choose(g, [at(g, 'p2', 'characters', FIVE)]);
    choose(g, [at(g, 'p2', 'characters', LOW)]);
    expect(charsOf(g, 'p2')).toEqual([]);
    expect(trashOf(g, 'p1').sort()).toEqual([EVENT, X].sort());
    expect(donOf(g, 'p1')).toEqual({ active: 7, rested: 3 });
  });

  it('the cost must be an Event: a Character in hand is not offered to trash', () => {
    const g = pos({ hand: [X, EVENT, OPP.c1] }, { characters: [FIVE] });
    playFromHand(g, X);
    if (kind(g) === 'optional') accept(g);
    expect(offeredCards(g)).toEqual([EVENT]);
  });

  it('with no other Event in hand the cost cannot be paid and nothing is K.O.’d', () => {
    const g = pos({ hand: [X, OPP.c1] }, { characters: [FIVE, LOW] });
    playFromHand(g, X);
    if (kind(g) === 'optional') decline(g);
    expect(charsOf(g, 'p2').sort()).toEqual([FIVE, LOW].sort());
    expect(handOf(g)).toEqual([OPP.c1]);
  });

  it('"You may": declining the cost trashes nothing and K.O.s nothing', () => {
    const g = pos({ hand: [X, EVENT] }, { characters: [FIVE] });
    playFromHand(g, X);
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(charsOf(g, 'p2')).toEqual([FIVE]);
    expect(handOf(g)).toEqual([EVENT]);
  });

  it('"5000 or less" is inclusive and a 6000 Character is never offered', () => {
    const g = pos({ hand: [X, EVENT] }, { characters: [FIVE, SIX] });
    fire(g);
    expect(offeredCards(g)).toEqual([FIVE]);
    choose(g, [at(g, 'p2', 'characters', FIVE)]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(charsOf(g, 'p2')).toEqual([SIX]);
  });

  it('the second K.O. is limited to 4000 power: two 5000 Characters lose only one', () => {
    const g = pos({ hand: [X, EVENT] }, { characters: [FIVE, FIVE] });
    fire(g);
    choose(g, [at(g, 'p2', 'characters', FIVE, 0)]);
    if (kind(g) === 'choose') {
      expect(offeredCards(g)).toEqual([]);
      chooseNone(g);
    }
    expect(charsOf(g, 'p2')).toEqual([FIVE]);
  });

  it('two 4000 Characters are both K.O.’d (one per half of the sentence)', () => {
    const g = pos({ hand: [X, EVENT] }, { characters: [LOW, LOW] });
    fire(g);
    const a = at(g, 'p2', 'characters', LOW, 0);
    const b = at(g, 'p2', 'characters', LOW, 1);
    choose(g, [a]);
    choose(g, [b]);
    expect(charsOf(g, 'p2')).toEqual([]);
  });

  it('"up to 1": both halves may be skipped, but the Event cost is still paid', () => {
    const g = pos({ hand: [X, EVENT] }, { characters: [FIVE, LOW] });
    fire(g);
    chooseNone(g);
    if (kind(g) === 'choose') chooseNone(g);
    expect(charsOf(g, 'p2')).toHaveLength(2);
    expect(trashOf(g, 'p1')).toContain(EVENT);
  });

  it('only opposing Characters are targets', () => {
    const g = pos({ hand: [X, EVENT], characters: [LOW] }, { characters: [FIVE] });
    fire(g);
    expect(offeredCards(g)).toEqual([FIVE]);
  });

  it('[Trigger]: K.O. up to 1 opposing Character with 5000 power or less (no cost, no second K.O.)', () => {
    const g = pos({ life: [X, OPP.c1, OPP.c1] }, { characters: [FIVE, SIX, LOW] }, 'p2');
    p2Swing(g, SIX);
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(offeredCards(g)).toEqual([LOW, FIVE].sort());
    choose(g, [at(g, 'p2', 'characters', FIVE)]);
    expect(charsOf(g, 'p2').sort()).toEqual([LOW, SIX].sort());
    expect(kind(g)).not.toBe('choose');
  });
});
