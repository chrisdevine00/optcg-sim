/** OP04-003 Usopp. */
import { describe, expect, it } from 'vitest';
import { expectDecision, game, none, pick, PLAIN_BLUE, V } from './helpers.ts';
import { buff, canPick, finishBattle, koByEffect, mk, shrink } from './helpers-a09g1.ts';

const ID = 'OP04-003';
const opp = (g: ReturnType<typeof mk>) => g.zone('p2', 'characters').map((c) => c.card);
const start = () => mk({ characters: [ID] }, { characters: [V.c3, V.c4, V.c2] }); // 5000, 6000, 4000

describe('OP04-003 Usopp', () => {
  it('[On K.O.]: K.O.s up to 1 opponent Character with 5000 base power or less', () => {
    const g = start();
    koByEffect(g, 'p1', ID);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(opp(g)).toEqual([V.c4, V.c2]);
  });

  it('only Characters with a base power of 5000 or less are candidates', () => {
    const g = start();
    koByEffect(g, 'p1', ID);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
  });

  it('QA-OP04 Q2: base power is the printed power, so a buff or a lowering does not move a Character in or out', () => {
    const g = start();
    buff(g, g.find('p2', 'characters', V.c3), 3000, 'p2'); // 8000 now, base 5000
    shrink(g, g.find('p2', 'characters', V.c4), 3000, 'p1'); // 3000 now, base 6000
    koByEffect(g, 'p1', ID);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
  });

  it('"up to 1": may K.O. nobody', () => {
    const g = start();
    koByEffect(g, 'p1', ID);
    none(g);
    expect(opp(g)).toEqual([V.c3, V.c4, V.c2]);
  });

  it("also fires when Usopp is K.O.'d in battle", () => {
    const g = game(
      { leader: 'ST01-001', characters: [{ card: ID, rested: true }] },
      { leader: PLAIN_BLUE, characters: [V.c5, V.c3] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c5),
      target: g.find('p1', 'characters', ID),
    });
    finishBattle(g);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(opp(g)).toEqual([V.c5]);
  });
});
