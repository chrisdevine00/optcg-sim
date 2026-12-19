/** OP06-084 Jigoro of the Wind. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick } from './helpers.ts';
import { canPick, mk, V } from './helpers-op06g3.ts';
import { koBy } from './helpers-w3s.ts';

const ID = 'OP06-084';
const start = () => mk({ characters: [ID, V.c2] }, { characters: [V.c3] });

describe('OP06-084 Jigoro of the Wind', () => {
  it('[On K.O.] up to 1 of your Leader or Character cards gains +1000 power this turn (a Character)', () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(g.power(g.find('p1', 'characters', V.c2))).toBe(5000);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p1', 'characters', V.c2))).toBe(4000);
  });

  it('may give it to your Leader', () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('only your own Leader or Characters are candidates', () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, g.leader('p1'))).toBe(true);
  });

  it('"up to 1": may choose nobody', () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(dec(g)?.kind).toBe('main');
  });

  it('with nothing else on the field the Leader is still a candidate', () => {
    const g = mk({ characters: [ID] }, {});
    koBy(g, 'p1', ID, 'p2');
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });
});
