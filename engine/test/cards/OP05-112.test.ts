/** OP05-112 Captain McKinley: [Blocker]; [On K.O.] play up to 1 {Sky Island} Character with a cost of 1 from your hand. */
import { describe, expect, it } from 'vitest';
import { hand, none, pick, V } from './helpers.ts';
import { canPick, koByEffect, mk, settle } from './helpers-a09g1.ts';

const ID = 'OP05-112';
const ONE = 'OP05-104'; // Conis: {Sky Island}, cost 1 (its [On Play] cost needs a Stage: none here)
const HOLLY = 'OP05-110'; // {Sky Island}, cost 3

const start = (handCards: string[]) =>
  mk({ characters: [ID], hand: handCards }, { characters: [V.c1] });

describe('OP05-112 Captain McKinley', () => {
  it('[On K.O.] plays a {Sky Island} Character with cost 1 from the hand', () => {
    const g = start([ONE, HOLLY]);
    koByEffect(g, 'p1', ID);
    settle(g);
    expect(canPick(g, g.find('p1', 'hand', HOLLY))).toBe(false);
    pick(g, [g.find('p1', 'hand', ONE)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ONE]);
    expect(hand(g, 'p1')).toEqual([HOLLY]);
  });

  it('a Character that is not {Sky Island} is not a candidate even at cost 1', () => {
    const g = start([V.c1, ONE]);
    koByEffect(g, 'p1', ID);
    settle(g);
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', ONE))).toBe(true);
  });

  it('"up to 1": may play nothing', () => {
    const g = start([ONE]);
    koByEffect(g, 'p1', ID);
    settle(g);
    none(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(hand(g, 'p1')).toEqual([ONE]);
  });

  it('has [Blocker]: it can block an attack on your Leader', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c5] }, { turn: 4, activePlayer: 'p2' });
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c5), target: g.leader('p1') });
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === g.find('p1', 'characters', ID)),
    ).toBe(true);
  });
});
