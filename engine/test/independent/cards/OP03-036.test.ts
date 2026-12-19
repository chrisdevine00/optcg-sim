/**
 * OP03-036 Out-of-the-Bag (Green Event, cost 3, {East Blue}/{Black Cat Pirates}).
 * "[Main] You may rest 1 of your [East Blue] type Characters: Set up to 1 of your [Kuro] cards as active."
 * "[Trigger] K.O. up to 1 of your opponent's rested Characters with a cost of 3 or less."
 * Q&A: "your [Kuro]" refers to both my Leader [Kuro] and my Character [Kuro] cards.
 */
import { describe, expect, it } from 'vitest';
import { choices } from './kit.ts';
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
  isRest,
  kind,
  LD3,
  offeredCards,
  OPP,
  p2Swing,
  passBlock,
  payWith,
  playFromHand,
  pos,
  restedC,
} from './helpers-op03-ind-g2.ts';

const X = 'OP03-036';
const KURO_C = EB.kuro6; // OP04-023 Kuro (Character, East Blue)

/** Play the Event and pay the cost by resting `cost`. */
function play(g: ReturnType<typeof pos>, cost: string) {
  playFromHand(g, X);
  if (kind(g) === 'optional') accept(g);
  payWith(g, [at(g, 'p1', 'characters', cost)]);
}

describe('OP03-036 Out-of-the-Bag', () => {
  it('rest an {East Blue} Character: my rested [Kuro] Leader is set active; costs 3', () => {
    const g = pos(
      { leader: { card: LD3.kuro, rested: true } as never, hand: [X], characters: [EB.c1] },
      {},
    );
    play(g, EB.c1);
    choose(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(isRest(g, 'p1', EB.c1)).toBe(true);
    expect(donOf(g, 'p1')).toEqual({ active: 7, rested: 3 });
  });

  it('Q&A: a [Kuro] Character card is also a legal target and is set active', () => {
    const g = pos({ leader: LD3.kuro, hand: [X], characters: [EB.c1, restedC(KURO_C)] }, {});
    play(g, EB.c1);
    expect(offeredCards(g)).toContain(KURO_C);
    choose(g, [at(g, 'p1', 'characters', KURO_C)]);
    expect(isRest(g, 'p1', KURO_C)).toBe(false);
  });

  it('Q&A: both the Leader [Kuro] and a Character [Kuro] are offered together', () => {
    const g = pos(
      {
        leader: { card: LD3.kuro, rested: true } as never,
        hand: [X],
        characters: [EB.c1, restedC(KURO_C)],
      },
      {},
    );
    play(g, EB.c1);
    const offered = choices(g);
    expect(offered).toContain(g.leader('p1'));
    expect(offered).toContain(at(g, 'p1', 'characters', KURO_C));
    chooseNone(g);
  });

  it('only [Kuro] cards: another {East Blue} Character is not offered', () => {
    const g = pos(
      { leader: LD3.kuro, hand: [X], characters: [EB.c1, restedC(EB.c2), restedC(KURO_C)] },
      {},
    );
    play(g, EB.c1);
    expect(offeredCards(g)).not.toContain(EB.c2);
    expect(offeredCards(g)).not.toContain(EB.c1);
    chooseNone(g);
  });

  it('the cost must be an {East Blue} Character: a Character of another type cannot pay it', () => {
    const g = pos({ leader: LD3.kuro, hand: [X], characters: [OPP.c1] }, {});
    playFromHand(g, X);
    if (kind(g) === 'optional') decline(g);
    expect(isRest(g, 'p1', OPP.c1)).toBe(false);
    expect(kind(g)).toBe('main');
  });

  it('the cost must be paid with an active Character: a rested {East Blue} Character cannot pay it', () => {
    const g = pos(
      {
        leader: { card: LD3.kuro, rested: true } as never,
        hand: [X],
        characters: [restedC(EB.c1)],
      },
      {},
    );
    playFromHand(g, X);
    if (kind(g) === 'optional') decline(g);
    expect(g.card(g.leader('p1')).rested).toBe(true);
  });

  it('"You may": declining the cost rests nothing and sets nothing active', () => {
    const g = pos(
      { leader: { card: LD3.kuro, rested: true } as never, hand: [X], characters: [EB.c1] },
      {},
    );
    playFromHand(g, X);
    expect(kind(g)).toBe('optional');
    decline(g);
    expect(isRest(g, 'p1', EB.c1)).toBe(false);
    expect(g.card(g.leader('p1')).rested).toBe(true);
  });

  it('"up to 1": the cost is still paid if no [Kuro] is chosen', () => {
    const g = pos(
      { leader: { card: LD3.kuro, rested: true } as never, hand: [X], characters: [EB.c1] },
      {},
    );
    play(g, EB.c1);
    chooseNone(g);
    expect(isRest(g, 'p1', EB.c1)).toBe(true);
    expect(g.card(g.leader('p1')).rested).toBe(true);
  });

  it('the opponent’s [Kuro] is not a legal target', () => {
    const g = pos(
      { leader: LD3.kuro, hand: [X], characters: [EB.c1] },
      { characters: [restedC(KURO_C)] },
    );
    play(g, EB.c1);
    expect(offeredCards(g)).not.toContain(KURO_C);
    if (kind(g) === 'choose') chooseNone(g);
  });

  it('[Trigger]: K.O. a rested opposing Character with cost 3 or less (cost 4 is not offered)', () => {
    const g = pos(
      { life: [X, OPP.c1, OPP.c1] },
      { characters: [OPP.c5, restedC(OPP.c3), restedC(OPP.c4)] },
      'p2',
    );
    p2Swing(g, OPP.c5);
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(offeredCards(g)).toEqual([OPP.c3]);
    choose(g, [at(g, 'p2', 'characters', OPP.c3)]);
    expect(charsOf(g, 'p2').sort()).toEqual([OPP.c4, OPP.c5].sort());
  });
});
