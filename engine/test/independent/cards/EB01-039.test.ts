/**
 * EB01-039 Conquerer of Three Worlds Ragnaraku (Event, Purple, cost 5, {Animal Kingdom Pirates}/{The Four Emperors}).
 * "[Main] DON!! −1: K.O. up to 1 of your opponent's Characters with a cost of 8 or less.
 *  [Trigger] Add up to 1 DON!! card from your DON!! deck and set it as active."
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
  takeMost,
  trash,
  VN,
  yesIfAsked,
} from './helpers-eb01-ind-g2.ts';

const R = 'EB01-039';
/** OP18-029 Tony Tony.Chopper: Green, cost 9, 6000 (only a field-inert effect text matters here). */
const C9 = 'OP18-029';

function main(p2Chars: string[] = [VN.c1, VN.c8, C9]) {
  const g = game(LD.shanks, { hand: [R] }, { characters: p2Chars });
  play(g, g.find('p1', 'hand', R));
  yesIfAsked(g);
  payDon(g, 1);
  return g;
}

function triggered(p1: Record<string, unknown> = {}) {
  const g = gameTheirs(
    LD.shanks,
    { life: [R, VN.mohji, VN.mohji], costArea: { active: 3, rested: 2 }, ...p1 },
    {},
  );
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
  return g;
}

describe('EB01-039 Conquerer of Three Worlds Ragnaraku', () => {
  it('[Main] DON!! −1: K.O.s a Character with cost 8', () => {
    const g = main();
    choose(g, [g.find('p2', 'characters', VN.c8)]);
    expect(chars(g, 'p2')).toEqual([C9, VN.c1].sort());
    expect(trash(g, 'p2')).toEqual([VN.c8]);
  });

  it('pays the Event cost (5 rested) and the DON!! −1 (one DON!! back in the deck: 9 on the field)', () => {
    const g = main();
    choose(g, [g.find('p2', 'characters', VN.c8)]);
    expect(donOnField(g, 'p1')).toBe(9);
    expect(D(g, 'p1').deck).toBe(1);
  });

  it('cost 8 or less: offers cost 1 and cost 8, not the cost 9 Character', () => {
    const g = main();
    expect(offeredCards(g)).toEqual([VN.c1, VN.c8].sort());
  });

  it('"up to 1": may choose nothing', () => {
    const g = main();
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(3);
  });

  it("only a cost 9 Character on the other side: nothing can be K.O.'d", () => {
    const g = main([C9]);
    expect(offeredCards(g)).toEqual([]);
    expect(chars(g, 'p2')).toEqual([C9]);
  });

  it('K.O.s only one Character', () => {
    const g = main([VN.c1, VN.c2]);
    choose(g, [g.find('p2', 'characters', VN.c1)]);
    expect(chars(g, 'p2')).toEqual([VN.c2]);
  });

  it('the Event goes to the trash after use', () => {
    const g = main();
    choose(g, [g.find('p2', 'characters', VN.c8)]);
    expect(trash(g)).toContain(R);
    expect(hand(g)).toEqual([]);
  });

  it('[Trigger] adds 1 DON!! from the DON!! deck as active', () => {
    const g = triggered();
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    takeMost(g);
    expect(D(g, 'p1')).toMatchObject({ active: 4, rested: 2, deck: 4 });
    expect(trash(g)).toContain(R);
    expect(hand(g)).toEqual([]);
  });

  it('[Trigger] not activated: the card goes to the hand and no DON!! is added', () => {
    const g = triggered();
    act(g, { type: 'trigger', activate: false });
    expect(hand(g)).toEqual([R]);
    expect(D(g, 'p1')).toMatchObject({ active: 3, rested: 2, deck: 5 });
  });
});
