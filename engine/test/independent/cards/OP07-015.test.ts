/**
 * OP07-015 Monkey.D.Dragon (Character, Red, cost 8, 9000, no Counter, type Revolutionary Army).
 *
 * Card text (cards/data):
 *   "[Rush](This card can attack on the turn in which it is played.) [On Play] Give up to 2 rested
 *    DON!! cards to your Leader or 1 of your Characters."
 *
 * Rules relied on: CR 10-1-1 [Rush]; "up to 2" (0, 1 or 2); only RESTED DON!! cards from the cost
 * area; all the DON!! go to the same card (a Leader or ONE Character); DON!! given adds +1000 power
 * on its owner's turn (CR 6-5-5-2, RL-13); RL-35.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, canAttack, noDefence } from '../helpers.ts';
import { choiceCards, choose, donOf, game, playCard, SC } from './helpers-op07-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP07-015';

function setup(active = 8, chars: string[] = [SC.c1p3]) {
  return game({ hand: [ME], costArea: { active, rested: 0 }, characters: chars });
}

/** After playing, the engine first asks how many rested DON!! (options 2 / 1 / 0), then who receives them. */
function give(g: TestGame, target: string, n = 2) {
  act(g, { type: 'pick', choice: { option: String(n) } });
  choose(g, [target]);
}

describe('OP07-015 Monkey.D.Dragon: [On Play] give up to 2 rested DON!! to the Leader or 1 Character', () => {
  it('happy path: 2 rested DON!! go to the Leader, which becomes 7000 on my turn', () => {
    const g = setup();
    playCard(g, ME);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 8, active: 0, given: 0 });
    give(g, g.leader('p1'));
    expect(donOf(g, 'p1')).toMatchObject({ rested: 6, given: 2 });
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('targets: the Leader and each of my Characters (including Dragon himself)', () => {
    const g = setup();
    playCard(g, ME);
    act(g, { type: 'pick', choice: { option: '2' } });
    expect(choiceCards(g).sort()).toEqual(['ST01-001', ME, SC.c1p3].sort());
  });

  it('both DON!! go to the same Character: Komachiyo 3000 → 5000', () => {
    const g = setup();
    playCard(g, ME);
    const k = g.find('p1', 'characters', SC.c1p3);
    give(g, k);
    expect(g.power(k)).toBe(5000);
    expect(donOf(g, 'p1').given).toBe(2);
  });

  it('Dragon can give them to himself: 9000 → 11000', () => {
    const g = setup();
    playCard(g, ME);
    const d = g.find('p1', 'characters', ME);
    give(g, d);
    expect(g.power(d)).toBe(11000);
  });

  it('only RESTED DON!! are given: active DON!! stay active', () => {
    const g = setup(9);
    playCard(g, ME);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 8, active: 1 });
    give(g, g.leader('p1'));
    expect(donOf(g, 'p1')).toMatchObject({ rested: 6, active: 1, given: 2 });
  });

  it('"up to 2": giving just 1 DON!! is allowed (Leader 5000 → 6000)', () => {
    const g = setup();
    playCard(g, ME);
    give(g, g.leader('p1'), 1);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 7, given: 1 });
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('"up to 2": choosing no receiver gives no DON!!', () => {
    const g = setup();
    playCard(g, ME);
    act(g, { type: 'pick', choice: { option: '0' } });
    expect(donOf(g, 'p1')).toMatchObject({ rested: 8, given: 0 });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Rush]: Dragon can attack on the turn he is played, and 9000 beats a Leader', () => {
    const g = setup();
    playCard(g, ME);
    act(g, { type: 'pick', choice: { option: '0' } });
    const d = g.find('p1', 'characters', ME);
    expect(g.card(d).keywords).toContain('Rush');
    expect(canAttack(g, d, g.leader('p2'))).toBe(true);
    attack(g, d, g.leader('p2'));
    noDefence(g);
    expect(g.life('p2')).toBe(3);
  });

  it('DON!! given with the effect make a Rush attacker stronger: Dragon with 2 DON!! hits for 11000', () => {
    const g = setup();
    playCard(g, ME);
    const d = g.find('p1', 'characters', ME);
    give(g, d);
    expect(g.power(d)).toBe(11000);
  });

  it('with no Characters other than Dragon the Leader and Dragon are the only receivers', () => {
    const g = setup(8, []);
    playCard(g, ME);
    act(g, { type: 'pick', choice: { option: '2' } });
    expect(choiceCards(g).sort()).toEqual(['ST01-001', ME].sort());
  });
});
