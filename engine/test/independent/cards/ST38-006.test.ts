/**
 * ST38-006 Miss.Valentine(Mikita) (Blue Character, cost 4, 5000, Counter +1000, {Baroque Works}).
 * "[On K.O.] If your Leader's type includes "Baroque Works", draw 2 cards."
 */
import { describe, expect, it } from 'vitest';
import { lightning } from './op18/kit-c.ts';
import { act, at, atMain, deck, endBattle, hand, LD, pos, VN } from './helpers-st37-38.ts';

const M = 'ST38-006';

function koBattle(leader: string) {
  const g = pos({ leader, characters: [{ card: M, rested: true }] }, { characters: [VN.c4] }, 'p2');
  act(g, {
    type: 'attack',
    attacker: at(g, 'p2', 'characters', VN.c4),
    target: at(g, 'p1', 'characters', M),
  });
  endBattle(g);
  return g;
}

describe('ST38-006 Valentine', () => {
  it("Baroque Works Leader: K.O.'d in battle, draws 2 (no question asked)", () => {
    const g = koBattle(LD.croc);
    expect(hand(g)).toHaveLength(2);
    expect(deck(g)).toHaveLength(8);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('Leader whose type merely includes "Baroque Works" (ST38-001 {Seven Warlords}/{Baroque Works}) counts', () => {
    const g = koBattle('ST38-001');
    expect(hand(g)).toHaveLength(2);
  });

  it('non-Baroque Works Leader: draws nothing', () => {
    const g = koBattle(LD.luffy);
    expect(hand(g)).toHaveLength(0);
    expect(deck(g)).toHaveLength(10);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it("K.O.'d by an opponent's effect: draws 2", () => {
    const g = pos(
      { leader: LD.croc, characters: [M] },
      { leader: LD.kaido, hand: ['OP09-077'] },
      'p2',
    );
    lightning(g, at(g, 'p1', 'characters', M));
    expect(hand(g)).toHaveLength(2);
  });

  it("removed without being K.O.'d (it is the active player's own effect-free case): no draw when it is not K.O.'d", () => {
    // A rested Valentine whose attacker has less power is not K.O.'d: nothing is drawn.
    const g = pos(
      { leader: LD.croc, characters: [{ card: M, rested: true }] },
      { characters: ['OP01-006'] },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', 'OP01-006'),
      target: at(g, 'p1', 'characters', M),
    });
    endBattle(g);
    expect(hand(g)).toHaveLength(0);
  });
});
