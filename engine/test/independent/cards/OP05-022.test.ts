/**
 * OP05-022 Donquixote Rosinante (Leader, Blue/Green, 5000, 4 Life, Donquixote Pirates / Navy).
 *
 * Card text: "[Blocker] ... [End of Your Turn] If you have 6 or less cards in your hand, set this
 * Leader as active."
 * Q&A: if the Leader activated its [Blocker] and loses the battle, I take damage (a Life card).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, fill, passCounter } from '../helpers.ts';
import { RED, VAN } from './kit.ts';
import { endTurn, og, mg } from './helpers-op05-ind-g1.ts';

const ROS = 'OP05-022';

const SAI_R = { card: VAN.sai, rested: true };

describe('OP05-022 Rosinante: [Blocker]', () => {
  it('has the [Blocker] keyword and offers itself as a blocker when an attack is declared on a rested Character', () => {
    const g = og(ROS, { characters: [SAI_R] }, { characters: [VAN.kingdew] });
    expect(g.card(g.leader('p1')).keywords).toContain('Blocker');
    attack(g, g.find('p2', 'characters', VAN.kingdew), g.find('p1', 'characters', VAN.sai));
    expect(blockers(g)).toContain(g.leader('p1'));
  });

  it('Q&A: the Leader blocks a 7000 attack and loses the battle: I take damage (4 Life to 3)', () => {
    const g = og(ROS, { characters: [SAI_R] }, { characters: [VAN.kingdew] });
    attack(g, g.find('p2', 'characters', VAN.kingdew), g.find('p1', 'characters', VAN.sai));
    act(g, { type: 'block', blocker: g.leader('p1') });
    passCounter(g);
    expect(g.life('p1')).toBe(3);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  it('blocking a 4000 attack with the 5000 Leader: no Life is lost, the Leader is rested', () => {
    const g = og(ROS, { characters: [SAI_R] }, { characters: [VAN.sai] });
    attack(g, g.find('p2', 'characters', VAN.sai), g.find('p1', 'characters', VAN.sai));
    act(g, { type: 'block', blocker: g.leader('p1') });
    passCounter(g);
    expect(g.life('p1')).toBe(4);
    expect(g.card(g.leader('p1')).rested).toBe(true);
  });

  it('blocking takes the attack away from the Character: it is not K.O.’d', () => {
    const g = og(ROS, { characters: [SAI_R] }, { characters: [VAN.kingdew] });
    attack(g, g.find('p2', 'characters', VAN.kingdew), g.find('p1', 'characters', VAN.sai));
    act(g, { type: 'block', blocker: g.leader('p1') });
    passCounter(g);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('a rested Leader cannot block', () => {
    const g = og(
      { card: ROS, rested: true } as never,
      { characters: [SAI_R] },
      { characters: [VAN.kingdew] },
    );
    attack(g, g.find('p2', 'characters', VAN.kingdew), g.find('p1', 'characters', VAN.sai));
    expect(blockers(g)).not.toContain(g.leader('p1'));
  });
});

describe('OP05-022 Rosinante: [End of Your Turn] with 6 or less cards in hand, set this Leader as active', () => {
  function turn(hand: number) {
    const g = mg(ROS, { hand: fill(RED, hand) }, {});
    attack(g, g.leader('p1'), g.leader('p2'));
    return g;
  }

  it('hand of 6: the attacking (rested) Leader is set active at the end of my turn', () => {
    const g = turn(6);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    endTurn(g);
    expect(g.card(g.leader('p1')).rested).toBe(false);
  });

  it('hand of 7: the Leader stays rested (the boundary)', () => {
    const g = turn(7);
    endTurn(g);
    expect(g.card(g.leader('p1')).rested).toBe(true);
  });

  it('hand of 0: the Leader is set active', () => {
    const g = turn(0);
    endTurn(g);
    expect(g.card(g.leader('p1')).rested).toBe(false);
  });

  it('hand of 10: the Leader stays rested', () => {
    const g = turn(10);
    endTurn(g);
    expect(g.card(g.leader('p1')).rested).toBe(true);
  });

  it('an active Leader that did not attack simply stays active', () => {
    const g = mg(ROS, { hand: fill(RED, 3) }, {});
    act(g, { type: 'endTurn' });
    expect(g.card(g.leader('p1')).rested).toBe(false);
  });

  it('the set-active makes the Leader able to block on the opponent’s next turn', () => {
    const g = mg(ROS, { hand: fill(RED, 3), characters: [SAI_R] }, { characters: [VAN.kingdew] });
    attack(g, g.leader('p1'), g.leader('p2'));
    endTurn(g);
    // Opponent's turn: attack my rested Sai with Kingdew; the (active) Leader may block.
    attack(g, g.find('p2', 'characters', VAN.kingdew), g.find('p1', 'characters', VAN.sai));
    expect(blockers(g)).toContain(g.leader('p1'));
  });

  it('with 7 cards in hand the rested Leader cannot block on the opponent’s next turn', () => {
    const g = mg(ROS, { hand: fill(RED, 7), characters: [SAI_R] }, { characters: [VAN.kingdew] });
    attack(g, g.leader('p1'), g.leader('p2'));
    endTurn(g);
    attack(g, g.find('p2', 'characters', VAN.kingdew), g.find('p1', 'characters', VAN.sai));
    expect(blockers(g)).not.toContain(g.leader('p1'));
  });
});
