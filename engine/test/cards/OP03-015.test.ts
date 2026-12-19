/** OP03-015 Lim. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { dec, expectDecision, game, none, pick, V } from './helpers.ts';
import { canPick, koedInBattle, koByEffect, mk, OPP, PLAIN_BLUE } from './helpers-op03g1.ts';

const ID = 'OP03-015';
const SHC_LEADER = 'ST01-001';

describe('OP03-015 Lim', () => {
  it('[Blocker]', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it("[Opponent's Turn] when K.O.'d in battle: give up to 1 of your opponent's Leader or Character cards -2000 power during this turn", () => {
    const g = koedInBattle(ID, { leader: SHC_LEADER }, { characters: [V.c3] });
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.leader('p2'))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(3000);
  });

  it('may lower the opponent’s Leader instead', () => {
    const g = koedInBattle(ID, { leader: SHC_LEADER });
    pick(g, [g.leader('p2')]);
    expect(g.power(g.leader('p2'))).toBe(3000);
  });

  it("also when K.O.'d by an opponent's effect on the opponent's turn", () => {
    const g = game(
      { leader: SHC_LEADER, characters: [ID] },
      { leader: PLAIN_BLUE, characters: [V.c3] },
      OPP,
    );
    koByEffect(g, 'p1', ID);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.leader('p2')]);
    expect(g.power(g.leader('p2'))).toBe(3000);
  });

  it('"up to 1": may choose none', () => {
    const g = koedInBattle(ID, { leader: SHC_LEADER });
    none(g);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  it('not on your own turn: K.O.’d by your own effect does nothing', () => {
    const g = mk({ characters: [ID] }, { leader: PLAIN_BLUE });
    g.state = applyOp(g.state, { op: 'ko', card: g.find('p1', 'characters', ID), by: 'p1' }).state;
    expect(dec(g)?.kind).toBe('main');
  });
});
