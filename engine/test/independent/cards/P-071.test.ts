/**
 * P-071 Marco (Blue Character, cost 4, 6000, {Whitebeard Pirates}).
 * "[On K.O.] You may add this Character card to your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  at,
  atMain,
  chars,
  decline,
  endBattle,
  finish,
  hand,
  kind,
  lightning,
  LD,
  pos,
  trash,
  VN,
} from './helpers-prest-ind-g1.ts';

const M = 'P-071';

/** p2's 6000 power Character attacks the rested Marco (6000): Marco is K.O.'d in battle. */
function koInBattle() {
  const g = pos({ characters: [{ card: M, rested: true }] }, { characters: [VN.c4] }, 'p2');
  act(g, {
    type: 'attack',
    attacker: at(g, 'p2', 'characters', VN.c4),
    target: at(g, 'p1', 'characters', M),
  });
  endBattle(g);
  return g;
}

describe('P-071 Marco', () => {
  it('[On K.O.] in battle asks "you may add this card to your hand" of its owner', () => {
    const g = koInBattle();
    expect(kind(g)).toBe('optional');
    expect(g.decider).toBe('p1');
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('yes: Marco ends in the hand, not in the trash', () => {
    const g = koInBattle();
    accept(g);
    finish(g);
    expect(hand(g)).toEqual([M]);
    expect(trash(g)).not.toContain(M);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('no: Marco stays in the trash and the hand is unchanged', () => {
    const g = koInBattle();
    decline(g);
    finish(g);
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toEqual([M]);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it("also fires when an opponent's effect K.O.s it", () => {
    const g = pos(
      { characters: [M] },
      { leader: LD.kaido, hand: ['OP09-077'], characters: [VN.c3] },
      'p2',
    );
    lightning(g, at(g, 'p1', 'characters', M));
    expect(kind(g)).toBe('optional');
    expect(g.decider).toBe('p1');
    accept(g);
    expect(hand(g)).toEqual([M]);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('a Marco that survives a battle does not trigger', () => {
    const g = pos(
      { characters: [{ card: M, rested: true }] },
      { characters: ['OP01-006'] }, // 0 power attacker
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', 'OP01-006'),
      target: at(g, 'p1', 'characters', M),
    });
    endBattle(g);
    expect(chars(g, 'p1')).toEqual([M]);
    expect(hand(g)).toEqual([]);
  });

  it('the "You may" is its owner\'s choice; the card returned is this very Marco (hand grows by 1)', () => {
    const g = pos(
      { characters: [{ card: M, rested: true }], hand: [VN.c1] },
      { characters: [VN.c4] },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.c4),
      target: at(g, 'p1', 'characters', M),
    });
    endBattle(g);
    accept(g);
    expect(hand(g).sort()).toEqual([M, VN.c1].sort());
  });
});
