/**
 * ST15-005 Portgas.D.Ace (Red Character, cost 5, 6000, Counter +1000, {Whitebeard Pirates}).
 * "If your Leader's type includes "Whitebeard Pirates", this Character gains [Rush].
 *  [Once Per Turn] If this Character would be removed from the field by your opponent's effect,
 *  you may give this Character −2000 power during this turn instead."
 */
import { describe, expect, it } from 'vitest';
import { lightning } from './op18/kit-c.ts';
import {
  accept,
  act,
  at,
  atMain,
  attackTargets,
  chars,
  decision,
  endBattle,
  endTurn,
  HL,
  kind,
  LD,
  playFromHand,
  pos,
  settleYes,
  trash,
  VN,
} from './helpers-held-ind-gA.ts';

const ACE = 'ST15-005';
const LIGHTNING = 'OP09-077';
const p2 = (n = 1) => ({ leader: LD.kaido, hand: Array.from({ length: n }, () => LIGHTNING) });
const ace = (g: ReturnType<typeof pos>) => at(g, 'p1', 'characters', ACE);

describe('ST15-005 Portgas.D.Ace: conditional [Rush]', () => {
  const fresh = (leader: string) =>
    pos({ leader, characters: [{ card: ACE, playedThisTurn: true }] }, { characters: [VN.c3] });

  it('Whitebeard Pirates Leader: Ace attacks the turn it is played (Rush)', () => {
    const g = fresh(HL.newgate);
    expect(g.card(ace(g)).keywords).toContain('Rush');
    expect(attackTargets(g, ace(g))).toContain(g.leader('p2'));
  });

  it('a Leader of only {Whitebeard Pirates} (OP03-001 Portgas.D.Ace) works too', () => {
    const g = fresh('OP03-001');
    expect(attackTargets(g, ace(g))).toContain(g.leader('p2'));
  });

  it('a Leader without the type: no Rush, so it cannot attack the turn it is played', () => {
    const g = fresh(LD.luffy);
    expect(g.card(ace(g)).keywords).not.toContain('Rush');
    expect(attackTargets(g, ace(g))).toEqual([]);
  });

  it('without the Leader condition Ace attacks normally on a later turn', () => {
    const g = pos({ leader: LD.luffy, characters: [ACE] }, { characters: [VN.c3] });
    expect(attackTargets(g, ace(g))).toContain(g.leader('p2'));
  });
});

describe('ST15-005 Portgas.D.Ace: removal replacement', () => {
  /** p2 (Kaido, DON!! -2) plays Gum-Gum Lightning (K.O. 6000 or less) at Ace; stops at p1's answer. */
  const strike = (g: ReturnType<typeof pos>) => lightning(g, ace(g));
  const board = (n = 1) => pos({ characters: [ACE, VN.c3] }, p2(n), 'p2');

  it('an opponent K.O. effect: Ace may take -2000 power this turn instead and stays', () => {
    const g = board();
    strike(g);
    expect(kind(g)).toBe('optional');
    expect(g.decider).toBe('p1');
    accept(g);
    expect(chars(g, 'p1').sort()).toEqual([ACE, VN.c3].sort());
    expect(trash(g)).toEqual([]);
    expect(g.power(ace(g))).toBe(4000);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('"you may": declining lets the K.O. happen', () => {
    const g = board();
    strike(g);
    act(g, { type: 'optional', accept: false });
    expect(chars(g, 'p1')).toEqual([VN.c3]);
    expect(trash(g)).toEqual([ACE]);
  });

  it('[Once Per Turn]: a second removal in the same turn is not replaced', () => {
    const g = board(2);
    strike(g);
    accept(g);
    expect(chars(g, 'p1')).toContain(ACE);
    // Ace has 4000 power now; a second Lightning (6000 or less) hits it again.
    strike(g);
    if (kind(g) === 'optional') {
      // If the engine still asks, the only honest answer is that it cannot be used.
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      act(g, { type: 'optional', accept: false });
    }
    expect(chars(g, 'p1')).toEqual([VN.c3]);
    expect(trash(g)).toEqual([ACE]);
  });

  it('a K.O. in battle is not an effect: no replacement, Ace is K.O.ed', () => {
    const g = pos({ characters: [{ card: ACE, rested: true }] }, { characters: [VN.c8] }, 'p2');
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c8), target: ace(g) });
    endBattle(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g)).toEqual([ACE]);
  });

  it("only the opponent's effects: trashing Ace with your own effect is not replaced", () => {
    // EB04-048 Rob Lucci: [On Play] You may trash 1 of your Characters: Draw 1 card.
    const g = pos({ hand: ['EB04-048'], characters: [ACE] }, {});
    playFromHand(g, 'EB04-048');
    settleYes(g, 'p1', 1);
    if (kind(g) === 'choose') {
      g.act({ type: 'pick', choice: ace(g) });
    }
    expect(chars(g, 'p1')).toEqual(['EB04-048']);
    expect(trash(g)).toEqual([ACE]);
    void decision;
  });

  it('the -2000 ends with the turn: Ace is back to 6000 on the next turn', () => {
    const g = board();
    strike(g);
    accept(g);
    expect(g.power(ace(g))).toBe(4000);
    endTurn(g); // p2 -> p1
    expect(atMain(g, 'p1')).toBe(true);
    expect(g.power(at(g, 'p1', 'characters', ACE))).toBe(6000);
  });

  it('[Once Per Turn] resets: a new turn of the opponent, another replacement', () => {
    const g = board(2);
    strike(g);
    accept(g);
    endTurn(g); // p1's turn
    endTurn(g); // p2's turn again
    expect(atMain(g, 'p2')).toBe(true);
    strike(g);
    expect(kind(g)).toBe('optional');
    expect(g.decider).toBe('p1');
    accept(g);
    expect(chars(g, 'p1')).toContain(ACE);
    expect(trash(g)).toEqual([]);
  });
});
