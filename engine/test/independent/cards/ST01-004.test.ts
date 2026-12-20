/**
 * ST01-004 Sanji (Red Character, cost 2, 4000, no Counter, {Straw Hat Crew}).
 * "[DON!! x2] This Character gains [Rush]."
 * Official Q&A: a Character rested by another effect cannot attack on the turn it is played.
 */
import { describe, expect, it } from 'vitest';
import { act, at, attackers, playFromHand, pos } from './helpers-st0109-ind-g1.ts';

const S = 'ST01-004';

const sanji = (don: number, extra: { rested?: boolean; played?: boolean } = {}) =>
  pos(
    {
      characters: [
        { card: S, don, rested: extra.rested ?? false, playedThisTurn: extra.played ?? true },
      ],
      costArea: { active: 10 - don, rested: 0 },
    },
    {},
  );

describe('ST01-004 Sanji', () => {
  it('played this turn with 2 DON!!: has Rush and may attack', () => {
    const g = sanji(2);
    expect(g.card(at(g, 'p1', 'characters', S)).keywords).toContain('Rush');
    expect(attackers(g)).toContain(at(g, 'p1', 'characters', S));
  });

  it('played this turn with 1 DON!!: no Rush, cannot attack', () => {
    const g = sanji(1);
    expect(g.card(at(g, 'p1', 'characters', S)).keywords).not.toContain('Rush');
    expect(attackers(g)).not.toContain(at(g, 'p1', 'characters', S));
  });

  it('played this turn with no DON!!: cannot attack', () => {
    const g = sanji(0);
    expect(attackers(g)).not.toContain(at(g, 'p1', 'characters', S));
  });

  it('3 DON!! (at least 2): Rush as well', () => {
    const g = sanji(3);
    expect(attackers(g)).toContain(at(g, 'p1', 'characters', S));
  });

  it('Q&A: a rested Sanji with 2 DON!! cannot attack even with Rush', () => {
    const g = sanji(2, { rested: true });
    expect(attackers(g)).not.toContain(at(g, 'p1', 'characters', S));
  });

  it('plays from hand, then the second DON!! given turns Rush on', () => {
    const g = pos({ hand: [S] }, {});
    playFromHand(g, S);
    const s = at(g, 'p1', 'characters', S);
    expect(attackers(g)).not.toContain(s);
    act(g, { type: 'giveDon', target: s });
    expect(attackers(g)).not.toContain(s);
    act(g, { type: 'giveDon', target: s });
    expect(attackers(g)).toContain(s);
  });

  it("with Rush Sanji can attack the opponent's Leader the turn he is played", () => {
    const g = sanji(2);
    const s = at(g, 'p1', 'characters', S);
    expect(
      g.legal().some((a) => a.type === 'attack' && a.attacker === s && a.target === g.leader('p2')),
    ).toBe(true);
  });

  it('not played this turn: attacks normally without any DON!!', () => {
    const g = sanji(0, { played: false });
    expect(attackers(g)).toContain(at(g, 'p1', 'characters', S));
  });
});
