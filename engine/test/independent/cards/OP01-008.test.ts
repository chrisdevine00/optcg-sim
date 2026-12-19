/**
 * OP01-008 Cavendish (Character, Red, cost 4, 5000, {Beautiful Pirates}/{Supernovas}).
 * "[On Play] You may add 1 card from your Life area to your hand: This Character gains [Rush]
 * during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  canAttackAny,
  decline,
  endTurn,
  hand,
  count,
  kind,
  myTurn,
  offered,
  play,
  SG,
  side,
} from './helpers-op01-ind-g1.ts';

const C = 'OP01-008';

function game(life: string[]) {
  return myTurn(
    side(SG.redLeader, SG.red1, { hand: [C], life, costArea: { active: 4, rested: 0 } }),
    side(SG.blueLeader, SG.blue1),
  );
}

describe('OP01-008 Cavendish: [On Play] you may add 1 Life card to hand: gains [Rush] this turn', () => {
  it('accepting: 1 Life card goes to hand and Cavendish can attack this turn', () => {
    const g = game([SG.red1, SG.red2, SG.red3]);
    play(g, g.find('p1', 'hand', C));
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    expect(count(g, 'p1', 'life')).toBe(2);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(canAttackAny(g, g.find('p1', 'characters', C))).toBe(true);
  });

  it('declining: Life is untouched and it cannot attack the turn it is played', () => {
    const g = game([SG.red1, SG.red2, SG.red3]);
    play(g, g.find('p1', 'hand', C));
    decline(g);
    expect(count(g, 'p1', 'life')).toBe(3);
    expect(hand(g, 'p1')).toEqual([]);
    expect(canAttackAny(g, g.find('p1', 'characters', C))).toBe(false);
  });

  it('only 1 Life card is added', () => {
    const g = game([SG.red1, SG.red2, SG.red3, SG.red4]);
    play(g, g.find('p1', 'hand', C));
    accept(g);
    expect(count(g, 'p1', 'life')).toBe(3);
    expect(hand(g, 'p1')).toHaveLength(1);
  });

  it('adding Life to hand is not damage: a Life card with [Trigger] asks no trigger question', () => {
    const g = game(['OP01-104', SG.red2]); // OP01-104 Speed: "[Trigger] Play this card."
    play(g, g.find('p1', 'hand', C));
    accept(g);
    expect(kind(g)).toBe('main');
    expect(count(g, 'p1', 'characters')).toBe(1);
  });

  it('with 0 Life cards the cost cannot be paid: no Rush', () => {
    const g = game([]);
    play(g, g.find('p1', 'hand', C));
    if (offered(g, 'p1')) decline(g);
    expect(count(g, 'p1', 'life')).toBe(0);
    expect(canAttackAny(g, g.find('p1', 'characters', C))).toBe(false);
  });

  it('with 1 Life card it can take the last one (0 Life left)', () => {
    const g = game([SG.red1]);
    play(g, g.find('p1', 'hand', C));
    accept(g);
    expect(count(g, 'p1', 'life')).toBe(0);
    expect(canAttackAny(g, g.find('p1', 'characters', C))).toBe(true);
  });

  it('Rush lets it attack the opposing Leader', () => {
    const g = game([SG.red1, SG.red2]);
    play(g, g.find('p1', 'hand', C));
    accept(g);
    const c = g.find('p1', 'characters', C);
    expect(
      g.legal().some((a) => a.type === 'attack' && a.attacker === c && a.target === g.leader('p2')),
    ).toBe(true);
  });

  it('Rush is "during this turn": the next turn it attacks as a normal Character (control)', () => {
    const g = game([SG.red1, SG.red2]);
    play(g, g.find('p1', 'hand', C));
    accept(g);
    endTurn(g);
    endTurn(g);
    expect(canAttackAny(g, g.find('p1', 'characters', C))).toBe(true);
  });
});
