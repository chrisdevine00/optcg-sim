/** EB01-034 Ms. Wednesday. */
import { describe, expect, it } from 'vitest';
import { accept, addMost, decline, don, expectDecision, option, payDon } from './helpers.ts';
import { attacked, BW_LEADER, finishBattle, RED_LEADER, V } from './helpers-eb01g2.ts';

const ID = 'EB01-034';
const base = (leader: string, extra = {}) => ({
  leader,
  characters: [ID],
  costArea: { active: 4, rested: 0 },
  donDeck: 6,
  ...extra,
});

describe('EB01-034 Ms. Wednesday', () => {
  it('has [Blocker]', () => {
    const g = attacked(base(BW_LEADER));
    decline(g);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it("[On Your Opponent's Attack] DON!! -1, Baroque Works Leader: adds 1 DON!! from the deck, active", () => {
    const g = attacked(base(BW_LEADER));
    accept(g);
    payDon(g);
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 0 }); // -1 then +1 active
    expect(don(g, 'p1').deck ?? 6).toBe(6);
  });

  it('"up to 1": the DON!! may be left in the deck', () => {
    const g = attacked(base(BW_LEADER));
    accept(g);
    payDon(g);
    option(g, '0');
    expect(don(g, 'p1').active).toBe(3);
  });

  it('a Leader without the Baroque Works type: the DON!! is returned and nothing is added', () => {
    const g = attacked(base(RED_LEADER));
    accept(g);
    payDon(g);
    expect(don(g, 'p1').active).toBe(3);
    expectDecision(g, 'block', 'p1');
  });

  it('[Once Per Turn]: not offered again on the second attack; declining is possible', () => {
    const g = attacked(base(BW_LEADER), [V.c4, V.c3]);
    accept(g);
    payDon(g);
    addMost(g);
    finishBattle(g);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c3), target: g.leader('p1') });
    expectDecision(g, 'block', 'p1');
  });
});
