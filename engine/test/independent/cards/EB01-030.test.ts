/**
 * EB01-030 Loguetown (Stage, Blue, cost 2, {East Blue}).
 *
 * Card text (cards/data):
 *   "[Activate: Main] You may place this card and 1 card from your hand at the bottom of your
 *    deck in any order: Draw 2 cards.
 *    [Trigger] Play this card."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  activate,
  attack,
  C,
  canActivate,
  choose,
  chooseIfAsked,
  inst,
  kind,
  LD,
  myTurn,
  passBlock,
  settleOrder,
  side,
  theirTurn,
  times,
} from './helpers-eb01-ind-g1.ts';

const ME = 'EB01-030';

/** Owner (EB-01.18, 2026-12-21): the order of the two cards is asked first; take the first option. */
function order(g: ReturnType<typeof field>): void {
  const a = g.legal().find((x) => x.type === 'pick' && typeof x.choice === 'object');
  if (a) g.act(a);
}
const TOP = [C.sunny, C.mohji];

function field(hand: string[], stageRested = false) {
  return myTurn(
    side(LD.croc, C.gordon, {
      stage: stageRested ? { card: ME, rested: true } : ME,
      hand,
      deck: [...TOP, ...times(8, C.gordon)],
    }),
    side(LD.kaido, C.mohji),
  );
}

describe('EB01-030 Loguetown [Activate: Main]', () => {
  it('places itself and 1 hand card at the bottom of the deck, then draws 2', () => {
    const g = field([C.c3, C.c4]);
    activate(g, inst(g, 'p1', 'stage', ME));
    order(g);
    choose(g, [g.find('p1', 'hand', C.c3)]);
    settleOrder(g);
    expect(g.zone('p1', 'stage')).toHaveLength(0);
    expect(
      g
        .zone('p1', 'hand')
        .map((c) => c.card)
        .sort(),
    ).toEqual([C.c4, C.sunny, C.mohji].sort());
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck).toHaveLength(10);
    expect(deck.slice(-2).sort()).toEqual([ME, C.c3].sort());
  });

  it('the card from hand may be any card (an Event, a Stage or a Character)', () => {
    const g = field(['EB04-040']);
    activate(g, inst(g, 'p1', 'stage', ME));
    order(g);
    chooseIfAsked(g, [g.find('p1', 'hand', 'EB04-040')]);
    settleOrder(g);
    expect(g.zone('p1', 'hand')).toHaveLength(2);
  });

  it('the placed cards go UNDER the deck: the two cards drawn are the former top cards', () => {
    const g = field([C.c3]);
    activate(g, inst(g, 'p1', 'stage', ME));
    order(g);
    chooseIfAsked(g, [g.find('p1', 'hand', C.c3)]);
    settleOrder(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual(TOP);
  });

  it('with no card in hand the cost cannot be paid: not usable, the Stage stays', () => {
    const g = field([]);
    if (canActivate(g, inst(g, 'p1', 'stage', ME))) {
      activate(g, inst(g, 'p1', 'stage', ME));
      order(g);
      order(g);
    }
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([ME]);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('no rest is required: a rested Loguetown can still be used', () => {
    const g = field([C.c3], true);
    expect(canActivate(g, inst(g, 'p1', 'stage', ME))).toBe(true);
  });

  it('with several hand cards the player picks which one goes to the bottom', () => {
    const g = field([C.c3, C.c4, C.c5]);
    activate(g, inst(g, 'p1', 'stage', ME));
    order(g);
    choose(g, [g.find('p1', 'hand', C.c4)]);
    settleOrder(g);
    expect(
      g
        .zone('p1', 'hand')
        .map((c) => c.card)
        .sort(),
    ).toEqual([C.c3, C.c5, C.sunny, C.mohji].sort());
  });

  it('after use the Stage is gone, so it cannot be used again', () => {
    const g = field([C.c3, C.c4]);
    activate(g, inst(g, 'p1', 'stage', ME));
    order(g);
    chooseIfAsked(g, [g.find('p1', 'hand', C.c3)]);
    settleOrder(g);
    expect(kind(g)).toBe('main');
    expect(g.zone('p1', 'stage')).toHaveLength(0);
  });
});

describe('EB01-030 Loguetown [Trigger]: play this card', () => {
  it('revealed as a Life card with its Trigger activated, it is played onto the Stage area', () => {
    const g = theirTurn(
      side(LD.croc, C.gordon, { life: [ME, ...times(3, C.gordon)] }),
      side(LD.kaido, C.mohji),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([ME]);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('declining the Trigger adds it to my hand instead', () => {
    const g = theirTurn(
      side(LD.croc, C.gordon, { life: [ME, ...times(3, C.gordon)] }),
      side(LD.kaido, C.mohji),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: false });
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([ME]);
    expect(g.zone('p1', 'stage')).toHaveLength(0);
  });
});
