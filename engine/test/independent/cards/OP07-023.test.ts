/**
 * OP07-023 Caribou (Character, Green, cost 4, 5000, Counter +1000, Caribou Pirates / Supernovas).
 *
 * Card text (cards/data):
 *   "If you have 6 or more rested DON!! cards, this Character gains +1000 power. [Blocker] (After
 *    your opponent declares an attack, you may rest this card to make it the new target of the
 *    attack.)"
 *
 * Rules relied on: a continuous effect is live (re-checked as DON!! states change, CR 8-1-3);
 * "rested DON!! cards" are the DON!! in my cost area that are rested; the opponent's DON!! do not
 * count; CR 10-1-4-1 [Blocker].
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, passCounter } from '../helpers.ts';
import { game, LEAD, playCard, RED, side, theirTurn } from './helpers-op07-ind-g2.ts';

const ME = 'OP07-023';

const power = (g: ReturnType<typeof game>) => g.power(g.find('p1', 'characters', ME));

describe('OP07-023 Caribou: +1000 power with 6 or more rested DON!!', () => {
  it('6 rested DON!!: 6000 power', () => {
    const g = game({ characters: [ME], costArea: { active: 4, rested: 6 } });
    expect(power(g)).toBe(6000);
  });

  it('5 rested DON!!: 5000 power (the limit is 6)', () => {
    const g = game({ characters: [ME], costArea: { active: 5, rested: 5 } });
    expect(power(g)).toBe(5000);
  });

  it('more than 6 rested DON!! still gives just +1000', () => {
    const g = game({ characters: [ME], costArea: { active: 0, rested: 10 } });
    expect(power(g)).toBe(6000);
  });

  it('active DON!! do not count: 10 active DON!! give no bonus', () => {
    const g = game({ characters: [ME], costArea: { active: 10, rested: 0 } });
    expect(power(g)).toBe(5000);
  });

  it('the condition is live: resting a 6th DON!! by paying a cost turns the bonus on', () => {
    const g = game({
      characters: [ME],
      hand: [SC1],
      costArea: { active: 2, rested: 5 },
    });
    expect(power(g)).toBe(5000);
    playCard(g, SC1);
    expect(power(g)).toBe(6000);
  });

  it('only my DON!! count: the opponent’s 6 rested DON!! give nothing', () => {
    const g = game(
      { characters: [ME], costArea: { active: 10, rested: 0 } },
      {
        costArea: { active: 4, rested: 6 },
      },
    );
    expect(power(g)).toBe(5000);
  });

  it('the bonus also applies on the opponent’s turn (6 rested DON!!)', () => {
    const g = theirTurn(
      side(LEAD.shanks, RED, { characters: [ME], costArea: { active: 4, rested: 6 } }),
      side(LEAD.luffy, RED),
    );
    expect(g.power(g.find('p1', 'characters', ME))).toBe(6000);
  });
});

describe('OP07-023 Caribou: [Blocker]', () => {
  it('CR 10-1-4-1: blocks; with 6000 power he survives a 5000 attacker, without the bonus he does not', () => {
    const withBonus = theirTurn(
      side(LEAD.shanks, RED, { characters: [ME], costArea: { active: 4, rested: 6 } }),
      side(LEAD.luffy, RED),
    );
    const c = withBonus.find('p1', 'characters', ME);
    attack(withBonus, withBonus.leader('p2'), withBonus.leader('p1'));
    expect(blockers(withBonus)).toEqual([c]);
    act(withBonus, { type: 'block', blocker: c });
    passCounter(withBonus);
    expect(withBonus.zone('p1', 'characters')).toHaveLength(1);

    const without = theirTurn(
      side(LEAD.shanks, RED, { characters: [ME], costArea: { active: 10, rested: 0 } }),
      side(LEAD.luffy, RED),
    );
    const c2 = without.find('p1', 'characters', ME);
    attack(without, without.leader('p2'), without.leader('p1'));
    act(without, { type: 'block', blocker: c2 });
    passCounter(without);
    // 5000 vs 5000: the attacker wins ties.
    expect(without.zone('p1', 'characters')).toHaveLength(0);
  });
});

const SC1 = 'OP01-010';
