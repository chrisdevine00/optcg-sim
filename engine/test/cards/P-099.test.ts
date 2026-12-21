/** P-099 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, payDon } from './helpers.ts';
import { finishBattle } from './helpers-w4sb.ts';
import { mk } from './helpers-prestg2.ts';

const ID = 'P-099';
const start = (active = 10) => mk({ characters: [ID], costArea: { active, rested: 0 } });
const attack = (g: ReturnType<typeof start>) =>
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });

describe('P-099 Monkey.D.Luffy', () => {
  it('[When Attacking] DON!! −10: sets this Character as active', () => {
    const g = start();
    attack(g);
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(10);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(false);
    finishBattle(g);
  });

  it('"DON!! −10" is optional: declining keeps him rested and returns nothing', () => {
    const g = start();
    attack(g);
    decline(g);
    expect(don(g, 'p1').deck).toBe(0);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
  });

  it('with only 9 DON!! on the field the cost cannot be paid and he stays rested', () => {
    const g = start(9);
    attack(g);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(don(g, 'p1').deck).toBe(1);
  });
});
