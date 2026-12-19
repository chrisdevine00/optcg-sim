/** OP06-053 Jaguar.D.Saul. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { none, pick, V } from './helpers.ts';
import { canPick, koBy, mk } from './helpers-op06g2.ts';

const ID = 'OP06-053';

describe('OP06-053 Jaguar.D.Saul', () => {
  it("[On K.O.] places up to 1 Character with a cost of 2 or less (either side) at the bottom of the owner's deck", () => {
    const g = mk({ characters: [ID, V.c2] }, { characters: [V.c1, V.c3] });
    koBy(g, 'p1', ID, 'p2');
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.zone('p2', 'deck').at(-1)!.card).toBe(V.c1);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([V.c2]);
  });

  it('may place your own Character at the bottom of your deck', () => {
    const g = mk({ characters: [ID, V.c2] }, { characters: [V.c3] });
    koBy(g, 'p1', ID, 'p2');
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(V.c2);
  });

  it('"up to 1": may place nothing', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c1] });
    koBy(g, 'p1', ID, 'p2');
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('does not fire when Saul leaves the field any other way (returned to the hand)', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c1] });
    g.state = applyOp(g.state, {
      op: 'bounce',
      card: g.find('p1', 'characters', ID),
      by: 'p2',
    }).state;
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([ID]);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });
});
