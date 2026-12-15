/**
 * P-040 Kaido (Purple Character, cost 8, 10000, no Counter, {The Four Emperors}/{Animal Kingdom Pirates}).
 * "If your opponent has 10 DON!! cards on their field, this Character cannot be K.O.'d."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  chars,
  chooseIfAsked,
  endBattle,
  kind,
  LD,
  playFromHand,
  pos,
  trash,
  VN,
} from './helpers-st37-38.ts';

const K = 'P-040';
const COGNAC = 'OP11-081'; // Purple Event cost 6: choose a cost; if the opponent's top card has it, K.O. base cost 8 or less

/** p1 (attacker, 12000 power Character) attacks p2's rested Kaido. `p1side` sets p1's DON!!. */
function battle(p1side: Parameters<typeof pos>[0]) {
  const g = pos({ characters: [VN.c10], ...p1side }, { characters: [{ card: K, rested: true }] });
  act(g, {
    type: 'attack',
    attacker: at(g, 'p1', 'characters', VN.c10),
    target: at(g, 'p2', 'characters', K),
  });
  endBattle(g);
  return g;
}

/** p1 plays Cognac Mama-Mash naming cost 3 with a cost 3 card on top of p2's deck: K.O. Kaido if allowed. */
function cognac(p1side: Parameters<typeof pos>[0]) {
  const g = pos(
    { leader: LD.kaido, hand: [COGNAC], ...p1side },
    { characters: [K], deck: [VN.c3, VN.c3, VN.c3] },
  );
  playFromHand(g, COGNAC);
  act(g, { type: 'pick', choice: { option: '3' } });
  chooseIfAsked(g, [at(g, 'p2', 'characters', K)]);
  return g;
}

describe('P-040 Kaido: battle', () => {
  it('opponent has 10 DON!! (all in the cost area): a 12000 attacker does not K.O. it', () => {
    const g = battle({ costArea: { active: 10, rested: 0 } });
    expect(chars(g, 'p2')).toEqual([K]);
    expect(g.eventsOfType('KO')).toHaveLength(0);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it("opponent has 9 DON!!: it is K.O.'d as usual", () => {
    const g = battle({ costArea: { active: 9, rested: 0 } });
    expect(chars(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2')).toEqual([K]);
  });

  it('active and rested DON!! both count (6 active + 4 rested = 10)', () => {
    const g = battle({ costArea: { active: 6, rested: 4 } });
    expect(chars(g, 'p2')).toEqual([K]);
  });

  it('DON!! given to cards count as on the field (8 in the cost area + 2 given = 10)', () => {
    const g = battle({
      leader: { card: LD.luffy, don: 2 },
      costArea: { active: 8, rested: 0 },
    });
    expect(chars(g, 'p2')).toEqual([K]);
  });

  it("8 in the cost area + 1 given = 9: K.O.'d", () => {
    const g = battle({
      leader: { card: LD.luffy, don: 1 },
      costArea: { active: 8, rested: 0 },
    });
    expect(chars(g, 'p2')).toEqual([]);
  });

  it("only the OPPONENT's DON!! count: Kaido's owner having 10 DON!! is irrelevant", () => {
    const g = pos(
      { characters: [VN.c10], costArea: { active: 5, rested: 0 } },
      { characters: [{ card: K, rested: true }], costArea: { active: 10, rested: 0 } },
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p1', 'characters', VN.c10),
      target: at(g, 'p2', 'characters', K),
    });
    endBattle(g);
    expect(chars(g, 'p2')).toEqual([]);
  });
});

describe('P-040 Kaido: K.O. by an effect', () => {
  it('opponent has 10 DON!!: the K.O. effect does nothing', () => {
    const g = cognac({ costArea: { active: 10, rested: 0 } });
    expect(chars(g, 'p2')).toEqual([K]);
    expect(g.eventsOfType('KO')).toHaveLength(0);
    expect(kind(g)).toBe('main');
  });

  it('opponent has 9 DON!!: the K.O. effect works', () => {
    const g = cognac({ costArea: { active: 9, rested: 0 } });
    expect(chars(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2')).toContain(K);
  });
});
