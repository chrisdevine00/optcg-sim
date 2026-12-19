/** OP06-074 Zephyr (Navy). */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, don, none, payDon, pick, play } from './helpers.ts';
import { canPick, dn, mk, plant, V } from './helpers-op06g3.ts';
import { shrink } from './helpers-a09g1.ts';
import { buff } from './helpers-op11g1.ts';
import { applyOp } from '../../src/testing.ts';

const ID = 'OP06-074';
const JIGORO = 'OP06-084'; // 3000, [On K.O.] +1000 to a Leader or Character
const start = (chars: string[] = [V.c3, V.c4]) =>
  mk({ hand: [ID], costArea: dn(8) }, { characters: chars });
const run = (g: ReturnType<typeof start>) => {
  play(g, ID);
  accept(g);
  payDon(g);
};
const oppChars = (g: ReturnType<typeof start>) => g.zone('p2', 'characters').map((c) => c.card);

describe('OP06-074 Zephyr', () => {
  it('[On Play] DON!! -1: negates up to 1 opposing Character, then K.O.s it if it has 5000 power or less', () => {
    const g = start();
    run(g);
    expect(don(g, 'p1').deck).toBe(3);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(oppChars(g)).toEqual([V.c4]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c3]);
  });

  it('a Character with 6000 power is negated but not K.O.d', () => {
    const g = start();
    run(g);
    const c4 = g.find('p2', 'characters', V.c4);
    pick(g, [c4]);
    expect(oppChars(g)).toEqual([V.c3, V.c4]);
    expect(g.zone('p2', 'trash')).toHaveLength(0);
    expect(g.card(c4).negated).toBeTruthy();
  });

  it('QA-OP06 Q34: the power is the current power: a 7000 Character lowered to 5000 is K.O.d, no power is reset', () => {
    const g = start([V.c5]);
    shrink(g, g.find('p2', 'characters', V.c5), 2000, 'p1');
    run(g);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(oppChars(g)).toEqual([]);
  });

  it('QA-OP06 Q32: negating does not reset the power: a Character with a +1000 buff (6000) is not K.O.d', () => {
    const g = start([V.c3]);
    const c3 = g.find('p2', 'characters', V.c3);
    buff(g, c3, 1000, 'p2');
    run(g);
    pick(g, [c3]);
    expect(oppChars(g)).toEqual([V.c3]);
    expect(g.power(c3)).toBe(6000);
  });

  it("QA-OP06 Q33: the K.O.d Character's [On K.O.] is negated and does not activate", () => {
    const g = start([JIGORO, V.c4]);
    run(g);
    pick(g, [g.find('p2', 'characters', JIGORO)]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([JIGORO]);
    expect(dec(g)?.kind).toBe('main');
    expect(g.power(g.leader('p2'))).toBe(5000);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000);
  });

  it("QA-OP06 Q35: a Character that cannot be K.O.'d by effects this turn stays on the field (negated)", () => {
    const g = start([V.c3]);
    const c3 = g.find('p2', 'characters', V.c3);
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'cannotBeKOd',
        target: c3,
        duration: { kind: 'thisTurn', turn: 3 },
        controller: 'p2',
      },
    }).state;
    run(g);
    pick(g, [c3]);
    expect(oppChars(g)).toEqual([V.c3]);
  });

  it('QA-OP06 Q36: effects the negated Character already gave stay (a +2000 on the Leader is kept)', () => {
    const g = start([V.c3]);
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'power',
        target: g.leader('p2'),
        amount: 2000,
        duration: { kind: 'thisTurn', turn: 3 },
        controller: 'p2',
      },
    }).state;
    run(g);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.leader('p2'))).toBe(7000);
  });

  it('QA-OP06 Q37: a negated Character can still be targeted by another effect this turn', () => {
    const g = start([V.c4]);
    run(g);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    plant(g, 'p1', {
      power: {
        target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
        amount: -1000,
        duration: 'thisTurn',
      },
    });
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
  });

  it('QA-OP06 Q38: a negated Character is not "a Character with no base effect" (that reads the printed text)', () => {
    // Oars (7000, cost 4) has printed text; negated it is still not "no base effect".
    const h = start(['OP06-083']);
    run(h);
    pick(h, [h.find('p2', 'characters', 'OP06-083')]);
    plant(h, 'p1', {
      power: {
        target: {
          from: 'characters',
          owner: 'opponent',
          filter: { hasBaseEffect: false },
          pick: { upTo: 1 },
        },
        amount: -1000,
        duration: 'thisTurn',
      },
    });
    expect(canPick(h, h.find('p2', 'characters', 'OP06-083'))).toBe(false);
  });

  it('"up to 1": may choose nobody; "DON!! -1" may be declined', () => {
    const g = start();
    run(g);
    none(g);
    expect(oppChars(g)).toEqual([V.c3, V.c4]);
    const h = start();
    play(h, ID);
    decline(h);
    expect(don(h, 'p1').deck).toBe(2);
    expect(dec(h)?.kind).toBe('main');
  });
});
