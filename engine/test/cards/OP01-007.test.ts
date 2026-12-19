/** OP01-007 Caribou. */
import { describe, expect, it } from 'vitest';
import { expectDecision, game, none, pick, PLAIN_BLUE, V } from './helpers.ts';
import { canPick, finishBattle, koByEffect, mk } from './helpers-a09g1.ts';

const ID = 'OP01-007';
const start = () => mk({ characters: [ID] }, { characters: [V.c3, V.c2, V.c1] }); // 5000, 4000, 3000

describe('OP01-007 Caribou', () => {
  it("[On K.O.]: K.O.s up to 1 of your opponent's Characters with 4000 power or less", () => {
    const g = start();
    koByEffect(g, 'p1', ID);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c3, V.c1]);
  });

  it('candidates are 4000 or less (inclusive), not 5000', () => {
    const g = start();
    koByEffect(g, 'p1', ID);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
  });

  it('"up to 1": may K.O. nobody', () => {
    const g = start();
    koByEffect(g, 'p1', ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it("also fires when Caribou is K.O.'d in battle", () => {
    const g = game(
      { leader: 'ST01-001', characters: [{ card: ID, rested: true }] },
      { leader: PLAIN_BLUE, characters: [V.c5, V.c2] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c5),
      target: g.find('p1', 'characters', ID),
    });
    finishBattle(g);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c5]);
  });
});
