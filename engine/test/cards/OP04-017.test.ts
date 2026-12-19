/** OP04-017 Happiness Punch. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, V } from './helpers.ts';
import { counterGame } from './helpers-op14g4.ts';
import { canPick } from './helpers-a09g1.ts';

const ID = 'OP04-017';
const ATT = V.c5; // the attacker, 7000
const start = (p1: object = {}, p2chars: string[] = [V.c1]) =>
  counterGame(ID, { leader: 'ST01-001', ...p1 }, p2chars, ATT);

describe('OP04-017 Happiness Punch', () => {
  it('[Counter]: -2000 to up to 1 opponent Leader or Character; then with an active Leader, -1000 to up to 1 more', () => {
    const g = start();
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', ATT)]);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.leader('p2')]);
    expect(g.power(g.find('p2', 'characters', ATT))).toBe(5000);
    expect(g.power(g.leader('p2'))).toBe(4000);
  });

  it('either Leader or Character of the opponent can be chosen, never your own', () => {
    const g = start();
    expect(canPick(g, g.leader('p2'))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.leader('p1'))).toBe(false);
  });

  it('QA-OP04 Q10: the same card may take both (-3000 in all)', () => {
    const g = start();
    pick(g, [g.find('p2', 'characters', ATT)]);
    pick(g, [g.find('p2', 'characters', ATT)]);
    expect(g.power(g.find('p2', 'characters', ATT))).toBe(4000);
  });

  it('the -1000 needs an active Leader: with a rested Leader only the -2000 is given', () => {
    const g = start({ leader: { card: 'ST01-001', rested: true } });
    pick(g, [g.find('p2', 'characters', ATT)]);
    expect(dec(g)?.kind).not.toBe('choose');
    expect(g.power(g.find('p2', 'characters', ATT))).toBe(5000);
  });

  it('"up to 1": the first may be skipped and the second still happens ("Then" is sequential)', () => {
    const g = start();
    none(g);
    pick(g, [g.find('p2', 'characters', ATT)]);
    expect(g.power(g.find('p2', 'characters', ATT))).toBe(6000);
  });

  it('both reductions count in the battle: 7000 - 3000 = 4000 is below the 5000 Leader, so no damage', () => {
    const g = start();
    pick(g, [g.find('p2', 'characters', ATT)]);
    pick(g, [g.find('p2', 'characters', ATT)]);
    g.act({ type: 'endCounter' });
    expect(g.life('p1')).toBe(3);
  });
});
