/**
 * OP07-008 Mr. Tanaka (Character, Red, cost 3, 3000, no Counter, FILM / Grantesoro).
 *
 * Card text (cards/data):
 *   effectText: "[Blocker] (After your opponent declares an attack, you may rest this card to make
 *     it the new target of the attack.)"
 *   triggerText: "Play this card."
 *
 * Rules relied on: CR 10-1-4-1 [Blocker]; RL-25 / CR 10-1-5: a [Trigger] costs nothing but its own
 * activation cost and the card is played, not added to hand; a card with no Counter value cannot be
 * used for [Counter].
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, decision, fill, passBlock, passCounter } from '../helpers.ts';
import {
  canCounterWith,
  donOf,
  game,
  LEAD,
  RED,
  settleYes,
  side,
  sortedIds,
  theirTurn,
} from './helpers-op07-ind-g2.ts';

const ME = 'OP07-008';

describe('OP07-008 Mr. Tanaka: [Blocker]', () => {
  it('CR 10-1-4-1: blocks an attack on the Leader and is K.O.’d by the 5000 attacker', () => {
    const g = theirTurn(side(LEAD.shanks, RED, { characters: [ME] }), side(LEAD.luffy, RED));
    const tanaka = g.find('p1', 'characters', ME);
    expect(g.card(tanaka).keywords).toContain('Blocker');
    expect(g.power(tanaka)).toBe(3000);
    attack(g, g.leader('p2'), g.leader('p1'));
    expect(blockers(g)).toEqual([tanaka]);
    act(g, { type: 'block', blocker: tanaka });
    passCounter(g);
    expect(g.life('p1')).toBe(4);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([ME]);
  });

  it('a rested Tanaka cannot block', () => {
    const g = theirTurn(
      side(LEAD.shanks, RED, { characters: [{ card: ME, rested: true }] }),
      side(LEAD.luffy, RED),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });

  it('he blocks a 2000-power attacker and survives (3000 > 2000)', () => {
    const g = theirTurn(
      side(LEAD.shanks, RED, { characters: [ME] }),
      side(LEAD.luffy, RED, { characters: ['OP07-013'] }),
    );
    const tanaka = g.find('p1', 'characters', ME);
    attack(g, g.find('p2', 'characters', 'OP07-013'), g.leader('p1'));
    act(g, { type: 'block', blocker: tanaka });
    passCounter(g);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([ME]);
    expect(g.card(tanaka).rested).toBe(true);
  });
});

describe('OP07-008 Mr. Tanaka: no Counter value', () => {
  it('cannot be used as a Counter from hand', () => {
    const g = theirTurn(side(LEAD.shanks, RED, { hand: [ME] }), side(LEAD.luffy, RED));
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    expect(canCounterWith(g, g.find('p1', 'hand', ME))).toBe(false);
  });
});

describe('OP07-008 Mr. Tanaka: [Trigger] Play this card', () => {
  function lifeGame() {
    return theirTurn(
      side(LEAD.shanks, RED, {
        life: [ME, ...fill(RED, 3)],
        costArea: { active: 0, rested: 0 },
        donDeck: 10,
      }),
      side(LEAD.luffy, RED),
    );
  }

  it('activating the [Trigger] plays Tanaka to the field, not to hand, with no DON!! paid', () => {
    const g = lifeGame();
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(decision(g)).toMatchObject({ kind: 'trigger', player: 'p1' });
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'characters')).toEqual([ME]);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(g.life('p1')).toBe(3);
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 0 });
  });

  it('declining the [Trigger] adds Tanaka to hand instead', () => {
    const g = lifeGame();
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: false });
    expect(sortedIds(g, 'p1', 'hand')).toEqual([ME]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('the Character played by [Trigger] is active (it can block the next attack)', () => {
    const g = lifeGame();
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1');
    const tanaka = g.find('p1', 'characters', ME);
    expect(g.card(tanaka).rested).toBe(false);
  });

  it('in the Main Phase the card is played normally for its cost 3', () => {
    const g = game({ hand: [ME], costArea: { active: 3, rested: 0 } });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', ME) });
    settleYes(g, 'p1');
    expect(sortedIds(g, 'p1', 'characters')).toEqual([ME]);
    expect(donOf(g, 'p1').active).toBe(0);
  });
});
