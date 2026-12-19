/** OP02-099 Sakazuki. */
import { describe, expect, it } from 'vitest';
import { accept, decline, expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-op06g3.ts';

const ID = 'OP02-099';
const start = () => mk({ hand: [ID, V.c1, V.c2] }, { characters: [V.c5, V.c6] });
const oppChars = (g: ReturnType<typeof start>) => g.zone('p2', 'characters').map((c) => c.card);

describe('OP02-099 Sakazuki', () => {
  it('[On Play] trash 1 card from your hand: K.O.s up to 1 opposing Character with a cost of 5 or less', () => {
    const g = start();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(oppChars(g)).toEqual([V.c6]);
    expect(g.zone('p1', 'trash').map((x) => x.card)).toEqual([V.c2]);
  });

  it('any card in the hand may be trashed for the cost', () => {
    const g = start();
    play(g, ID);
    accept(g);
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c2))).toBe(true);
  });

  it('"up to 1": the cost is paid but nobody need be K.O.\'d', () => {
    const g = start();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    none(g);
    expect(oppChars(g)).toEqual([V.c5, V.c6]);
    expect(g.zone('p1', 'trash')).toHaveLength(1);
  });

  it("may be declined: nothing is trashed or K.O.'d", () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(oppChars(g)).toEqual([V.c5, V.c6]);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
    expectDecision(g, 'main', 'p1');
  });

  it("with an empty hand the cost cannot be paid and nothing is K.O.'d", () => {
    const g = mk({ hand: [ID] }, { characters: [V.c5] });
    play(g, ID);
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(oppChars(g)).toEqual([V.c5]);
    expectDecision(g, 'main', 'p1');
  });
});
