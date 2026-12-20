/** P-020 Helmeppo. */
import { describe, expect, it } from 'vitest';
import { canPick, expectDecision, mk, none, pick, play, V } from './helpers-st0109g7.ts';

const ID = 'P-020';
const start = () => {
  const g = mk({ hand: [ID], characters: [V.c1] }, { characters: [V.c2] });
  play(g, ID);
  return g;
};

describe('P-020 Helmeppo', () => {
  it('[On Play]: up to 1 of your Leader or Character cards gains +1000 power during this turn (a Character)', () => {
    const g = start();
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(4000);
  });

  it('may choose your Leader', () => {
    const g = start();
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('may choose Helmeppo himself; the opponent\'s cards are not candidates', () => {
    const g = start();
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    pick(g, [g.find('p1', 'characters', ID)]);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(3000);
  });

  it('the bonus ends with the turn', () => {
    const g = start();
    pick(g, [g.leader('p1')]);
    g.act({ type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"up to 1": may choose nobody', () => {
    const g = start();
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(3000);
  });
});
