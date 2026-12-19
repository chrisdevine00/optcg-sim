/** OP06-061 Vinsmoke Ichiji. */
import { describe, expect, it } from 'vitest';
import { canPick, dn, mk, plant, V } from './helpers-op06g3.ts';
import { dec, none, pick, play } from './helpers.ts';

const ID = 'OP06-061';
/** p1 has `mine` active DON!! (7 pay the cost, so the field count stays `mine`), p2 has `theirs`. */
const start = (mine: number, theirs: number) =>
  mk({ hand: [ID], costArea: dn(mine) }, { costArea: dn(theirs), characters: [V.c4, V.c1] });
const ichiji = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('OP06-061 Vinsmoke Ichiji', () => {
  it("[On Play] with fewer DON!! than the opponent: -2000 power this turn and [Rush]", () => {
    const g = start(7, 9);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(4000);
    expect(g.card(ichiji(g)).keywords).toContain('Rush');
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000);
  });

  it('equal DON!! counts qualify (R14: cost area counted whole)', () => {
    const g = start(8, 8);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(4000);
    expect(g.card(ichiji(g)).keywords).toContain('Rush');
  });

  it('with more DON!! than the opponent nothing happens', () => {
    const g = start(8, 7);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000);
    expect(g.card(ichiji(g)).keywords).not.toContain('Rush');
  });

  it('QA-OP06 Q29: the power loss and [Rush] stay when the DON!! count passes the opponent later', () => {
    const g = start(7, 7);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    plant(g, 'p1', { addDon: [{ n: 2, state: 'active' }] });
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(4000);
    expect(g.card(ichiji(g)).keywords).toContain('Rush');
  });

  it('"up to 1" may be left empty (Rush is still gained); only opposing Characters are candidates', () => {
    const g = start(7, 9);
    play(g, ID);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, ichiji(g))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    none(g);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000);
    expect(g.card(ichiji(g)).keywords).toContain('Rush');
  });
});
