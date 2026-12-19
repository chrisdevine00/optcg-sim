/**
 * OP03-025 Krieg (Green Character, cost 6, 7000, {Krieg Pirates}/{East Blue}).
 * "[On Play] You may trash 1 card from your hand: K.O. up to 2 of your opponent's rested
 * Characters with a cost of 4 or less. [DON!! x1] This Character gains [Double Attack]."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  charsOf,
  choose,
  chooseNone,
  decline,
  EB,
  handOf,
  kind,
  LD3,
  offeredCards,
  OPP,
  payWith,
  playFromHand,
  pos,
  restedC,
  swing,
  trashOf,
} from './helpers-op03-ind-g2.ts';

const X = 'OP03-025';

/** Play Krieg and trash `pay` from hand. */
function play(g: ReturnType<typeof pos>, pay: string) {
  playFromHand(g, X);
  if (kind(g) === 'optional') accept(g);
  payWith(g, [at(g, 'p1', 'hand', pay)]);
}

describe('OP03-025 Krieg', () => {
  it('trash 1 card: K.O. 2 rested opposing Characters with cost 4 or less', () => {
    const g = pos({ hand: [X, OPP.c1] }, { characters: [restedC(OPP.c4), restedC(OPP.c2)] });
    play(g, OPP.c1);
    choose(g, [at(g, 'p2', 'characters', OPP.c4), at(g, 'p2', 'characters', OPP.c2)]);
    expect(charsOf(g, 'p2')).toEqual([]);
    expect(trashOf(g, 'p1')).toEqual([OPP.c1]);
  });

  it('only rested Characters: an active one is not offered', () => {
    const g = pos({ hand: [X, OPP.c1] }, { characters: [restedC(OPP.c2), OPP.c3] });
    play(g, OPP.c1);
    expect(offeredCards(g)).toEqual([OPP.c2]);
    chooseNone(g);
  });

  it('"cost of 4 or less" is inclusive; a rested cost-5 Character is not offered', () => {
    const g = pos({ hand: [X, OPP.c1] }, { characters: [restedC(OPP.c4), restedC(OPP.c5)] });
    play(g, OPP.c1);
    expect(offeredCards(g)).toEqual([OPP.c4]);
    chooseNone(g);
  });

  it('"up to 2": only two of three rested Characters are K.O.’d', () => {
    const g = pos(
      { hand: [X, OPP.c1] },
      { characters: [restedC(OPP.c1), restedC(OPP.c2), restedC(OPP.c3)] },
    );
    play(g, OPP.c1);
    choose(g, [at(g, 'p2', 'characters', OPP.c1), at(g, 'p2', 'characters', OPP.c2)]);
    expect(charsOf(g, 'p2')).toEqual([OPP.c3]);
  });

  it('"You may": declining the trash cost keeps the hand and K.O.s nothing', () => {
    const g = pos({ hand: [X, OPP.c1] }, { characters: [restedC(OPP.c2)] });
    playFromHand(g, X);
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(handOf(g)).toEqual([OPP.c1]);
    expect(charsOf(g, 'p2')).toEqual([OPP.c2]);
  });

  it('with an empty hand the cost cannot be paid: no K.O.', () => {
    const g = pos({ hand: [X] }, { characters: [restedC(OPP.c2)] });
    playFromHand(g, X);
    if (kind(g) === 'optional') decline(g);
    expect(charsOf(g, 'p2')).toEqual([OPP.c2]);
  });

  it('the cost card is the player’s choice among the hand', () => {
    const g = pos({ hand: [X, OPP.c1, OPP.c7] }, { characters: [restedC(OPP.c2)] });
    play(g, OPP.c7);
    expect(handOf(g)).toEqual([OPP.c1]);
    expect(trashOf(g, 'p1')).toEqual([OPP.c7]);
  });

  it('[DON!! x1] Double Attack: with 1 DON!! given, a hit on the Leader takes 2 Life', () => {
    const g = pos(
      { characters: [{ card: X, don: 1 }], costArea: { active: 9, rested: 0 } },
      { life: [OPP.c1, OPP.c1, OPP.c1, OPP.c1] },
    );
    swing(g, at(g, 'p1', 'characters', X), g.leader('p2'));
    expect(g.zone('p2', 'life')).toHaveLength(2);
  });

  it('without a DON!! attached there is no Double Attack: 1 Life only', () => {
    const g = pos({ characters: [X] }, { life: [OPP.c1, OPP.c1, OPP.c1, OPP.c1] });
    swing(g, at(g, 'p1', 'characters', X), g.leader('p2'));
    expect(g.zone('p2', 'life')).toHaveLength(3);
  });

  it('an East Blue Leader is not needed for this card', () => {
    const g = pos({ leader: LD3.luffy, hand: [X, EB.c1] }, { characters: [restedC(OPP.c1)] });
    play(g, EB.c1);
    choose(g, [at(g, 'p2', 'characters', OPP.c1)]);
    expect(charsOf(g, 'p2')).toEqual([]);
  });
});
