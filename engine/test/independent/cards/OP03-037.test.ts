/**
 * OP03-037 Tooth Attack (Green Event, cost 1, {Fish-Man}/{Arlong Pirates}/{East Blue}).
 * "[Main] You may rest 1 of your [East Blue] type Characters: K.O. up to 1 of your opponent's rested
 * Characters with a cost of 3 or less."
 * "[Trigger] Play up to 1 Character card with a cost of 4 or less and a [Trigger] from your hand."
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
  EB,
  handOf,
  isRest,
  kind,
  offeredCards,
  OPP,
  p2Swing,
  passBlock,
  payWith,
  playFromHand,
  pos,
  restedC,
  SPEED,
} from './helpers-op03-ind-g2.ts';

const X = 'OP03-037';
const HATCHAN = 'OP03-033'; // cost 4, has a [Trigger]
const SATORI = 'OP05-105'; // cost 5, has a [Trigger]

function play(g: ReturnType<typeof pos>, cost: string) {
  playFromHand(g, X);
  if (kind(g) === 'optional') accept(g);
  payWith(g, [at(g, 'p1', 'characters', cost)]);
}

/** p2 hits my Leader and the top Life card is Tooth Attack; Trigger is activated. */
function trig(hand: string[]) {
  const g = pos({ hand, life: [X, OPP.c1, OPP.c1] }, { characters: [OPP.c5] }, 'p2');
  p2Swing(g, OPP.c5);
  passBlock(g);
  act(g, { type: 'endCounter' });
  act(g, { type: 'trigger', activate: true });
  return g;
}

describe('OP03-037 Tooth Attack', () => {
  it('[Main]: rest an {East Blue} Character, then K.O. a rested opposing Character with cost 3 or less; costs 1', () => {
    const g = pos({ hand: [X], characters: [EB.c1] }, { characters: [restedC(OPP.c3)] });
    play(g, EB.c1);
    choose(g, [at(g, 'p2', 'characters', OPP.c3)]);
    expect(charsOf(g, 'p2')).toEqual([]);
    expect(isRest(g, 'p1', EB.c1)).toBe(true);
    expect(donOf(g, 'p1')).toEqual({ active: 9, rested: 1 });
  });

  it('only rested targets with cost 3 or less: active cost-2 and rested cost-4 are not offered', () => {
    const g = pos(
      { hand: [X], characters: [EB.c1] },
      { characters: [OPP.c2, restedC(OPP.c4), restedC(OPP.c3)] },
    );
    play(g, EB.c1);
    expect(offeredCards(g)).toEqual([OPP.c3]);
    chooseNone(g);
  });

  it('the cost needs an {East Blue} Character: a Character of another type cannot pay it', () => {
    const g = pos({ hand: [X], characters: [OPP.c1] }, { characters: [restedC(OPP.c2)] });
    playFromHand(g, X);
    if (kind(g) === 'optional') decline(g);
    expect(charsOf(g, 'p2')).toEqual([OPP.c2]);
    expect(isRest(g, 'p1', OPP.c1)).toBe(false);
  });

  it('a rested {East Blue} Character cannot pay the cost', () => {
    const g = pos({ hand: [X], characters: [restedC(EB.c1)] }, { characters: [restedC(OPP.c2)] });
    playFromHand(g, X);
    if (kind(g) === 'optional') decline(g);
    expect(charsOf(g, 'p2')).toEqual([OPP.c2]);
  });

  it('"You may": declining the cost leaves the {East Blue} Character active and K.O.s nothing', () => {
    const g = pos({ hand: [X], characters: [EB.c1] }, { characters: [restedC(OPP.c2)] });
    playFromHand(g, X);
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(isRest(g, 'p1', EB.c1)).toBe(false);
    expect(charsOf(g, 'p2')).toEqual([OPP.c2]);
  });

  it('"up to 1": only one of two eligible Characters is K.O.’d', () => {
    const g = pos(
      { hand: [X], characters: [EB.c1] },
      { characters: [restedC(OPP.c2), restedC(OPP.c3)] },
    );
    play(g, EB.c1);
    choose(g, [at(g, 'p2', 'characters', OPP.c3)]);
    expect(charsOf(g, 'p2')).toEqual([OPP.c2]);
  });

  it('with two {East Blue} Characters the player picks which one is rested', () => {
    const g = pos({ hand: [X], characters: [EB.c1, EB.c2] }, { characters: [restedC(OPP.c2)] });
    play(g, EB.c2);
    choose(g, [at(g, 'p2', 'characters', OPP.c2)]);
    expect(isRest(g, 'p1', EB.c2)).toBe(true);
    expect(isRest(g, 'p1', EB.c1)).toBe(false);
  });

  it('[Trigger]: plays a Character with cost 4 or less and a [Trigger] from hand (cost 4 Hatchan), for free', () => {
    const g = trig([HATCHAN, SPEED]);
    expect(offeredCards(g)).toEqual([HATCHAN, SPEED].sort());
    choose(g, [at(g, 'p1', 'hand', HATCHAN)]);
    expect(charsOf(g, 'p1')).toEqual([HATCHAN]);
    expect(donOf(g, 'p1')).toEqual({ active: 10, rested: 0 });
    expect(handOf(g)).toEqual([SPEED]);
  });

  it('[Trigger]: a Character with no [Trigger], or with cost 5, is not offered', () => {
    const g = trig([OPP.c1, SATORI, SPEED]);
    expect(offeredCards(g)).toEqual([SPEED]);
    chooseNone(g);
    expect(charsOf(g, 'p1')).toEqual([]);
  });

  it('[Trigger]: "up to 1": only one of two eligible cards is played', () => {
    const g = trig([HATCHAN, SPEED]);
    choose(g, [at(g, 'p1', 'hand', SPEED)]);
    expect(charsOf(g, 'p1')).toEqual([SPEED]);
    expect(handOf(g)).toEqual([HATCHAN]);
  });
});
