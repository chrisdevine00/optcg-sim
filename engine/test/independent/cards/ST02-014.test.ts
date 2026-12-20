/**
 * ST02-014 X.Drake (Character, Green, cost 4, 5000, Counter +1000, {Drake Pirates}/{Navy}/{Supernovas}).
 * "[DON!! x1] [Your Turn] If this Character is rested, your "Supernovas" or "Navy" type Leaders and
 * Characters gain +1000 power."
 * Official Q&A (ledger Q33): a Character with both types gains +1000, not +2000.
 */
import { describe, expect, it } from 'vitest';
import { at, endTurn, LD, pos, SC, VN } from './helpers-st0109-ind-g2.ts';

const U = 'ST02-014';
const rested = { card: U, rested: true, don: 1 };
const side = { costArea: { active: 8, rested: 0 } };

describe('ST02-014 X.Drake', () => {
  it('rested with 1 DON!!: my Supernovas Leader gains +1000', () => {
    const g = pos({ ...side, leader: LD.kid, characters: [rested] });
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('rested with 1 DON!!: my Supernovas and Navy Characters gain +1000', () => {
    const g = pos({ ...side, characters: [rested, SC.nova4, SC.navy2] });
    expect(g.power(at(g, 'p1', 'characters', SC.nova4))).toBe(7000);
    expect(g.power(at(g, 'p1', 'characters', SC.navy2))).toBe(5000);
  });

  it('a Leader or Character with neither type gains nothing', () => {
    const g = pos({ ...side, leader: LD.croc, characters: [rested, VN.c3] });
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(at(g, 'p1', 'characters', VN.c3))).toBe(5000);
  });

  it('(Q33) X.Drake has both types and gains only +1000 for himself', () => {
    const g = pos({ ...side, characters: [rested] });
    // 5000 base + 1000 for the DON!! given to him on my turn + one +1000 from his own effect.
    expect(g.power(at(g, 'p1', 'characters', U))).toBe(7000);
  });

  it('"If this Character is rested": while active nothing is gained', () => {
    const g = pos({
      ...side,
      leader: LD.kid,
      characters: [{ card: U, don: 1 }, SC.nova4],
    });
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(at(g, 'p1', 'characters', SC.nova4))).toBe(6000);
  });

  it('[DON!! x1]: rested but with no DON!! given nothing is gained', () => {
    const g = pos({
      ...side,
      leader: LD.kid,
      characters: [{ card: U, rested: true }, SC.nova4],
    });
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(at(g, 'p1', 'characters', SC.nova4))).toBe(6000);
  });

  it('only "your" cards: the opponent’s Supernovas and Navy cards gain nothing', () => {
    const g = pos(
      { ...side, characters: [rested] },
      { leader: LD.kid, characters: [SC.nova4, SC.navy2] },
    );
    expect(g.power(g.leader('p2'))).toBe(5000);
    expect(g.power(at(g, 'p2', 'characters', SC.nova4))).toBe(6000);
    expect(g.power(at(g, 'p2', 'characters', SC.navy2))).toBe(4000);
  });

  it('[Your Turn] only: no bonus during the opponent’s turn', () => {
    const g = pos({ ...side, leader: LD.kid, characters: [rested] });
    expect(g.power(g.leader('p1'))).toBe(6000);
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('two rested X.Drakes each add +1000 to a Supernovas Leader', () => {
    const g = pos({ ...side, leader: LD.kid, characters: [rested, rested] });
    expect(g.power(g.leader('p1'))).toBe(7000);
  });
});
