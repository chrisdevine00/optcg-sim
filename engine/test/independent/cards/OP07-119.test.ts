/**
 * OP07-119 Portgas.D.Ace (Character, Yellow, cost 10, 10000, no Counter, type Whitebeard Pirates).
 *
 * Card text (cards/data):
 *   "[On Play] Add up to 1 card from the top of your deck to the top of your Life cards. Then, if you
 *    have 2 or less Life cards, this Character gains [Rush] during this turn. (This card can attack
 *    on the turn in which it is played.)"
 *
 * Rules: "up to 1" allows 0 (CR 8-4-4-1); the Life count is read after the add, when the "Then"
 * resolves (CR 8-4-1-1). Q31: when no card is added (declined), Ace can still gain [Rush] if the
 * Life is 2 or less. [Rush] lets it attack the turn it is played (CR 10-1-?).
 */
import { describe, expect, it } from 'vitest';
import { canAttack, decision, endTurn, fill, play } from '../helpers.ts';
import { accept, chooseNone, decline, kind } from './kit.ts';
import { C, mine } from './helpers-op07-ind-g4.ts';
import { VAN } from './kit.ts';

function game(life: number) {
  return mine({
    hand: [C.ace],
    costArea: { active: 10, rested: 0 },
    life: fill(VAN.mohji, life),
    deck: [VAN.hajrudin, ...fill(VAN.sunny, 10)],
  });
}

/** Play Ace, taking the deck card for Life (yes) or not (no). */
function playAce(g: ReturnType<typeof game>, add: boolean) {
  play(g, g.find('p1', 'hand', C.ace));
  if (kind(g) === 'optional') (add ? accept : decline)(g);
  else if (kind(g) === 'choose') {
    if (add) {
      const p = g.legal().find((a) => a.type === 'pick');
      if (p) g.act(p);
      else chooseNone(g);
    } else chooseNone(g);
  }
}

describe('OP07-119 Ace: [On Play] add the top deck card to Life, then Rush if 2 or less Life', () => {
  it('1 Life: the deck card is added to the top of Life (2 Life), and Ace gains [Rush]', () => {
    const g = game(1);
    playAce(g, true);
    expect(g.life('p1')).toBe(2);
    expect(g.zone('p1', 'life')[0]!.card).toBe(VAN.hajrudin);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
    expect(g.card(g.find('p1', 'characters', C.ace)).keywords).toContain('Rush');
  });

  it('2 Life: after adding there are 3, so Ace does not gain [Rush]', () => {
    const g = game(2);
    playAce(g, true);
    expect(g.life('p1')).toBe(3);
    expect(g.card(g.find('p1', 'characters', C.ace)).keywords).not.toContain('Rush');
  });

  it('0 Life: adding makes 1 and Ace gains [Rush]', () => {
    const g = game(0);
    playAce(g, true);
    expect(g.life('p1')).toBe(1);
    expect(g.card(g.find('p1', 'characters', C.ace)).keywords).toContain('Rush');
  });

  it('Q31: 2 Life and no card added: Ace still gains [Rush]', () => {
    const g = game(2);
    playAce(g, false);
    expect(g.life('p1')).toBe(2);
    expect(g.zone('p1', 'deck')).toHaveLength(11);
    expect(g.card(g.find('p1', 'characters', C.ace)).keywords).toContain('Rush');
  });

  it('3 Life and no card added: 3 is more than 2, no [Rush]', () => {
    const g = game(3);
    playAce(g, false);
    expect(g.card(g.find('p1', 'characters', C.ace)).keywords).not.toContain('Rush');
  });

  it('with [Rush] Ace can attack the turn it is played', () => {
    const g = game(1);
    playAce(g, true);
    expect(decision(g)).toMatchObject({ kind: 'main' });
    expect(canAttack(g, g.find('p1', 'characters', C.ace), g.leader('p2'))).toBe(true);
  });

  it('without [Rush] Ace cannot attack the turn it is played', () => {
    const g = game(3);
    playAce(g, true);
    expect(canAttack(g, g.find('p1', 'characters', C.ace), g.leader('p2'))).toBe(false);
  });

  it('"during this turn": [Rush] is gone after the turn ends', () => {
    const g = game(1);
    playAce(g, true);
    endTurn(g);
    expect(g.card(g.find('p1', 'characters', C.ace)).keywords).not.toContain('Rush');
  });
});
