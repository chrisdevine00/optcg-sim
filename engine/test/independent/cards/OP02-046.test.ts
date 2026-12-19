/**
 * OP02-046 Diable Jambe Venaison Shoot (Green Event, cost 2, {FILM}/{Straw Hat Crew}).
 * "[Main] K.O. up to 1 of your opponent's rested Characters with a cost of 4 or less."
 * "[Trigger] Play up to 1 Character card with a cost of 4 or less and no base effect from your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  canCounterWith,
  choose,
  chooseNone,
  don,
  GR,
  inZone,
  kind,
  N,
  offeredIds,
  p2AttacksLeader,
  passBlock,
  playFromHand,
  pos,
  rested,
  WB2,
} from './helpers-op02-ind-g2.ts';

const E = 'OP02-046';
const mine = (p2Chars: (string | { card: string; rested: boolean })[], p1: object = {}) =>
  pos({ hand: [E], ...p1 }, { characters: p2Chars });

describe('OP02-046 Diable Jambe Venaison Shoot', () => {
  it('[Main]: K.O.s a rested Character with cost 4 or less; costs 2; the Event goes to the trash', () => {
    const g = mine([rested(N.c4)]);
    playFromHand(g, E);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p2', 'characters', N.c4)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([N.c4]);
    expect(don(g, 'p1')).toEqual({ active: 8, rested: 2 });
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([E]);
  });

  it('only rested Characters: an active Character with cost 4 or less is not offered', () => {
    const g = mine([N.c3, rested(N.c2)]);
    playFromHand(g, E);
    expect(offeredIds(g)).toEqual([N.c2]);
  });

  it('"cost of 4 or less": a rested cost-5 Character is not offered, cost 4 is', () => {
    const g = mine([rested(N.c5), rested(N.c4)]);
    playFromHand(g, E);
    expect(offeredIds(g)).toEqual([N.c4]);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = mine([rested(N.c3)]);
    playFromHand(g, E);
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('"up to 1": K.O.s only one of two eligible rested Characters', () => {
    const g = mine([rested(N.c3), rested(N.c4)]);
    playFromHand(g, E);
    choose(g, [at(g, 'p2', 'characters', N.c4)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([N.c3]);
  });

  it('only opponent Characters: your own rested Character is not offered', () => {
    const g = mine([rested(N.c3)], { characters: [rested(N.c2)] });
    playFromHand(g, E);
    expect(offeredIds(g)).toEqual([N.c3]);
  });

  it('with no valid target the Event can still be played and nothing is K.O.ed', () => {
    const g = mine([N.c3]);
    playFromHand(g, E);
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([E]);
  });

  it('is a [Main] Event: it cannot be used from hand in the Counter Step', () => {
    const g = pos({ hand: [E] }, { characters: [N.c5] }, 'p2');
    p2AttacksLeader(g, N.c5);
    passBlock(g);
    expect(canCounterWith(g, at(g, 'p1', 'hand', E))).toBe(false);
  });

  it('[Trigger]: plays a Character with cost 4 or less and no base effect from hand for free', () => {
    const g = pos({ life: [E, N.c1, N.c1], hand: [N.c4] }, { characters: [N.c8] }, 'p2');
    p2AttacksLeader(g, N.c8);
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p1', 'hand', N.c4)]);
    expect(inZone(g, 'p1', 'characters', N.c4)).toBe(true);
    expect(don(g, 'p1')).toEqual({ active: 10, rested: 0 });
  });

  it('[Trigger]: "cost of 4 or less" and "no base effect": cost 5, a Character with an effect and an Event are not offered', () => {
    const g = pos(
      { life: [E, N.c1, N.c1], hand: [N.c5, GR.law2, GR.filmEvent, WB2.sunny1, N.c4] },
      { characters: [N.c8] },
      'p2',
    );
    p2AttacksLeader(g, N.c8);
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(offeredIds(g)).toEqual([WB2.sunny1, N.c4].sort());
  });

  it('[Trigger]: "up to 1" may play nothing, and plays only one of two', () => {
    const g = pos({ life: [E, N.c1, N.c1], hand: [N.c4, N.c3] }, { characters: [N.c8] }, 'p2');
    p2AttacksLeader(g, N.c8);
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    choose(g, [at(g, 'p1', 'hand', N.c4)]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([N.c3]);
    const g2 = pos({ life: [E, N.c1, N.c1], hand: [N.c4] }, { characters: [N.c8] }, 'p2');
    p2AttacksLeader(g2, N.c8);
    passBlock(g2);
    act(g2, { type: 'endCounter' });
    act(g2, { type: 'trigger', activate: true });
    chooseNone(g2);
    expect(g2.zone('p1', 'characters')).toHaveLength(0);
  });
});
