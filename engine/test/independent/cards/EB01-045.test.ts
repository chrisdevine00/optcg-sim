/**
 * EB01-045 Brook (Character, Black, cost 3, 4000, Counter +1000, {Slash}, {Rumbar Pirates}).
 * "[On Play] If your opponent has a Character with a cost of 0, this Character gains [Rush] during
 *  this turn."
 * Q&A (EB01-045): if after gaining [Rush] the opponent no longer has a Character with a cost of 0
 * during that turn, this Character can still attack.
 *
 * Nothing in the card pool has a printed cost of 0: the cost 0 Character is made with Hina (ST06-008,
 * [On Play] −4 cost to an opponent Character this turn). Hina and Brook cost 3 each.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  activate,
  attack,
  canAttackAny,
  choose,
  game,
  kind,
  LD,
  makeCostZero,
  play,
  VN,
} from './helpers-eb01-ind-g2.ts';

const B = 'EB01-045';

function brookGame(p2: string[], hand: string[] = [VN.hina, B], leader: string = LD.cp9) {
  return game(leader, { hand, life: [VN.mohji, VN.mohji, VN.mohji, VN.mohji] }, { characters: p2 });
}

describe('EB01-045 Brook', () => {
  it('opponent has a cost 0 Character: gains [Rush] and can attack on the turn it is played', () => {
    const g = brookGame([VN.c2]);
    makeCostZero(g, g.find('p2', 'characters', VN.c2));
    play(g, g.find('p1', 'hand', B));
    const brook = g.find('p1', 'characters', B);
    expect(g.card(brook).keywords).toContain('Rush');
    expect(canAttackAny(g, brook)).toBe(true);
  });

  it('the Rush attack on the opponent Leader works', () => {
    const g = brookGame([VN.c2]);
    makeCostZero(g, g.find('p2', 'characters', VN.c2));
    play(g, g.find('p1', 'hand', B));
    attack(g, g.find('p1', 'characters', B), g.leader('p2'));
    expect(kind(g)).toBe('block');
  });

  it('no cost 0 Character on the opponent side: no [Rush], cannot attack this turn', () => {
    const g = brookGame([VN.c1], [B]);
    play(g, g.find('p1', 'hand', B));
    const brook = g.find('p1', 'characters', B);
    expect(g.card(brook).keywords).not.toContain('Rush');
    expect(canAttackAny(g, brook)).toBe(false);
  });

  it('a cost 1 Character is not enough', () => {
    const g = brookGame([VN.c1, VN.c2], [B]);
    play(g, g.find('p1', 'hand', B));
    expect(canAttackAny(g, g.find('p1', 'characters', B))).toBe(false);
  });

  it("the cost 0 Character must be the opponent's: no opponent Characters at all gives no [Rush]", () => {
    const g = brookGame([], [B]);
    play(g, g.find('p1', 'hand', B));
    expect(canAttackAny(g, g.find('p1', 'characters', B))).toBe(false);
  });

  it('the condition is checked on play: a cost 0 Character that appears afterwards does not give [Rush]', () => {
    const g = brookGame([VN.c2], [B, VN.hina]);
    play(g, g.find('p1', 'hand', B));
    makeCostZero(g, g.find('p2', 'characters', VN.c2));
    expect(canAttackAny(g, g.find('p1', 'characters', B))).toBe(false);
  });

  it("Q&A: if the opponent's cost 0 Character is gone afterwards, Brook can still attack", () => {
    const g = game(
      'EB01-040',
      { hand: [VN.hina, B], life: [VN.mohji, VN.mohji, VN.mohji, VN.mohji] },
      { characters: [VN.c2, VN.c4] },
    );
    makeCostZero(g, g.find('p2', 'characters', VN.c2));
    play(g, g.find('p1', 'hand', B));
    // Kyros's [Activate: Main] K.O.s the cost 0 Character.
    activate(g, g.leader('p1'));
    choose(g, [g.find('p2', 'characters', VN.c2)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([VN.c4]);
    expect(canAttackAny(g, g.find('p1', 'characters', B))).toBe(true);
  });

  it('[Rush] lasts only during this turn', () => {
    const g = brookGame([VN.c2]);
    makeCostZero(g, g.find('p2', 'characters', VN.c2));
    play(g, g.find('p1', 'hand', B));
    act(g, { type: 'endTurn' });
    expect(g.card(g.find('p1', 'characters', B)).keywords).not.toContain('Rush');
  });
});
