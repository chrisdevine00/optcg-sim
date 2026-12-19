/**
 * OP07-106 Fuza (Character, Yellow, cost 4, 6000, no Counter, types Animal / Sky Island).
 *
 * Card text (cards/data):
 *   "[DON!! x1] [When Attacking] If you have 1 or less Life cards, K.O. up to 1 of your opponent's
 *    Characters with a cost of 3 or less."
 *
 * Rules: [DON!! xN] needs at least N DON!! given to this card (CR 10-2-?; "or more"); the Life
 * condition is read when the effect activates (CR 8-4-1-1); "up to 1" allows 0 (CR 8-4-4-1).
 */
import { describe, expect, it } from 'vitest';
import { attack, decision, fill, play } from '../helpers.ts';
import { choiceCards, choose, chooseNone, LEAD, RED, side, myTurn, VAN } from './kit.ts';
import { C, LD } from './helpers-op07-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(
  life: number,
  don: number,
  p2: Partial<PlayerSpec> = {},
  p1: Partial<PlayerSpec> = {},
) {
  const g = myTurn(
    side(LD.vegapunk, VAN.mohji, {
      life: fill(VAN.mohji, life),
      characters: [{ card: C.fuza, don }],
      costArea: { active: 3, rested: 0 },
      ...p1,
    }),
    side(LEAD.luffy, RED, { characters: [VAN.komachiyo, VAN.marco, VAN.hajrudin], ...p2 }),
  );
  attack(g, g.find('p1', 'characters', C.fuza), g.leader('p2'));
  return g;
}

describe('OP07-106 Fuza: [DON!! x1] [When Attacking] with 1 or less Life, K.O. a cost-3-or-less Character', () => {
  it('happy path (1 Life, 1 DON!!): the chosen cost-3 Character is K.O.’d', () => {
    const g = game(1, 1);
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(
      g
        .zone('p2', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([VAN.komachiyo, VAN.hajrudin].sort());
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([VAN.marco]);
  });

  it('only cost 3 or less is offered (cost 4 is not)', () => {
    const g = game(1, 1);
    expect(choiceCards(g).sort()).toEqual([VAN.komachiyo, VAN.marco].sort());
  });

  it('0 Life also meets the condition', () => {
    const g = game(0, 1);
    expect(choiceCards(g)).toContain(VAN.komachiyo);
  });

  it('2 Life: the condition fails, no K.O. and no choice', () => {
    const g = game(2, 1);
    expect(decision(g)?.kind).toBe('block');
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('without a DON!! given, [DON!! x1] is not met: no K.O. even with 1 Life', () => {
    const g = game(1, 0);
    expect(decision(g)?.kind).toBe('block');
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('2 DON!! given satisfies [DON!! x1]', () => {
    const g = game(1, 2);
    expect(choiceCards(g)).toContain(VAN.marco);
  });

  it('"up to 1": choosing none K.O.s nothing and the attack goes on', () => {
    const g = game(1, 1);
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    expect(decision(g)).toMatchObject({ kind: 'block', player: 'p2' });
  });

  it('only the opponent’s Characters are offered', () => {
    const g = game(1, 1, {}, { characters: [{ card: C.fuza, don: 1 }, VAN.sunny] });
    expect(choiceCards(g)).not.toContain(VAN.sunny);
  });

  it('the K.O. happens only when attacking: no effect on being played or on defence', () => {
    const g = myTurn(
      side(LD.vegapunk, VAN.mohji, {
        life: fill(VAN.mohji, 1),
        hand: [C.fuza],
        costArea: { active: 4, rested: 0 },
      }),
      side(LEAD.luffy, RED, { characters: [VAN.komachiyo] }),
    );
    play(g, g.find('p1', 'hand', C.fuza));
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });
});
