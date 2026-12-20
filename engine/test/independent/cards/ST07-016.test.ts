/**
 * ST07-016 Power Mochi (Yellow Event, cost 1, {Big Mom Pirates}).
 * "[Counter] Look at up to 1 card from the top of your or your opponent's Life cards, and place it at the top
 *  or bottom of the Life cards. Then, up to 1 of your Leader or Character cards gains +2000 power during this battle.
 *  [Trigger] Draw 1 card, look at up to 1 card from the top of your or your opponent's Life cards, and place it
 *  at the top or bottom of the Life cards."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  attack,
  canCounterWith,
  choose,
  chooseNone,
  decision,
  dons,
  hand,
  kind,
  LIFE,
  option,
  passBlock,
  pos,
  trash,
  VN,
} from './helpers-st0109-ind-g5.ts';

const U = 'ST07-016';
const P2_LIFE = ['OP01-006', 'OP07-006', 'OP01-077'];
const lifeOf = (g: ReturnType<typeof pos>, p: 'p1' | 'p2') => g.zone(p, 'life').map((c) => c.card);

/** p2's 6000 power Character attacks p1's 5000 Leader; stops in the Counter Step. */
function counterStep(p1: Parameters<typeof pos>[0] = {}) {
  const g = pos(
    { hand: [U], life: [...LIFE], deck: [VN.c1, VN.c2], characters: [VN.c3], ...p1 },
    { characters: [VN.c4], life: P2_LIFE },
    'p2',
  );
  attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
  passBlock(g);
  return g;
}

/** Use the Event as a [Counter]. */
const useIt = (g: ReturnType<typeof pos>) =>
  act(g, { type: 'activate', card: at(g, 'p1', 'hand', U), ability: 'counter' });

describe('ST07-016 Power Mochi', () => {
  it('[Counter] is usable in the Counter Step', () => {
    const g = counterStep();
    expect(canCounterWith(g, at(g, 'p1', 'hand', U))).toBe(true);
  });

  it('is not usable as a [Counter] during your own Main Phase', () => {
    const g = pos({ hand: [U], life: [...LIFE] }, {});
    expect(atMain(g)).toBe(true);
    expect(g.legal().some((a) => a.type === 'activate' && a.card === at(g, 'p1', 'hand', U))).toBe(
      false,
    );
  });

  it('own Life, top: the Life order is unchanged and the Leader gets +2000, stopping the 6000 attacker', () => {
    const g = counterStep();
    useIt(g);
    option(g, 'you');
    option(g, 'top');
    choose(g, [g.leader('p1')]);
    expect(lifeOf(g, 'p1')).toEqual([...LIFE]);
    expect(g.power(g.leader('p1'))).toBe(7000);
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(3);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('own Life, bottom: the top Life card moves to the bottom', () => {
    const g = counterStep();
    useIt(g);
    option(g, 'you');
    option(g, 'bottom');
    choose(g, [g.leader('p1')]);
    expect(lifeOf(g, 'p1')).toEqual([LIFE[1], LIFE[2], LIFE[0]]);
    expect(lifeOf(g, 'p2')).toEqual(P2_LIFE);
  });

  it("opponent's Life, bottom: p2's top Life card moves to the bottom, p1's Life is untouched", () => {
    const g = counterStep();
    useIt(g);
    option(g, 'opponent');
    option(g, 'bottom');
    choose(g, [g.leader('p1')]);
    expect(lifeOf(g, 'p2')).toEqual([P2_LIFE[1], P2_LIFE[2], P2_LIFE[0]]);
    expect(lifeOf(g, 'p1')).toEqual([...LIFE]);
  });

  it("opponent's Life, top: p2's Life order stays as it was", () => {
    const g = counterStep();
    useIt(g);
    option(g, 'opponent');
    option(g, 'top');
    choose(g, [g.leader('p1')]);
    expect(lifeOf(g, 'p2')).toEqual(P2_LIFE);
  });

  it('"up to 1": looking at nothing is allowed, and the +2000 still applies', () => {
    const g = counterStep();
    useIt(g);
    option(g, 'none');
    choose(g, [g.leader('p1')]);
    expect(lifeOf(g, 'p1')).toEqual([...LIFE]);
    expect(lifeOf(g, 'p2')).toEqual(P2_LIFE);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('"up to 1": choosing no Leader or Character gives no power, so the hit lands', () => {
    const g = counterStep();
    useIt(g);
    option(g, 'none');
    chooseNone(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    act(g, { type: 'endCounter' });
    for (let i = 0; i < 3 && kind(g) === 'trigger'; i++)
      act(g, { type: 'trigger', activate: false });
    expect(g.life('p1')).toBe(2);
  });

  it('may boost a Character instead of the Leader', () => {
    const g = counterStep();
    useIt(g);
    option(g, 'none');
    choose(g, [at(g, 'p1', 'characters', VN.c3)]);
    expect(g.power(at(g, 'p1', 'characters', VN.c3))).toBe(7000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the +2000 lasts only "during this battle"', () => {
    const g = counterStep();
    useIt(g);
    option(g, 'none');
    choose(g, [g.leader('p1')]);
    act(g, { type: 'endCounter' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('costs 1 DON!! and the Event is trashed', () => {
    const g = counterStep();
    useIt(g);
    option(g, 'none');
    choose(g, [g.leader('p1')]);
    expect(dons(g, 'p1').rested).toBe(1);
    expect(trash(g, 'p1')).toEqual([U]);
    expect(decision(g)?.kind).toBe('counter');
  });

  it('[Trigger]: draws 1 card first, then offers the look at a Life card', () => {
    const g = pos(
      { life: [U, ...LIFE], deck: [VN.c1, VN.c2] },
      { characters: [VN.c4], life: P2_LIFE },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(hand(g, 'p1')).toEqual([VN.c1]);
    option(g, 'opponent');
    option(g, 'bottom');
    expect(lifeOf(g, 'p2')).toEqual([P2_LIFE[1], P2_LIFE[2], P2_LIFE[0]]);
    expect(lifeOf(g, 'p1')).toEqual([...LIFE]);
  });
});
