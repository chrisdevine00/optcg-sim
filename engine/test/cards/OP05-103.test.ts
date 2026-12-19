/** OP05-103 Kotori: [On Play] if you have [Hotori], K.O. up to 1 opposing Character with a cost equal to or less than the number of your opponent's Life cards. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, times, PURPLE, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';

const ID = 'OP05-103';
const HOTORI = 'OP05-111';
const start = (p1: object = {}, life = 3) =>
  mk(
    { hand: [ID], costArea: { active: 5, rested: 0 }, ...p1 },
    { characters: [V.c1, V.c3, V.c4], life: times(life, PURPLE) },
  );

describe('OP05-103 Kotori', () => {
  it("with [Hotori] on your field, K.O.s a Character with cost up to the opponent's Life count", () => {
    const g = start({ characters: [HOTORI] });
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c1, V.c4]);
  });

  it('without [Hotori] nothing happens', () => {
    const g = start({ characters: [V.c1] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('a [Hotori] in the hand does not count (reading R11)', () => {
    const g = start({ hand: [ID, HOTORI] });
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('with 1 Life only cost 1 or less can be K.O.d', () => {
    const g = start({ characters: [HOTORI] }, 1);
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
  });

  it('"up to 1": may K.O. nobody', () => {
    const g = start({ characters: [HOTORI] });
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });
});
