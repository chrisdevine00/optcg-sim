/** OP05-111 Hotori: [On Play] you may play 1 [Kotori] from your hand: add up to 1 opposing Character with a cost of 3 or less to the top or bottom of their Life face-up. */
import { describe, expect, it } from 'vitest';
import { accept, decline, expectDecision, hand, none, option, pick, play, V } from './helpers.ts';
import { canPick, mk, settle } from './helpers-a09g1.ts';

const ID = 'OP05-111';
const KOTORI = 'OP05-103';

const start = (p1: object = {}) =>
  mk(
    { hand: [ID, KOTORI], costArea: { active: 6, rested: 0 }, ...p1 },
    { characters: [V.c3, V.c4, V.c7] },
  );

describe('OP05-111 Hotori', () => {
  it('plays [Kotori] from the hand, then adds a cost 3 or less Character to the top of their Life face-up', () => {
    const g = start();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', KOTORI)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toContain(KOTORI);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    option(g, 'top');
    expect(g.zone('p2', 'life')[0]!.card).toBe(V.c3);
    expect(g.zone('p2', 'life')[0]!.faceUp).toBe(true);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c4, V.c7]);
  });

  it('the Character may go to the bottom instead', () => {
    const g = start();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', KOTORI)]);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    option(g, 'bottom');
    const life = g.zone('p2', 'life');
    expect(life[life.length - 1]!.card).toBe(V.c3);
    expect(life).toHaveLength(4);
  });

  it('"you may": declining plays no [Kotori] and moves nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(hand(g, 'p1')).toEqual([KOTORI]);
    expect(g.zone('p2', 'life')).toHaveLength(3);
    expectDecision(g, 'main', 'p1');
  });

  it('with no [Kotori] in the hand nothing is played and nothing is added to the Life (the effect needs the play)', () => {
    const g = start({ hand: [ID] });
    play(g, ID);
    accept(g);
    none(g);
    expect(g.zone('p2', 'life')).toHaveLength(3);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('"up to 1": after playing [Kotori] the Character may be left alone', () => {
    const g = start();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', KOTORI)]);
    none(g);
    settle(g);
    expect(g.zone('p2', 'life')).toHaveLength(3);
  });
});
