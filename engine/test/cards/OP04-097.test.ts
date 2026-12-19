/** OP04-097 Otama. */
import { describe, expect, it } from 'vitest';
import { none, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';

const ID = 'OP04-097';
const ANIMAL4 = 'OP02-088'; // Animal, cost 4
const WANO3 = 'OP01-043'; // Land of Wano, cost 3 (neither Animal nor SMILE)

const start = () => {
  const g = mk({ hand: [ID] }, { characters: [V.c1, V.c3, ANIMAL4, WANO3] });
  play(g, ID);
  return g;
};

describe('OP04-097 Otama', () => {
  it('[On Play]: adds an opposing {Animal} Character with cost 3 or less to the top of their Life face-up', () => {
    const g = start();
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.zone('p2', 'life')).toHaveLength(4);
    expect(g.zone('p2', 'life')[0]!.card).toBe(V.c1);
    expect(g.zone('p2', 'life')[0]!.faceUp).toBe(true);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c3, ANIMAL4, WANO3]);
  });

  it('a {SMILE} Character qualifies too', () => {
    const g = start();
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.zone('p2', 'life')[0]!.card).toBe(V.c3);
  });

  it('must not offer a cost 4 Animal or a cost 3 Character of another type', () => {
    const g = start();
    expect(canPick(g, g.find('p2', 'characters', ANIMAL4))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', WANO3))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
  });

  it('"up to 1": may take nothing', () => {
    const g = start();
    none(g);
    expect(g.zone('p2', 'life')).toHaveLength(3);
    expect(g.zone('p2', 'characters')).toHaveLength(4);
  });
});
