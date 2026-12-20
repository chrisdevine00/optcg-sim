/**
 * ST04-015 Brachio Bomber (Event, Purple, cost 6, {Animal Kingdom Pirates}).
 * "[Main] K.O. up to 1 of your opponent's Characters with a cost of 6 or less, then add up to 1 DON!!
 *  card from your DON!! deck and set it as active.
 *  [Trigger] Add up to 1 DON!! card from your DON!! deck and set it as active."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  chars,
  choices,
  choose,
  chooseNone,
  donOf,
  kind,
  passBlock,
  playFromHand,
  pos,
  run,
  trash,
  VN,
} from './helpers-st0109-ind-g3.ts';

const U = 'ST04-015';
const room = { costArea: { active: 8, rested: 0 } };

describe('ST04-015 Brachio Bomber', () => {
  it('[Main]: K.O.s a cost 6 Character (the boundary), then adds 1 active DON!!', () => {
    const g = pos({ hand: [U], ...room }, { characters: [VN.c6, VN.c2] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c6)]);
    run(g);
    expect(chars(g, 'p2')).toEqual([VN.c2]);
    expect(trash(g, 'p2')).toEqual([VN.c6]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 6, deck: 1 });
    expect(trash(g)).toEqual([U]);
  });

  it('does not offer a cost 7 Character', () => {
    const g = pos({ hand: [U], ...room }, { characters: [VN.c7, VN.c5] });
    playFromHand(g, U);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', VN.c5)]);
  });

  it('"up to 1": K.O. nothing, the DON!! is still added', () => {
    const g = pos({ hand: [U], ...room }, { characters: [VN.c5] });
    playFromHand(g, U);
    chooseNone(g);
    run(g);
    expect(chars(g, 'p2')).toEqual([VN.c5]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 6, deck: 1 });
  });

  it('no opponent Characters: the DON!! is still added', () => {
    const g = pos({ hand: [U], ...room }, { characters: [] });
    playFromHand(g, U);
    run(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 6, deck: 1 });
  });

  it('with an empty DON!! deck the K.O. still happens', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c5] });
    expect(donOf(g, 'p1').deck).toBe(0);
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    run(g);
    expect(chars(g, 'p2')).toEqual([]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 4, rested: 6, deck: 0 });
  });

  it('only opponent Characters are offered', () => {
    const g = pos({ hand: [U], characters: [VN.c2], ...room }, { characters: [VN.c5] });
    playFromHand(g, U);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', VN.c5)]);
  });

  it('[Trigger]: adds 1 active DON!! and K.O.s nothing', () => {
    const g = pos({ life: [U, VN.mohji, VN.mohji], ...room }, { characters: [VN.c3, VN.c5] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    run(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 9, rested: 0, deck: 1 });
    expect(chars(g, 'p2')).toEqual([VN.c3, VN.c5].sort());
  });
});
