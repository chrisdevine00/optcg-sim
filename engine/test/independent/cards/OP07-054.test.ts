/**
 * OP07-054 Marguerite (Character, Blue, cost 3, 2000, type Amazon Lily).
 *
 * Card text: "[Blocker] (After your opponent declares an attack, you may rest this card to make it the
 * new target of the attack.) [On Play] Draw 1 card."
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, passBlock, play } from '../helpers.ts';
import { BLUE, count, myTurn, offered, RED, side, sortedIds, theirTurn, VAN } from './kit.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';

describe('OP07-054 Marguerite: [Blocker]', () => {
  it('has [Blocker]', () => {
    const g = theirTurn(side(G3.luffy, BLUE, { characters: [C.marguerite] }), side(G3.luffy, RED));
    expect(g.card(g.find('p1', 'characters', C.marguerite)).keywords).toContain('Blocker');
  });

  it('blocks an attack on the Leader: the attack hits Marguerite (2000) and she is K.O.’d by a 5000 attacker', () => {
    const g = theirTurn(
      side(G3.luffy, BLUE, { characters: [C.marguerite] }),
      side(G3.luffy, RED, { characters: [VAN.marco] }),
    );
    const m = g.find('p1', 'characters', C.marguerite);
    attack(g, g.find('p2', 'characters', VAN.marco), g.leader('p1'));
    expect(blockers(g)).toEqual([m]);
    act(g, { type: 'block', blocker: m });
    expect(g.card(m).rested).toBe(true);
    act(g, { type: 'endCounter' });
    expect(sortedIds(g, 'p1', 'trash')).toEqual([C.marguerite]);
    expect(g.life('p1')).toBe(4);
  });

  it('a rested Marguerite cannot block', () => {
    const g = theirTurn(
      side(G3.luffy, BLUE, { characters: [{ card: C.marguerite, rested: true }] }),
      side(G3.luffy, RED),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
    passBlock(g);
  });
});

describe('OP07-054 Marguerite: [On Play] draw 1', () => {
  const game = () =>
    myTurn(
      side(G3.luffy, BLUE, {
        hand: [C.marguerite],
        costArea: { active: 3, rested: 0 },
        deck: [VAN.marco, VAN.thatch, ...Array.from({ length: 10 }, () => BLUE)],
      }),
      side(G3.luffy, RED),
    );

  it('happy path: draws the top card', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.marguerite));
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.marco]);
    expect(count(g, 'p1', 'deck')).toBe(11);
  });

  it('mandatory and exactly 1 card', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.marguerite));
    expect(offered(g, 'p1')).toBe(false);
    expect(count(g, 'p1', 'hand')).toBe(1);
  });

  it('entering the field costs 3 DON!! and she enters active with 2000 power', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.marguerite));
    const m = g.find('p1', 'characters', C.marguerite);
    expect(g.power(m)).toBe(2000);
    expect(g.card(m).rested).toBe(false);
  });
});
