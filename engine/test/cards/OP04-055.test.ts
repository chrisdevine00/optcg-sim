/** OP04-055 Plague Rounds. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, hand, pick, play, trash, V } from './helpers.ts';
import { canPick, damageWith, ICE, ids, mk, PLAGUE, WS_LEADER } from './helpers-op04g3.ts';

const ID = PLAGUE;
const start = (h: string[] = [ID, ICE], mine: string[] = [], theirs: string[] = [V.c3]) =>
  mk({ leader: WS_LEADER, hand: h, characters: mine }, { leader: WS_LEADER, characters: theirs });

describe('OP04-055 Plague Rounds', () => {
  it("[Main] trash 1 [Ice Oni] from hand and place a cost-4-or-less Character at the bottom of its owner's deck: play 1 [Ice Oni] from your trash", () => {
    const g = start();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', ICE)]);
    expect(ids(g, 'p2', 'characters')).toEqual([]);
    expect(g.zone('p2', 'deck').at(-1)!.card).toBe(V.c3);
    expect(ids(g, 'p1', 'characters')).toEqual([ICE]);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('Q37: your own Character may be the one placed', () => {
    const g = start([ID, ICE], [V.c2], []);
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', ICE)]);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(V.c2);
    expect(ids(g, 'p1', 'characters')).toEqual([ICE]);
  });

  it('with both players holding a candidate you choose which; a cost-5 Character is not one', () => {
    const g = start([ID, ICE], [V.c5, V.c4], [V.c1]);
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', ICE)]);
    expect(canPick(g, g.find('p1', 'characters', V.c5))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', V.c4))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(ids(g, 'p2', 'characters')).toEqual([]);
    expect(ids(g, 'p1', 'characters').sort()).toEqual([ICE, V.c4, V.c5].sort());
  });

  it('Q36: once both costs are paid the [Ice Oni] play is not optional', () => {
    const g = start();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', ICE)]);
    expect(dec(g)?.kind).toBe('main');
    expect(ids(g, 'p1', 'characters')).toEqual([ICE]);
  });

  it('declining the cost: nothing is trashed, placed or played', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(hand(g, 'p1')).toEqual([ICE]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c3]);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });

  it('Q38: with no [Ice Oni] in hand the effect cannot be activated', () => {
    const g = start([ID]);
    play(g, ID);
    expectDecision(g, 'optional', 'p1');
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c3]);
  });

  it('Q38: with no Character of cost 4 or less on either field the effect cannot be activated', () => {
    const g = start([ID, ICE], [], [V.c5]);
    play(g, ID);
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(hand(g, 'p1')).toEqual([ICE]);
  });

  it('[Trigger] activates the [Main] effect', () => {
    const g = damageWith(ID, { leader: WS_LEADER, hand: [ICE], characters: [V.c1] });
    g.act({ type: 'trigger', activate: true });
    accept(g);
    pick(g, [g.find('p1', 'hand', ICE)]);
    expect(ids(g, 'p1', 'characters')).toContain(ICE);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(V.c1);
  });
});
