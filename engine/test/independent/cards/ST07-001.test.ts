/**
 * ST07-001 Charlotte Linlin (Yellow Leader, 5000, 5 Life, {The Four Emperors}/{Big Mom Pirates}).
 * "[DON!! x2] [When Attacking] You may add 1 card from the top or bottom of your Life cards to your hand:
 *  If you have 2 or less Life cards, add up to 1 card from your hand to the top of your Life cards."
 * Official Q&A: with 3 Life you can add 1 to hand and then 1 from hand back; with 4 or more Life nothing more happens
 * after the Life card is added to hand; with 0 Life the effect cannot be activated.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  attack,
  chooseNone,
  decline,
  kind,
  LIFE,
  LINLIN,
  option,
  pos,
  resolveHits,
  VN,
  hand,
  choose,
  atMain,
} from './helpers-st0109-ind-g4.ts';

const lifeIds = (g: ReturnType<typeof pos>) => g.zone('p1', 'life').map((c) => c.card);

/** Linlin with `don` DON!! attacks the opposing Leader; p1's Life is `life` (top first). */
function game(life: string[], don = 2, handCards: string[] = [VN.c1, VN.c2]) {
  const g = pos(
    {
      leader: { card: LINLIN, don },
      costArea: { active: 10 - don, rested: 0 },
      hand: handCards,
      life,
    },
    {},
  );
  attack(g, g.leader('p1'), g.leader('p2'));
  return g;
}

describe('ST07-001 Charlotte Linlin', () => {
  it('Q&A: with 3 Life: take the top Life card, then put 1 hand card on top of Life (3 Life again)', () => {
    const g = game([...LIFE]);
    expect(kind(g)).toBe('optional');
    accept(g);
    option(g, 'top');
    expect(lifeIds(g)).toEqual([LIFE[1], LIFE[2]]);
    expect(hand(g).sort()).toEqual([LIFE[0], VN.c1, VN.c2].sort());
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    expect(lifeIds(g)).toEqual([VN.c2, LIFE[1], LIFE[2]]);
    expect(hand(g).sort()).toEqual([LIFE[0], VN.c1].sort());
  });

  it('may take the BOTTOM Life card instead', () => {
    const g = game([...LIFE]);
    accept(g);
    option(g, 'bottom');
    expect(hand(g)).toContain(LIFE[2]);
    expect(lifeIds(g)).toEqual([LIFE[0], LIFE[1]]);
    choose(g, [at(g, 'p1', 'hand', VN.c1)]);
    expect(lifeIds(g)).toEqual([VN.c1, LIFE[0], LIFE[1]]);
  });

  it('the card from hand goes to the TOP of Life, and the Life card it replaces stays below it', () => {
    const g = game([LIFE[0], LIFE[1]]);
    accept(g);
    option(g, 'top');
    choose(g, [at(g, 'p1', 'hand', VN.c1)]);
    expect(lifeIds(g)).toEqual([VN.c1, LIFE[1]]);
  });

  it('"up to 1": may put nothing back, so Life stays 1 lower', () => {
    const g = game([...LIFE]);
    accept(g);
    option(g, 'top');
    chooseNone(g);
    expect(lifeIds(g)).toEqual([LIFE[1], LIFE[2]]);
    expect(hand(g)).toHaveLength(3);
  });

  it('Q&A: with 4 or more Life the Life card still goes to hand, but nothing is put back (3 > 2)', () => {
    const g = game([...LIFE, 'OP01-023']);
    accept(g);
    option(g, 'top');
    expect(lifeIds(g)).toHaveLength(3);
    expect(hand(g)).toHaveLength(3);
    expect(kind(g)).not.toBe('choose');
  });

  it('with 1 Life: taking it leaves 0 Life, which is 2 or less, so a hand card is put back', () => {
    const g = game([LIFE[0]]);
    accept(g);
    if (
      kind(g) === 'choose' &&
      g.legal().some((a) => a.type === 'pick' && typeof a.choice === 'object')
    )
      option(g, 'top');
    choose(g, [at(g, 'p1', 'hand', VN.c1)]);
    expect(lifeIds(g)).toEqual([VN.c1]);
  });

  it('Q&A: with 0 Life it cannot be activated (nothing is asked)', () => {
    const g = game([]);
    expect(kind(g)).not.toBe('optional');
    resolveHits(g);
    expect(hand(g)).toHaveLength(2);
  });

  it('"You may": declining leaves Life and hand untouched', () => {
    const g = game([...LIFE]);
    decline(g);
    expect(lifeIds(g)).toEqual([...LIFE]);
    expect(hand(g)).toHaveLength(2);
    resolveHits(g);
  });

  it('[DON!! x2]: with only 1 DON!! attached the effect is not offered', () => {
    const g = game([...LIFE], 1);
    expect(kind(g)).not.toBe('optional');
    expect(atMain(g)).toBe(false);
    resolveHits(g);
    expect(lifeIds(g)).toEqual([...LIFE]);
  });
});
