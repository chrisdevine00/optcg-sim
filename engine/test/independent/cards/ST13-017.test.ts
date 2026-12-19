/**
 * ST13-017 Flame Dragon King (Event, cost 2).
 * "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then,
 * look at all your Life cards and place them back in your Life area in any order."
 * "[Trigger] You may add 1 card from the top or bottom of your Life cards to your hand: Add up to 1
 * card from your hand to the top of your Life cards."
 * Q&A (ST13 Q13): face-up Life cards go back face-up, face-down ones face-down.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  chars,
  hand,
  kind,
  pos,
  restedDon,
  theyAttack,
  VN,
} from './helpers-st37-38.ts';
import { canCounterWith, choose, choices, useCounter } from './kit.ts';
import {
  chooseOption,
  lifeOf,
  orderFirst,
  pickWanted,
  power,
  up,
} from './helpers-st10-14-ind-g3.ts';

const ME = 'ST13-017';
const A = 'OP01-012';
const B = 'OP01-023';
const C = 'OP01-018';
const M = 'OP02-060';

type L = (string | { card: string; faceUp: boolean })[];

/** p2's Kingdew (7000) attacks p1's `target`; p1 passes the Block Step and is in the Counter Step. */
function attacked(
  life: L,
  over: Parameters<typeof pos>[0] = {},
  target: 'leader' | 'char' = 'leader',
) {
  const g = pos(
    { hand: [ME], life, characters: [{ card: VN.c3, rested: true }], ...over },
    { characters: [VN.c5] },
    'p2',
  );
  const t = target === 'leader' ? g.leader('p1') : at(g, 'p1', 'characters', VN.c3);
  theyAttack(g, at(g, 'p2', 'characters', VN.c5), t);
  act(g, { type: 'block', blocker: null });
  return g;
}

/** Use the Counter on `targetCard` ('leader' or a card id), answering the target question. */
function counter(g: ReturnType<typeof attacked>, target: InstanceIdLike) {
  useCounter(g, at(g, 'p1', 'hand', ME), target);
  if (kind(g) === 'choose' && choices(g).includes(target)) choose(g, [target]);
  else if (kind(g) === 'choose') act(g, { type: 'done' });
}
type InstanceIdLike = string;

describe('ST13-017 Flame Dragon King', () => {
  it('[Counter]: the Leader gains +4000 power during this battle, turning a lost battle into a held one', () => {
    const g = attacked([A, B, C]);
    counter(g, g.leader('p1'));
    expect(power(g, g.leader('p1'))).toBe(9000);
    orderFirst(g, [A, B, C]);
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'life')).toHaveLength(3); // 9000 vs 7000: no damage
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('the +4000 is for this battle only: the Leader is back to 5000 afterwards', () => {
    const g = attacked([A, B, C]);
    counter(g, g.leader('p1'));
    orderFirst(g, [A, B, C]);
    act(g, { type: 'endCounter' });
    expect(power(g, g.leader('p1'))).toBe(5000);
  });

  it('may target a Character instead: a 5000 Character attacked by Kingdew survives with +4000', () => {
    const g = attacked([A, B, C], {}, 'char');
    const marco = at(g, 'p1', 'characters', VN.c3);
    counter(g, marco);
    expect(power(g, marco)).toBe(9000);
    expect(power(g, g.leader('p1'))).toBe(5000);
    orderFirst(g, [A, B, C]);
    act(g, { type: 'endCounter' });
    expect(chars(g, 'p1')).toEqual([VN.c3]);
  });

  it('costs 2 DON!!', () => {
    const g = attacked([A, B, C]);
    counter(g, g.leader('p1'));
    expect(restedDon(g, 'p1')).toBe(2);
  });

  it('Then, look at all Life: they may be placed back in any order', () => {
    const g = attacked([A, B, C]);
    counter(g, g.leader('p1'));
    expect(kind(g)).toBe('order');
    orderFirst(g, [C, B, A]);
    expect(lifeOf(g).map(([c]) => c)).toEqual([C, B, A]);
  });

  it('Q13: face-up Life cards are placed back face-up, face-down ones face-down', () => {
    const g = attacked([A, up(B), C]);
    counter(g, g.leader('p1'));
    orderFirst(g, [B, C, A]);
    expect(lifeOf(g)).toEqual([
      [B, true],
      [C, false],
      [A, false],
    ]);
  });

  it('keeps the number of Life cards (no card is added or removed by the reorder)', () => {
    const g = attacked([A, up(B), C, M]);
    counter(g, g.leader('p1'));
    orderFirst(g, [M, C, B, A]);
    expect(lifeOf(g)).toHaveLength(4);
  });

  it('it is only usable as a Counter: not offered in the Main Phase as a normal play', () => {
    const g = pos({ hand: [ME], life: [A, B, C] });
    expect(
      g
        .legal()
        .some(
          (a) =>
            (a.type === 'playCard' || a.type === 'activate') && a.card === at(g, 'p1', 'hand', ME),
        ),
    ).toBe(false);
  });

  it('it can be used from hand in the Counter Step', () => {
    const g = attacked([A, B, C]);
    expect(canCounterWith(g, at(g, 'p1', 'hand', ME))).toBe(true);
  });

  /** p2 attacks and the Life card taken is Flame Dragon King itself: its [Trigger] is offered. */
  function triggered(extra: Partial<Parameters<typeof pos>[0]> = {}) {
    const g = pos({ life: [ME, A, B], hand: [C], ...extra }, { characters: [VN.c5] }, 'p2');
    theyAttack(g, at(g, 'p2', 'characters', VN.c5), g.leader('p1'));
    act(g, { type: 'block', blocker: null });
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    return g;
  }

  it('[Trigger]: pay a Life card (top or bottom) to hand, then add up to 1 hand card to the top of Life', () => {
    const g = triggered();
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
    chooseOption(g, 'bottom');
    // Hand: Hajrudin plus the Life card taken as cost (Marco at the bottom).
    expect(hand(g).sort()).toEqual([B, C].sort());
    pickWanted(g, [C]);
    expect(lifeOf(g)[0]![0]).toBe(C);
    expect(hand(g)).toEqual([B]);
  });

  it('[Trigger]: taking the top Life card as the cost, then adding a hand card on top', () => {
    const g = triggered();
    act(g, { type: 'trigger', activate: true });
    if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
    chooseOption(g, 'top');
    expect(hand(g).sort()).toEqual([A, C].sort());
    pickWanted(g, [A]);
    expect(lifeOf(g).map(([c]) => c)).toEqual([A, B]);
    expect(hand(g)).toEqual([C]);
  });

  it('[Trigger] "up to 1": the hand card may be left in hand, Life stays one lower', () => {
    const g = triggered();
    act(g, { type: 'trigger', activate: true });
    if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
    chooseOption(g, 'top');
    pickWanted(g, []);
    expect(lifeOf(g)).toHaveLength(1);
    expect(hand(g)).toHaveLength(2);
  });

  it('[Trigger] "you may": declining the cost leaves everything as it is', () => {
    const g = triggered();
    act(g, { type: 'trigger', activate: true });
    if (kind(g) === 'optional') act(g, { type: 'optional', accept: false });
    expect(hand(g)).toEqual([C]);
    expect(lifeOf(g)).toHaveLength(2);
  });

  it('[Trigger] declined: the card goes to the hand like any other Life card', () => {
    const g = triggered();
    act(g, { type: 'trigger', activate: false });
    expect(hand(g).sort()).toEqual([C, ME].sort());
    expect(atMain(g, 'p2')).toBe(true);
  });
});
