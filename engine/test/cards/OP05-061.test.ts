/** OP05-061 Uso-Hachi. */
import { describe, expect, it } from 'vitest';
import { attackLeader, ca, canPick, dec, mk, pick, V } from './helpers-op05g3.ts';

const ID = 'OP05-061';
const start = (don: number, given = 1, p2 = [V.c4, V.c5]) =>
  mk({ characters: [{ card: ID, don: given }], costArea: ca(don - given) }, { characters: p2 });
const hit = (g: ReturnType<typeof start>) => attackLeader(g, g.find('p1', 'characters', ID));

describe('OP05-061 Uso-Hachi', () => {
  it('[DON!! x1][When Attacking] with 8 or more DON!!: rests up to 1 opponent Character with cost 4 or less', () => {
    const g = start(8);
    hit(g);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false); // cost 5
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c5)).rested).toBe(false);
  });
  it('boundary: 7 DON!! on the field does nothing', () => {
    const g = start(7);
    hit(g);
    expect(dec(g)?.kind).toBe('block');
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(false);
  });
  it('DON!! given count toward the 8', () => {
    const g = start(8, 3);
    hit(g);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(true);
  });
  it('without a DON!! given to it the ability does not fire even with 8 DON!!', () => {
    const g = mk({ characters: [ID], costArea: ca(8) }, { characters: [V.c4] });
    hit(g);
    expect(dec(g)?.kind).toBe('block');
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(false);
  });
  it('"up to 1": may rest nobody', () => {
    const g = start(8);
    hit(g);
    g.act({ type: 'done' });
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(false);
  });
});
