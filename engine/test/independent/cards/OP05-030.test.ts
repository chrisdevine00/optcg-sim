/**
 * OP05-030 Donquixote Rosinante (Character, Green, cost 2, 1000, Counter +1000, Donquixote Pirates / Navy).
 *
 * Card text: "[Blocker] ... [Opponent's Turn] If your rested Character would be K.O.'d, you may trash
 * this Character instead."
 *
 * Q&A: Q (Kaido OP01-094): this Character and 2 rested Characters K.O.'d together: it may prevent
 * both of the 2 rested Characters from being K.O.'d. Q (Rob Lucci): the trashed Character was not
 * K.O.'d, so "when your opponent's Character is K.O.'d" does not fire.
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  attack,
  blockers,
  charsOf,
  decline,
  mainEvent,
  mine,
  kind,
  LD,
  offered,
  passBlock,
  passCounter,
  rested,
  side,
  theirTurn,
  trashOf,
  V,
} from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP05-030';
/** OP12-038 Rashomon: Green Event, cost 1, [Main] You may rest 2 of your DON!!: K.O. up to 2 of your opponent's rested Characters with a base cost of 4 or less. */
const SHARK = 'OP12-038';

function game(
  p1chars: (string | { card: string; rested: boolean })[],
  oppChars: string[] = [V.c7],
): TestGame {
  return theirTurn(
    side(LD.kid, V.filler, { characters: p1chars }),
    side(LD.luffy, V.red, { characters: oppChars }),
  );
}

/** The opponent's `V.c7` (9000) attacks p1's rested Marco (5000); nobody blocks or counters. */
function hitMarco(g: TestGame) {
  attack(g, g.find('p2', 'characters', V.c7), g.find('p1', 'characters', V.c3));
  passBlock(g);
  passCounter(g);
}

describe('OP05-030 Rosinante: [Blocker]', () => {
  it('it can block an attack on my Leader', () => {
    const g = game([ME]);
    attack(g, g.find('p2', 'characters', V.c7), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });
});

describe('OP05-030 Rosinante: [Opponent’s Turn] trash this instead of a rested Character being K.O.’d', () => {
  it('happy path: my rested Character would be K.O.’d in battle; accept: Rosinante is trashed, the Character stays', () => {
    const g = game([ME, rested(V.c3)]);
    hitMarco(g);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    expect(charsOf(g)).toEqual([V.c3]);
    expect(trashOf(g)).toEqual([ME]);
  });

  it('"you may": declining lets the Character be K.O.’d and keeps Rosinante', () => {
    const g = game([ME, rested(V.c3)]);
    hitMarco(g);
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(charsOf(g)).toEqual([ME]);
    expect(trashOf(g)).toEqual([V.c3]);
  });

  it('the saved Character stays rested (nothing else happens to it)', () => {
    const g = game([ME, rested(V.c3)]);
    hitMarco(g);
    accept(g);
    expect(g.card(g.find('p1', 'characters', V.c3)).rested).toBe(true);
  });

  it('it also protects Rosinante herself when she is rested and would be K.O.’d (she is trashed, not K.O.’d)', () => {
    const g = game([rested(ME)]);
    attack(g, g.find('p2', 'characters', V.c7), g.find('p1', 'characters', ME));
    passBlock(g);
    passCounter(g);
    if (offered(g, 'p1')) accept(g);
    expect(charsOf(g)).toEqual([]);
    expect(trashOf(g)).toEqual([ME]);
  });

  it('it works on my opponent’s turn only: on my own turn the opponent’s Rosinante is the one that applies, mine is not asked', () => {
    // My turn (p1). I K.O. p2's rested Marco with Rashomon; p2's Rosinante (on p1's turn = p2's "Opponent's Turn") applies.
    const g = mine(
      LD.kid,
      { hand: [SHARK], costArea: { active: 10, rested: 0 } },
      {
        characters: [ME, rested(V.c3)],
      },
    );
    mainEvent(g, g.find('p1', 'hand', SHARK), { picks: [[g.find('p2', 'characters', V.c3)]] });
    expect(offered(g, 'p2')).toBe(true);
    accept(g);
    expect(charsOf(g, 'p2')).toEqual([V.c3]);
    expect(trashOf(g, 'p2')).toEqual([ME]);
  });

  it('without Rosinante in play a rested Character is simply K.O.’d (no question)', () => {
    const g = game([rested(V.c3)]);
    hitMarco(g);
    expect(charsOf(g)).toEqual([]);
    expect(trashOf(g)).toEqual([V.c3]);
  });

  it('it does not stop a Character that survives the battle (nothing would be K.O.’d, no question)', () => {
    const g = game([ME, rested(V.c3)], [V.c1]);
    attack(g, g.find('p2', 'characters', V.c1), g.find('p1', 'characters', V.c3));
    passBlock(g);
    passCounter(g);
    expect(kind(g)).toBe('main');
    expect(charsOf(g)).toEqual([ME, V.c3].sort());
  });

  it('Q&A (Q on OP01-094 pattern): one Rosinante prevents the K.O. of two rested Characters K.O.’d together', () => {
    const g = theirTurn(
      side(LD.kid, V.filler, { characters: [ME, rested(V.c3), rested(V.c2)] }),
      side(LD.luffy, V.red, { hand: [SHARK], costArea: { active: 10, rested: 0 } }),
    );
    mainEvent(g, g.find('p2', 'hand', SHARK), {
      picks: [[g.find('p1', 'characters', V.c3), g.find('p1', 'characters', V.c2)]],
    });
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    expect(charsOf(g, 'p1')).toEqual([V.c2, V.c3].sort());
    expect(trashOf(g, 'p1')).toEqual([ME]);
  });

  it('a Character trashed by Rosinante was not K.O.’d, so no K.O. is recorded (Q&A: Rob Lucci cannot fire)', () => {
    const g = game([ME, rested(V.c3)]);
    hitMarco(g);
    accept(g);
    expect(g.eventsOfType('KO')).toHaveLength(0);
  });
});
