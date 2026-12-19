/**
 * EB01-035 Ms. Monday (Character, Purple, cost 3, 5000, no Counter, {Baroque Works}).
 * "[On Play] If your Leader's type includes "Baroque Works", up to 1 of your Leader or Character
 *  cards gains +1000 power during this turn.
 *  [Trigger] DON!! −1 (You may return the specified number of DON!! cards from your field to your
 *  DON!! deck.): Play this card."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  chars,
  choose,
  chooseNone,
  D,
  donOnField,
  game,
  gameTheirs,
  hand,
  kind,
  LD,
  offeredCards,
  passBlock,
  payDon,
  play,
  VN,
  yesIfAsked,
} from './helpers-eb01-ind-g2.ts';

const M = 'EB01-035';

function monday(leader: string = LD.baroque, p1: Record<string, unknown> = {}) {
  const g = game(leader, { hand: [M], ...p1 });
  play(g, g.find('p1', 'hand', M));
  return g;
}

/** p2's Leader attacks p1's Leader; p1 has Monday on top of the Life cards. Stops at the Trigger decision. */
function monsterTrigger(leader: string = LD.baroque, p1: Record<string, unknown> = {}) {
  const g = gameTheirs(leader, { life: [M, VN.mohji, VN.mohji], ...p1 }, {});
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
  return g;
}

describe('EB01-035 Ms. Monday', () => {
  it('[On Play] with a Baroque Works Leader: the Leader gains +1000 power this turn', () => {
    const g = monday();
    expect(kind(g)).toBe('choose');
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('[On Play]: a Character may be chosen (Monday herself, 5000 -> 6000)', () => {
    const g = monday();
    choose(g, [g.find('p1', 'characters', M)]);
    expect(g.power(g.find('p1', 'characters', M))).toBe(6000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[On Play]: Leader or Character cards of yours only (not an opponent Character)', () => {
    const g = game(LD.baroque, { hand: [M], characters: [VN.c3] }, { characters: [VN.c4] });
    play(g, g.find('p1', 'hand', M));
    const offered = offeredCards(g);
    expect(offered).toContain(VN.c3);
    expect(offered).not.toContain(VN.c4);
    expect(offered).toHaveLength(3); // Leader, Marco, Monday
  });

  it('"up to 1": may choose nothing', () => {
    const g = monday();
    chooseNone(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('a Leader whose type does not include "Baroque Works" gets no choice and no bonus', () => {
    const g = monday(LD.luffy);
    expect(kind(g)).toBe('main');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the +1000 lasts only during this turn', () => {
    const g = monday();
    choose(g, [g.leader('p1')]);
    act(g, { type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Trigger] DON!! −1: plays this card from the Life area', () => {
    const g = monsterTrigger();
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    yesIfAsked(g);
    payDon(g, 1);
    expect(chars(g)).toContain(M);
    expect(donOnField(g, 'p1')).toBe(9);
    expect(hand(g)).toEqual([]);
    expect(g.zone('p1', 'life')).toHaveLength(2);
  });

  it('[Trigger] played this way: its [On Play] still fires (+1000 to a Baroque Works Leader or Character)', () => {
    const g = monsterTrigger();
    act(g, { type: 'trigger', activate: true });
    yesIfAsked(g);
    payDon(g, 1);
    expect(kind(g)).toBe('choose');
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('[Trigger] activated: the DON!! −1 is paid as part of the activation (one DON!! returned, none asked to decline)', () => {
    const g = monsterTrigger(LD.baroque, { costArea: { active: 4, rested: 2 } });
    act(g, { type: 'trigger', activate: true });
    if (
      kind(g) === 'choose' &&
      g.legal().some((a) => a.type === 'pick' && typeof a.choice === 'object' && 'from' in a.choice)
    )
      payDon(g, 1, 'costRested');
    expect(chars(g)).toContain(M);
    expect(donOnField(g, 'p1')).toBe(5);
    expect(D(g, 'p1').deck).toBe(5);
  });

  it('[Trigger] with no DON!! on the field the cost cannot be paid: the card is not played and goes to the hand', () => {
    const g = monsterTrigger(LD.baroque, { costArea: { active: 0, rested: 0 } });
    expect(kind(g)).toBe('trigger');
    if (g.isLegal({ type: 'trigger', activate: true, player: 'p1' }))
      act(g, { type: 'trigger', activate: true });
    else act(g, { type: 'trigger', activate: false });
    expect(chars(g)).toEqual([]);
    expect(hand(g)).toEqual([M]);
  });

  it('[Trigger] not activated: the card is added to the hand as normal damage', () => {
    const g = monsterTrigger();
    act(g, { type: 'trigger', activate: false });
    expect(hand(g)).toEqual([M]);
    expect(chars(g)).toEqual([]);
  });
});
