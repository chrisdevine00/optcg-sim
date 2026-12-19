/**
 * OP02-114 Borsalino (Navy Character, cost 4, 5000, Counter +1000, <Special>).
 * "[Opponent's Turn] This Character gains +1000 power and cannot be K.O.'d by effects. [Blocker]"
 * Scenery: OP18-115 Ten Finger Pistol (Event, cost 4, [Main] K.O. up to 1 Character with a cost of 5
 * or less); vanilla Characters OP01-023 (V.c3, 5000), OP01-018 (V.c4, 6000), OP02-006 (V.c5, 7000).
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  attack,
  blockers,
  C,
  chars,
  endTurn,
  hasKeyword,
  mine,
  noDefence,
  passCounter,
  playAndChoose,
  power,
  SC,
  theirs,
  V,
} from './helpers-op02-ind-g5.ts';

const B = C.borsalino;
const bor = (g: TestGame) => g.find('p1', 'characters', B);

/** p2 attacks p1's Leader with `attacker`; Borsalino blocks; no Counter. */
function blockedBy(attacker: string) {
  const g = theirs({ characters: [B] }, { characters: [attacker] });
  attack(g, g.find('p2', 'characters', attacker), g.leader('p1'));
  g.act({ type: 'block', blocker: bor(g) });
  passCounter(g);
  return g;
}

describe("OP02-114 Borsalino: [Opponent's Turn] +1000, cannot be K.O.d by effects; [Blocker]", () => {
  it('has [Blocker]', () => {
    const g = theirs({ characters: [B] });
    expect(hasKeyword(g, bor(g), 'Blocker')).toBe(true);
    expect(blockers(g)).toEqual([]);
  });

  it("on the opponent's turn it has 6000 power", () => {
    const g = theirs({ characters: [B] });
    expect(power(g, bor(g))).toBe(6000);
  });

  it('on your own turn it is 5000', () => {
    const g = mine({ characters: [B] });
    expect(power(g, bor(g))).toBe(5000);
  });

  it('the bonus turns on and off with the turn: 5000, then 6000, then 5000', () => {
    const g = mine({ characters: [B] });
    expect(power(g, bor(g))).toBe(5000);
    endTurn(g);
    expect(power(g, bor(g))).toBe(6000);
    endTurn(g);
    expect(power(g, bor(g))).toBe(5000);
  });

  it('it can be offered as a Blocker to the attack of a 5000 Character', () => {
    const g = theirs({ characters: [B] }, { characters: [V.c3] });
    attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([bor(g)]);
  });

  it('blocking a 5000 attacker: Borsalino (6000) survives', () => {
    const g = blockedBy(V.c3);
    expect(chars(g, 'p1')).toEqual([B]);
  });

  it('blocking a 6000 attacker: Borsalino is K.O.d in battle (only effects are stopped)', () => {
    const g = blockedBy(V.c4);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('blocking rests it', () => {
    const g = blockedBy(V.c3);
    expect(g.card(bor(g)).rested).toBe(true);
  });

  it("cannot be K.O.d by effects on the opponent's turn: Ten Finger Pistol targets it and nothing happens", () => {
    const g = theirs({ characters: [B] }, { hand: [SC.pistol] });
    playAndChoose(g, g.find('p2', 'hand', SC.pistol), [bor(g)]);
    expect(chars(g, 'p1')).toEqual([B]);
  });

  it('control: the same Event K.O.s a different cost 4 Character', () => {
    const g = theirs({ characters: [V.c4] }, { hand: [SC.pistol] });
    playAndChoose(g, g.find('p2', 'hand', SC.pistol), [g.find('p1', 'characters', V.c4)]);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('after a successful block the attack on the Leader is over: no Life lost', () => {
    const g = blockedBy(V.c3);
    noDefence(g);
    expect(g.life('p1')).toBe(4);
  });
});
