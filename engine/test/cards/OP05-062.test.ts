/** OP05-062 O-Nami. */
import { describe, expect, it } from 'vitest';
import { ca, canBlockWith, game, PLAIN_BLUE, p2Attacks, plant, V } from './helpers-op05g3.ts';

const ID = 'OP05-062';
const atk = (don: number) =>
  p2Attacks({ leader: 'ST01-001', characters: [ID], costArea: ca(don) }, V.c4, [V.c4]);

describe('OP05-062 O-Nami', () => {
  it('with 10 DON!! on your field it gains [Blocker] and may block', () => {
    const g = atk(10);
    const id = g.find('p1', 'characters', ID);
    expect(g.card(id).keywords).toContain('Blocker');
    expect(canBlockWith(g, id)).toBe(true);
  });
  it('boundary: with 9 DON!! it has no [Blocker] (Q25: read when the Blocker is declared)', () => {
    const g = atk(9);
    const id = g.find('p1', 'characters', ID);
    expect(g.card(id).keywords).not.toContain('Blocker');
    expect(canBlockWith(g, id)).toBe(false);
  });
  it('given DON!! count toward the 10', () => {
    const g = game(
      { leader: 'ST01-001', characters: [{ card: ID, don: 2 }], costArea: ca(8) },
      { leader: PLAIN_BLUE },
    );
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });
  it('Q26: O-Nami is not treated as named [Nami]', () => {
    const g = game({ leader: 'ST01-001', characters: [ID, V.c1] }, { leader: PLAIN_BLUE });
    plant(g, 'p1', {
      select: { from: 'characters', owner: 'you', filter: { name: 'Nami' }, pick: { upTo: 2 } },
    });
    expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
    expect(g.find('p1', 'characters', ID)).toBeTruthy();
  });
});
