/**
 * EB01-036 Minochihuahua (Character, Purple, cost 4, 5000, no Counter, {Impel Down}/{Jailer Beast}).
 * "[Rush]
 *  [On K.O.] If your Leader has the [Impel Down] type, add up to 1 DON!! card from your DON!! deck
 *  and rest it."
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  canAttackAny,
  chars,
  D,
  decision,
  finishBattle,
  game,
  gameTheirs,
  koByEffect,
  P2_REMOVER,
  LD,
  play,
  takeMost,
  trash,
  VN,
} from './helpers-eb01-ind-g2.ts';

const M = 'EB01-036';

/** p2's Marco (5000) attacks p1's rested Minochihuahua (5000) and K.O.s it; p1's DON!! is 4 active, 3 rested, 3 in the deck. */
function koedInBattle(leader: string = LD.impelDown, p1: Record<string, unknown> = {}) {
  const g = gameTheirs(
    leader,
    { characters: [{ card: M, rested: true }], costArea: { active: 4, rested: 3 }, ...p1 },
    { characters: [VN.c3] },
  );
  attack(g, g.find('p2', 'characters', VN.c3), g.find('p1', 'characters', M));
  finishBattle(g);
  takeMost(g);
  return g;
}

describe('EB01-036 Minochihuahua', () => {
  it('[Rush]: can attack on the turn it is played', () => {
    const g = game(LD.impelDown, { hand: [M] });
    play(g, g.find('p1', 'hand', M));
    expect(canAttackAny(g, g.find('p1', 'characters', M))).toBe(true);
  });

  it('[Rush]: the attack on the opponent Leader goes through', () => {
    const g = game(LD.impelDown, { hand: [M] });
    play(g, g.find('p1', 'hand', M));
    attack(g, g.find('p1', 'characters', M), g.leader('p2'));
    finishBattle(g);
    expect(g.zone('p2', 'life')).toHaveLength(3);
  });

  it('[On K.O.] with an [Impel Down] Leader: adds 1 DON!! from the DON!! deck, rested', () => {
    const g = koedInBattle();
    expect(chars(g)).toEqual([]);
    expect(trash(g)).toEqual([M]);
    expect(D(g, 'p1')).toMatchObject({ active: 4, rested: 4, deck: 2 });
  });

  it('[On K.O.] the added DON!! is rested, not active', () => {
    const g = koedInBattle();
    expect(D(g, 'p1').active).toBe(4);
  });

  it('[On K.O.] a Leader without the [Impel Down] type adds nothing', () => {
    const g = koedInBattle(LD.luffy);
    expect(D(g, 'p1')).toMatchObject({ active: 4, rested: 3, deck: 3 });
  });

  it("[On K.O.] also fires when K.O.'d by an opponent's effect", () => {
    const g = gameTheirs(
      LD.impelDown,
      { characters: [M], costArea: { active: 4, rested: 3 } },
      { hand: [...P2_REMOVER.hand] },
      P2_REMOVER.leader,
    );
    koByEffect(g, g.find('p1', 'characters', M));
    takeMost(g);
    expect(chars(g)).toEqual([]);
    expect(D(g, 'p1')).toMatchObject({ rested: 4, deck: 2 });
  });

  it('[On K.O.] with an empty DON!! deck nothing can be added and nothing breaks', () => {
    const g = koedInBattle(LD.impelDown, { costArea: { active: 5, rested: 5 } });
    expect(D(g, 'p1')).toMatchObject({ active: 5, rested: 5, deck: 0 });
    expect(chars(g)).toEqual([]);
  });

  it('does not fire when it survives the battle (blocked by a bigger Character: stays on the field)', () => {
    const g = gameTheirs(
      LD.impelDown,
      { characters: [{ card: M, rested: true }], costArea: { active: 4, rested: 3 } },
      { characters: [VN.c1] },
    );
    attack(g, g.find('p2', 'characters', VN.c1), g.find('p1', 'characters', M));
    finishBattle(g);
    expect(chars(g)).toEqual([M]);
    expect(D(g, 'p1')).toMatchObject({ active: 4, rested: 3, deck: 3 });
    void decision;
  });
});
