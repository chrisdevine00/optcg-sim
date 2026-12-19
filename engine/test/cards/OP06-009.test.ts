/** OP06-009 Shuraiya. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, game, PLAIN_BLUE } from './helpers.ts';
import { attackLeader, boost, finishBattle, mk } from './helpers-a09g1.ts';

const ID = 'OP06-009';
const CA = { active: 5, rested: 0 };

describe('OP06-009 Shuraiya', () => {
  it('has [Blocker]', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it("[When Attacking]: base power becomes your opponent's Leader's power until the start of your next turn", () => {
    const g = mk({ characters: [ID] });
    const id = g.find('p1', 'characters', ID);
    expect(g.power(id)).toBe(4000);
    attackLeader(g, id);
    expect(g.power(id)).toBe(5000);
    finishBattle(g);
    g.act({ type: 'endTurn' });
    expect(g.power(id)).toBe(5000);
    g.act({ type: 'endTurn' });
    expect(g.power(id)).toBe(4000);
  });

  it('its own DON!! add on top of the new base power (QA-OP06 Q3)', () => {
    const g = mk({ characters: [{ card: ID, don: 1 }], costArea: CA });
    const id = g.find('p1', 'characters', ID);
    attackLeader(g, id);
    expect(g.power(id)).toBe(6000);
  });

  it("reads the Leader's power when the effect resolves: a later Counter does not change it (QA-OP06 Q5)", () => {
    const g = mk({ characters: [ID] });
    const id = g.find('p1', 'characters', ID);
    attackLeader(g, id);
    boost(g, g.leader('p2'), 1000, 3);
    expect(g.power(id)).toBe(5000);
  });

  it("[On Block]: takes the attacking Leader's power (DON!! included) and a Counter may still raise it (QA-OP06 Q4)", () => {
    const g = game(
      { leader: 'ST01-001', characters: [ID], hand: ['ST01-014'] },
      { leader: { card: PLAIN_BLUE, don: 3 }, costArea: CA },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.leader('p2'), target: g.leader('p1') });
    expectDecision(g, 'block', 'p1');
    g.act({ type: 'block', blocker: g.find('p1', 'characters', ID) });
    expect(g.power(g.find('p1', 'characters', ID))).toBe(8000);
    expect(dec(g)?.kind).toBe('counter');
    boost(g, g.find('p1', 'characters', ID), 2000, 4);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(10000);
  });
});
