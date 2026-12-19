/** OP04-071 Mr.4(Babe). */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, endCounter, expectDecision, passBlock, V } from './helpers.ts';
import { BW_LEADER, ca, canAccept, oppAttack } from './helpers-op04g4.ts';

const ID = 'OP04-071';
const attacked = (active = 3) =>
  oppAttack({ leader: BW_LEADER, characters: [ID], costArea: ca(active) });
const mr4 = (g: ReturnType<typeof attacked>) => g.find('p1', 'characters', ID);
const canBlock = (g: ReturnType<typeof attacked>) =>
  g.legal().some((a) => a.type === 'block' && a.blocker === mr4(g));

describe('OP04-071 Mr.4(Babe)', () => {
  it("[On Your Opponent's Attack] DON!! −1: gains [Blocker] and +1000 power, and can block the attack", () => {
    const g = attacked();
    expect(g.card(mr4(g)).keywords).not.toContain('Blocker');
    accept(g);
    expect(don(g, 'p1')).toMatchObject({ active: 2, deck: 8 });
    expect(g.card(mr4(g)).keywords).toContain('Blocker');
    expect(g.power(mr4(g))).toBe(7000);
    expectDecision(g, 'block', 'p1');
    expect(canBlock(g)).toBe(true);
  });

  it('declining pays no DON!! and Mr.4 cannot block', () => {
    const g = attacked();
    decline(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, deck: 7 });
    expect(canBlock(g)).toBe(false);
    expect(g.power(mr4(g))).toBe(6000);
  });

  it('blocking with the boosted Mr.4 rests it and he is the new target', () => {
    const g = attacked();
    accept(g);
    g.act({ type: 'block', blocker: mr4(g) });
    expect(g.card(mr4(g)).rested).toBe(true);
    endCounter(g);
    // the 9000-power attacker beats his 7000
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.life('p1')).toBe(3);
  });

  it('the [Blocker] and +1000 end with the battle', () => {
    const g = attacked();
    accept(g);
    passBlock(g);
    endCounter(g);
    while (g.decider === 'p1' && g.legal().some((a) => a.type === 'trigger')) {
      g.act({ type: 'trigger', activate: false });
    }
    expectDecision(g, 'main', 'p2');
    expect(g.card(mr4(g)).keywords).not.toContain('Blocker');
    expect(g.power(mr4(g))).toBe(6000);
  });

  it('with no DON!! on the field the cost cannot be paid', () => {
    const g = oppAttack({ leader: BW_LEADER, characters: [ID] });
    if (g.legal().some((a) => a.type === 'optional')) expect(canAccept(g)).toBe(false);
    expect(canBlock(g)).toBe(false);
  });
});
