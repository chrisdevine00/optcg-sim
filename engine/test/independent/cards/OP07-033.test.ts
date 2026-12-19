/**
 * OP07-033 Monkey.D.Luffy (Character, Green, cost 5, 6000, Counter +1000, Straw Hat Crew / Supernovas).
 *
 * Card text (cards/data):
 *   "If you have 3 or more Characters, your Characters with a cost of 3 or less other than
 *    [Monkey.D.Luffy] cannot be K.O.'d by your opponent's effects."
 *
 * Rules relied on: RL-14 "cannot be K.O.'d by effects" does not stop a K.O. in battle; the 3
 * Characters include Luffy himself and are only mine; [Monkey.D.Luffy] is a name exclusion; the
 * condition is live. The opponent's effect used here: OP07-017 Dragon Breath (K.O. up to 1 Character
 * with 3000 power or less).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock, passCounter } from '../helpers.ts';
import {
  chooseIfAsked,
  choices,
  LEAD,
  RED,
  SC,
  settleYes,
  side,
  sortedIds,
  theirTurn,
} from './helpers-op07-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP07-033';
const BREATH = 'OP07-017';
const LUFFY3 = 'P-006'; // Monkey.D.Luffy, Red, cost 3, 3000
const SHIRAHOSHI5 = 'OP03-116'; // Shirahoshi, Yellow, cost 5, 0 power (an On Play that only matters when played)

function theirBreath(
  p1chars: (string | { card: string; rested?: boolean })[],
  p2chars: string[] = [],
) {
  return theirTurn(
    side(LEAD.shanks, RED, { characters: p1chars }),
    side(LEAD.luffy, RED, {
      hand: [BREATH],
      costArea: { active: 2, rested: 0 },
      characters: p2chars,
    }),
  );
}

/** p2 plays Dragon Breath and aims it at `target` if the engine lets them. */
function breathAt(g: TestGame, target: string) {
  act(g, { type: 'playCard', card: g.find('p2', 'hand', BREATH) });
  const payers = g.legal().filter((a) => a.type === 'pick' && typeof a.choice === 'object');
  void payers;
  while (
    g.decider === 'p2' &&
    g.legal().some((a) => a.type === 'pick' && typeof a.choice === 'object' && 'from' in a.choice)
  ) {
    g.act(g.legal().find((a) => a.type === 'pick')!);
  }
  if (choices(g).includes(target)) chooseIfAsked(g, [target]);
  settleYes(g, 'p2');
}

describe('OP07-033 Monkey.D.Luffy: with 3+ Characters, my cost ≤3 Characters (not [Monkey.D.Luffy]) cannot be K.O.’d by effects', () => {
  it('3 Characters: the 3000-power cost-1 Komachiyo survives the opponent’s Dragon Breath', () => {
    const g = theirBreath([ME, SC.c1p3, SC.c2p4]);
    breathAt(g, g.find('p1', 'characters', SC.c1p3));
    expect(sortedIds(g, 'p1', 'characters')).toEqual([ME, SC.c1p3, SC.c2p4].sort());
  });

  it('2 Characters only: the same Komachiyo is K.O.’d', () => {
    const g = theirBreath([ME, SC.c1p3]);
    breathAt(g, g.find('p1', 'characters', SC.c1p3));
    expect(sortedIds(g, 'p1', 'characters')).toEqual([ME]);
  });

  it('a rested protected Character is protected too', () => {
    const g = theirBreath([ME, { card: SC.c1p3, rested: true }, SC.c2p4]);
    breathAt(g, g.find('p1', 'characters', SC.c1p3));
    expect(g.zone('p1', 'characters')).toHaveLength(3);
  });

  it('another [Monkey.D.Luffy] with cost 3 is excluded from the protection', () => {
    const g = theirBreath([ME, LUFFY3, SC.c2p4]);
    breathAt(g, g.find('p1', 'characters', LUFFY3));
    expect(sortedIds(g, 'p1', 'characters')).toEqual([ME, SC.c2p4].sort());
  });

  it('a cost-5 Character (Shirahoshi, 0 power) is not protected', () => {
    const g = theirBreath([ME, SHIRAHOSHI5, SC.c2p4]);
    breathAt(g, g.find('p1', 'characters', SHIRAHOSHI5));
    expect(sortedIds(g, 'p1', 'characters')).toEqual([ME, SC.c2p4].sort());
  });

  it('only my Characters count: 3 opposing Characters do not turn it on for a lone Luffy + Komachiyo', () => {
    const g = theirBreath([ME, SC.c1p3], [SC.c1p3, SC.c2p4, SC.c3p5]);
    breathAt(g, g.find('p1', 'characters', SC.c1p3));
    expect(sortedIds(g, 'p1', 'characters')).toEqual([ME]);
  });

  it('RL-14: it does not stop a K.O. in battle (a 5000 attacker K.O.s a rested Komachiyo)', () => {
    const g = theirTurn(
      side(LEAD.shanks, RED, { characters: [ME, { card: SC.c1p3, rested: true }, SC.c2p4] }),
      side(LEAD.luffy, RED, { characters: [SC.c3p5] }),
    );
    attack(g, g.find('p2', 'characters', SC.c3p5), g.find('p1', 'characters', SC.c1p3));
    passBlock(g);
    passCounter(g);
    expect(sortedIds(g, 'p1', 'trash')).toContain(SC.c1p3);
  });

  it('all my Characters count toward the 3, whatever their cost: Luffy + Komachiyo + a cost-5 Kingdew', () => {
    const g = theirBreath([ME, SC.c1p3, SC.c5p7]);
    breathAt(g, g.find('p1', 'characters', SC.c1p3));
    expect(g.zone('p1', 'characters')).toHaveLength(3);
  });
});
