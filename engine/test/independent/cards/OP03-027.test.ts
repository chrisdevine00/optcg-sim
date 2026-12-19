/**
 * OP03-027 Sham (Green Character, cost 3, 4000, Counter +1000, {East Blue}/{Black Cat Pirates}).
 * "[On Play] If your Leader has the [East Blue] type, rest up to 1 of your opponent's Characters
 * with a cost of 2 or less and, if you don't have [Buchi], play up to 1 [Buchi] from your hand."
 * Q&A: a Leader without {East Blue} and no [Buchi] on the field cannot play [Buchi] with this effect.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  charsOf,
  choose,
  chooseNone,
  deckOf,
  donOf,
  handOf,
  isRest,
  kind,
  LD3,
  offeredCards,
  OPP,
  playFromHand,
  pos,
} from './helpers-op03-ind-g2.ts';

const X = 'OP03-027';
const BUCHI = 'OP03-034'; // Green, cost 4, 5000, [On Play] K.O. rested opposing cost <= 2

/** Answer the "play up to 1 [Buchi] from your hand" pick, if it is the pending decision. */
function pickBuchi(g: ReturnType<typeof pos>) {
  if (kind(g) === 'choose' && offeredCards(g).every((c) => c === BUCHI)) {
    choose(g, [at(g, 'p1', 'hand', BUCHI)]);
  }
}
/** Buchi's own [On Play] (K.O. a rested cost-2 Character) may ask for a target: take none. */
function skipBuchiTarget(g: ReturnType<typeof pos>) {
  if (kind(g) === 'choose') chooseNone(g);
}

describe('OP03-027 Sham', () => {
  it('East Blue Leader: rests an opposing cost-2 Character and plays Buchi from hand for free', () => {
    const g = pos({ leader: LD3.kuro, hand: [X, BUCHI] }, { characters: [OPP.c2] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c2)]);
    pickBuchi(g);
    skipBuchiTarget(g);
    expect(charsOf(g, 'p1').sort()).toEqual([BUCHI, X].sort());
    expect(handOf(g)).toEqual([]);
    expect(donOf(g, 'p1')).toEqual({ active: 7, rested: 3 }); // only Sham’s own cost
  });

  it('"cost of 2 or less": a cost-3 Character is not offered, a cost-2 one is', () => {
    const g = pos({ leader: LD3.kuro, hand: [X] }, { characters: [OPP.c2, OPP.c3] });
    playFromHand(g, X);
    expect(offeredCards(g)).toEqual([OPP.c2]);
    chooseNone(g);
  });

  it('Q&A: if I already have [Buchi] on my field, no second Buchi is played from hand', () => {
    const g = pos(
      { leader: LD3.kuro, hand: [X, BUCHI], characters: [BUCHI] },
      { characters: [OPP.c1] },
    );
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c1)]);
    expect(charsOf(g, 'p1').sort()).toEqual([BUCHI, X].sort());
    expect(handOf(g)).toEqual([BUCHI]);
  });

  it('Q&A: with a Leader that is not East Blue, nothing is rested and Buchi is not played', () => {
    const g = pos({ leader: LD3.kid, hand: [X, BUCHI] }, { characters: [OPP.c1] });
    playFromHand(g, X);
    if (kind(g) === 'choose') chooseNone(g);
    expect(isRest(g, 'p2', OPP.c1)).toBe(false);
    expect(charsOf(g, 'p1')).toEqual([X]);
    expect(handOf(g)).toEqual([BUCHI]);
  });

  it('Buchi comes only from the hand: one in the deck is not played', () => {
    const g = pos(
      { leader: LD3.kuro, hand: [X], deck: [BUCHI, OPP.c1, OPP.c1] },
      { characters: [OPP.c1] },
    );
    playFromHand(g, X);
    if (kind(g) === 'choose') chooseNone(g);
    expect(charsOf(g, 'p1')).toEqual([X]);
    expect(deckOf(g)[0]).toBe(BUCHI);
  });

  it('"up to 1": with two Buchi in hand only one is played', () => {
    const g = pos({ leader: LD3.kuro, hand: [X, BUCHI, BUCHI] }, { characters: [OPP.c1] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c1)]);
    pickBuchi(g);
    skipBuchiTarget(g);
    expect(charsOf(g, 'p1').filter((c) => c === BUCHI)).toHaveLength(1);
    expect(handOf(g)).toEqual([BUCHI]);
  });

  it('the played Buchi’s own [On Play] fires: it K.O.s the Character Sham just rested (cost 1)', () => {
    const g = pos({ leader: LD3.kuro, hand: [X, BUCHI] }, { characters: [OPP.c1] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c1)]);
    pickBuchi(g);
    choose(g, [at(g, 'p2', 'characters', OPP.c1)]); // Buchi: K.O. up to 1 rested cost <= 2
    expect(charsOf(g, 'p2')).toEqual([]);
  });

  it('"up to 1": choosing no Character to rest still plays Buchi', () => {
    const g = pos({ leader: LD3.kuro, hand: [X, BUCHI] }, { characters: [OPP.c2] });
    playFromHand(g, X);
    chooseNone(g);
    pickBuchi(g);
    skipBuchiTarget(g);
    expect(charsOf(g, 'p1')).toContain(BUCHI);
    expect(isRest(g, 'p2', OPP.c2)).toBe(false);
  });

  it('with no opposing Characters Buchi is still played from hand', () => {
    const g = pos({ leader: LD3.kuro, hand: [X, BUCHI] }, {});
    playFromHand(g, X);
    pickBuchi(g);
    skipBuchiTarget(g);
    expect(charsOf(g, 'p1')).toContain(BUCHI);
  });

  it('only one opposing Character is rested', () => {
    const g = pos({ leader: LD3.kuro, hand: [X] }, { characters: [OPP.c1, OPP.c2] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c1)]);
    expect(isRest(g, 'p2', OPP.c2)).toBe(false);
  });
});
