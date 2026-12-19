/** OP01-108 Hitokiri Kamazo. */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, expectDecision, none, payDon, pick, V } from './helpers.ts';
import { canPick, dn, mk } from './helpers-op06g3.ts';
import { koBy } from './helpers-w3s.ts';

const ID = 'OP01-108';
const start = (turn4 = false) =>
  mk(
    { characters: [ID], costArea: dn(5) },
    { characters: [V.c5, V.c6, V.c1] },
    turn4 ? { turn: 4, activePlayer: 'p2' } : {},
  );
const oppChars = (g: ReturnType<typeof start>) => g.zone('p2', 'characters').map((c) => c.card);

describe('OP01-108 Hitokiri Kamazo', () => {
  it('[On K.O.] DON!! -1: K.O.s up to 1 opposing Character with a cost of 5 or less', () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(oppChars(g)).toEqual([V.c6, V.c1]);
    expect(don(g, 'p1').deck).toBe(6);
  });

  it('it fires on the opponent\'s turn too', () => {
    const g = start(true);
    koBy(g, 'p1', ID, 'p2');
    accept(g);
    payDon(g);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(oppChars(g)).toEqual([V.c5, V.c6]);
  });

  it('QA-OP01 Q88: the cost can be declined; nothing is K.O.\'d and no DON!! returns', () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    decline(g);
    expect(oppChars(g)).toHaveLength(3);
    expect(don(g, 'p1').deck).toBe(5);
    expectDecision(g, 'main', 'p1');
  });

  it('"up to 1": may K.O. nothing after paying (the DON!! is still returned)', () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    accept(g);
    payDon(g);
    none(g);
    expect(oppChars(g)).toHaveLength(3);
    expect(don(g, 'p1').deck).toBe(6);
  });

  it("another Character of yours being K.O.'d does not trigger it", () => {
    const g = mk({ characters: [ID, V.c1], costArea: dn(5) }, { characters: [V.c1] });
    koBy(g, 'p1', V.c1, 'p2');
    expectDecision(g, 'main', 'p1');
  });
});
