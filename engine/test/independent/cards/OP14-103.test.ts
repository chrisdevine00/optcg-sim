/**
 * OP14-103 Gloriosa (Grandma Nyon) (Yellow Character, cost 2, 0 power, Counter +1000, {Amazon Lily}).
 * "[On Play] You may add 1 card from the top or bottom of your Life cards to your hand: Add up to
 *  1 card from your hand to the top of your Life cards.
 *  [Trigger] Play this card."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  at,
  atMain,
  choose,
  dump,
  endBattle,
  hand,
  kind,
  LD,
  offered,
  pickMode,
  playFromHand,
  pos,
  type Side,
  VN,
} from './helpers-held-ind-gA.ts';

const GLO = 'OP14-103';
/** Distinct Life cards, top first, so the order is visible. */
const LIFE = ['OP01-023', 'OP01-018', 'OP02-006'] as const;
const lifeIds = (g: ReturnType<typeof pos>, p: 'p1' | 'p2' = 'p1') =>
  g.zone(p, 'life').map((c) => c.card);

function start(extra: Side = {}) {
  return pos({ hand: [GLO, VN.c2], life: [...LIFE], ...extra }, {});
}

/** Play Gloriosa and say yes to the "you may" cost, taking the Life card from `where`. */
function playAndPay(g: ReturnType<typeof pos>, where: 'top' | 'bottom') {
  playFromHand(g, GLO);
  if (kind(g) === 'optional') accept(g);
  if (
    kind(g) === 'choose' &&
    g.decider === 'p1' &&
    g.legal().find((a) => a.type === 'pick' && typeof a.choice === 'object' && 'option' in a.choice)
  ) {
    pickMode(g, new RegExp(where, 'i'));
  }
}

describe('OP14-103 Gloriosa (Grandma Nyon)', () => {
  it('[On Play] take the top Life card to hand, then put a hand card on top of Life', () => {
    const g = start();
    playAndPay(g, 'top');
    // Life is now 2 cards (the top one went to hand); the hand has the taken card.
    expect(lifeIds(g)).toEqual([LIFE[1], LIFE[2]]);
    expect(hand(g)).toEqual([VN.c2, LIFE[0]]);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c2, LIFE[0]].sort());
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    expect(lifeIds(g)).toEqual([VN.c2, LIFE[1], LIFE[2]]);
    expect(hand(g)).toEqual([LIFE[0]]);
    expect(atMain(g)).toBe(true);
  });

  it('the cost may take the bottom Life card instead', () => {
    const g = start();
    playAndPay(g, 'bottom');
    expect(lifeIds(g)).toEqual([LIFE[0], LIFE[1]]);
    expect(hand(g)).toEqual([VN.c2, LIFE[2]]);
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    // The added card goes on top, whichever end the cost came from.
    expect(lifeIds(g)).toEqual([VN.c2, LIFE[0], LIFE[1]]);
  });

  it('the card put back goes on top of Life, not the bottom', () => {
    const g = start();
    playAndPay(g, 'top');
    choose(g, [at(g, 'p1', 'hand', LIFE[0])]);
    // Putting the very card just taken back restores the original Life exactly.
    expect(lifeIds(g)).toEqual(LIFE);
    expect(hand(g)).toEqual([VN.c2]);
  });

  it('"up to 1": adding no card leaves Life one short and the card in hand', () => {
    const g = start();
    playAndPay(g, 'top');
    act(g, { type: 'done' });
    expect(lifeIds(g)).toEqual([LIFE[1], LIFE[2]]);
    expect(hand(g)).toEqual([VN.c2, LIFE[0]]);
    expect(atMain(g)).toBe(true);
  });

  it('declining the "you may" cost: Life and hand are unchanged', () => {
    const g = start();
    playFromHand(g, GLO);
    if (kind(g) === 'optional') act(g, { type: 'optional', accept: false });
    else throw new Error(`Expected an optional decision, got ${dump(g)}`);
    expect(lifeIds(g)).toEqual(LIFE);
    expect(hand(g)).toEqual([VN.c2]);
    expect(atMain(g)).toBe(true);
  });

  it('with no Life cards the cost cannot be paid: nothing is added', () => {
    const g = start({ life: [] });
    playFromHand(g, GLO);
    // Either nothing is asked, or the only legal answer is to decline.
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      act(g, { type: 'optional', accept: false });
    }
    expect(lifeIds(g)).toEqual([]);
    expect(hand(g)).toEqual([VN.c2]);
  });

  it('with an empty hand after paying only the taken card can go back; the hand card is "up to 1"', () => {
    const g = pos({ hand: [GLO], life: [...LIFE] }, {});
    playAndPay(g, 'top');
    expect(hand(g)).toEqual([LIFE[0]]);
    expect(offered(g)).toEqual([LIFE[0]]);
    choose(g, [at(g, 'p1', 'hand', LIFE[0])]);
    expect(lifeIds(g)).toEqual(LIFE);
    expect(hand(g)).toEqual([]);
  });

  it('a single Life card: top and bottom are the same card, and Life can be topped back up', () => {
    const g = start({ life: [LIFE[0]] });
    playAndPay(g, 'top');
    expect(lifeIds(g)).toEqual([]);
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    expect(lifeIds(g)).toEqual([VN.c2]);
  });

  it('[Trigger] Play this card: from Life it enters the field and its [On Play] runs', () => {
    // p1's Life top is Gloriosa; p2's Leader hits p1's Leader; p1 activates the Trigger.
    const g = pos(
      { life: [GLO, LIFE[1], LIFE[2]], hand: [VN.c2] },
      { leader: LD.luffy, characters: [VN.c4] },
      'p2',
    );
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c4), target: g.leader('p1') });
    act(g, { type: 'block', blocker: null });
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([GLO]);
    // Its [On Play] now offers the Life-to-hand cost: Life has 2 cards left.
    expect(kind(g)).toBe('optional');
    accept(g);
    if (
      kind(g) === 'choose' &&
      g.legal().some((a) => a.type === 'pick' && typeof a.choice === 'object')
    ) {
      pickMode(g, /top/i);
    }
    expect(lifeIds(g)).toEqual([LIFE[2]]);
    void endBattle;
  });
});
