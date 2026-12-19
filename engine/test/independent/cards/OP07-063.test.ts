/**
 * OP07-063 Capote (Character, Purple, cost 3, 4000, Counter 1000, types Fish-Man / Foxy Pirates).
 *
 * Card text: "[On Play] DON!! −1 (You may return the specified number of DON!! cards from your field
 * to your DON!! deck.): If your Leader has the [Foxy Pirates] type, up to 1 of your opponent's
 * Characters with a cost of 6 or less cannot attack until the end of your opponent's next turn."
 *
 * Rules: DON!! −1 is a cost (CR 8-3-1-6); the Leader condition is checked after the colon. "Until the
 * end of your opponent's next turn" covers the opponent's next turn only.
 */
import { describe, expect, it } from 'vitest';
import { attackers, canAttackAny } from './kit.ts';
import { endTurn, play } from '../helpers.ts';
import {
  accept,
  choiceCards,
  choose,
  chooseNone,
  decline,
  donOnField,
  myTurn,
  offered,
  payDon,
  PURPLE,
  RED,
  side,
  VAN,
} from './kit.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(leader: string = G3.foxyLeader, p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(leader, PURPLE, { hand: [C.capote], costArea: { active: 4, rested: 0 } }),
    side(G3.luffy, RED, { characters: [VAN.marco, VAN.thatch, VAN.littleOars], ...p2 }),
  );
}

function cast(g: ReturnType<typeof game>) {
  play(g, g.find('p1', 'hand', C.capote));
  if (offered(g, 'p1')) accept(g);
  payDon(g, 1);
}

describe('OP07-063 Capote: [On Play] DON!! −1: with a Foxy Pirates Leader, an opposing cost <=6 Character cannot attack', () => {
  it('happy path: the chosen Character cannot attack during the opponent’s next turn', () => {
    const g = game();
    const marco = g.find('p2', 'characters', VAN.marco);
    cast(g);
    choose(g, [marco]);
    expect(g.card(marco).cannotAttack).toBe(true);
    endTurn(g);
    expect(canAttackAny(g, marco)).toBe(false);
    expect(attackers(g)).toContain(g.find('p2', 'characters', VAN.thatch));
  });

  it('target filter: cost 6 (Thatch) is allowed, cost 7 (LittleOars Jr.) is not', () => {
    const g = game();
    cast(g);
    expect(choiceCards(g)).toEqual([VAN.marco, VAN.thatch].sort());
  });

  it('DON!! −1 is paid: one DON!! returns to the DON!! deck', () => {
    const g = game();
    cast(g);
    expect(donOnField(g, 'p1')).toBe(3);
  });

  it('Leader condition: without a [Foxy Pirates] Leader the DON!! is returned but nobody is locked', () => {
    const g = game(G3.luffy);
    cast(g);
    expect(donOnField(g, 'p1')).toBe(3);
    for (const c of [VAN.marco, VAN.thatch])
      expect(g.card(g.find('p2', 'characters', c)).cannotAttack).toBeFalsy();
  });

  it('declining the DON!! −1: no DON!! returned and no restriction', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.capote));
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(donOnField(g, 'p1')).toBe(4);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).cannotAttack).toBeFalsy();
  });

  it('CR 8-4-4-1: "up to 1" lets the player choose none', () => {
    const g = game();
    cast(g);
    chooseNone(g);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).cannotAttack).toBeFalsy();
  });

  it('"until the end of your opponent’s next turn": the restriction is gone on the opponent’s turn after that', () => {
    const g = game();
    const marco = g.find('p2', 'characters', VAN.marco);
    cast(g);
    choose(g, [marco]);
    endTurn(g); // p2's turn: still locked
    expect(canAttackAny(g, marco)).toBe(false);
    endTurn(g); // p1's turn
    endTurn(g); // p2's following turn
    expect(canAttackAny(g, marco)).toBe(true);
  });

  it('only the chosen Character is locked (up to 1)', () => {
    const g = game();
    cast(g);
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    endTurn(g);
    expect(attackers(g)).toEqual(
      [
        g.find('p2', 'characters', VAN.thatch),
        g.find('p2', 'characters', VAN.littleOars),
        g.leader('p2'),
      ].sort(),
    );
  });
});
