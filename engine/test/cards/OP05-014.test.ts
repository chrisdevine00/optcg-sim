/** OP05-014 Pell. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, V } from './helpers.ts';
import { attackLeader, canPick, mk } from './helpers-a09g1.ts';

const ID = 'OP05-014';
const start = (don: number) =>
  mk(
    { characters: [{ card: ID, don }], costArea: { active: 2, rested: 0 } },
    { characters: [V.c3] },
  );

describe('OP05-014 Pell', () => {
  it('[DON!! x1] [When Attacking]: gives up to 1 opposing Character -2000 power this turn', () => {
    const g = start(1);
    attackLeader(g, g.find('p1', 'characters', ID));
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(3000);
  });

  it('Characters only: the opposing Leader is not offered', () => {
    const g = start(1);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(canPick(g, g.leader('p2'))).toBe(false);
  });

  it('without a DON!! card given nothing happens', () => {
    const g = start(0);
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });

  it('"up to 1": may choose nothing', () => {
    const g = start(1);
    attackLeader(g, g.find('p1', 'characters', ID));
    none(g);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });

  it('the lowering lasts the turn: it is still applied after the battle', () => {
    const g = start(2);
    attackLeader(g, g.find('p1', 'characters', ID));
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(3000);
  });
});
