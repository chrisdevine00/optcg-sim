/** ST08-013 Mr.2.Bon.Kurei(Bentham). QA-ST08 Q3; audit reading R6. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  dec,
  decline,
  expectDecision,
  game,
  ids,
  NEUTRAL_LEADER,
  PLAIN_BLUE,
  V,
} from './helpers-st0109g5.ts';
import { finishBattle } from './helpers-st0109g3.ts';

const ID = 'ST08-013'; // cost 5, 6000
/** p2's turn: p2's `attacker` attacks p1's rested Bentham, which has `don` DON!! given. */
const attacked = (attacker: string, don = 1, extra: object = {}) => {
  const g = game(
    { leader: NEUTRAL_LEADER, characters: [{ card: ID, rested: true, don }], ...extra },
    { leader: PLAIN_BLUE, characters: [attacker] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({
    type: 'attack',
    attacker: g.find('p2', 'characters', attacker),
    target: g.find('p1', 'characters', ID),
  });
  return g;
};

describe('ST08-013 Mr.2.Bon.Kurei(Bentham)', () => {
  it("[DON!! x1] at the end of the battle: may K.O. the opponent's Character battled; if you do, K.O. this Character", () => {
    const g = attacked(V.c1);
    finishBattle(g);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(ids(g, 'p2', 'characters')).toEqual([]);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(ids(g, 'p2', 'trash')).toEqual([V.c1]);
    expect(ids(g, 'p1', 'trash')).toEqual([ID]);
  });

  it('declining the "may": nobody is K.O.\'d, Bentham stays', () => {
    const g = attacked(V.c1);
    finishBattle(g);
    decline(g);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c1]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('reading R6: a Character that cannot be K.O.\'d by effects stays, and so does Bentham ("If you do" fails)', () => {
    const FUKUROU = 'OP03-088'; // 3000, "This Character cannot be K.O.'d by effects"
    const g = attacked(FUKUROU);
    finishBattle(g);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(ids(g, 'p2', 'characters')).toEqual([FUKUROU]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(ids(g, 'p1', 'trash')).toEqual([]);
  });

  it('Q3: when Bentham lost the battle and is in the trash the effect cannot be used', () => {
    const g = attacked(V.c7);
    finishBattle(g);
    expect(ids(g, 'p1', 'trash')).toEqual([ID]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c7]);
    expect(dec(g)?.kind).not.toBe('optional');
  });

  it('needs [DON!! x1]: with no DON!! given it does not activate', () => {
    const g = attacked(V.c1, 0);
    finishBattle(g);
    expect(dec(g)?.kind).not.toBe('optional');
    expect(ids(g, 'p2', 'characters')).toEqual([V.c1]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });

  it("when Bentham wins attacking, the opponent's Character is already in the trash and nothing more happens", () => {
    const g = game(
      { leader: NEUTRAL_LEADER, characters: [{ card: ID, don: 1 }] },
      { leader: PLAIN_BLUE, characters: [{ card: V.c1, rested: true }] },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', ID),
      target: g.find('p2', 'characters', V.c1),
    });
    finishBattle(g);
    expect(ids(g, 'p2', 'trash')).toEqual([V.c1]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(dec(g)?.kind).toBe('main');
  });

  it('does not activate when it battles a Leader', () => {
    const g = game(
      { leader: NEUTRAL_LEADER, characters: [{ card: ID, don: 1 }] },
      { leader: PLAIN_BLUE },
    );
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
    finishBattle(g);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    expect(dec(g)?.kind).toBe('main');
  });
});
