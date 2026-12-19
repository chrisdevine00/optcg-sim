/**
 * P-047 Monkey.D.Luffy (Blue Leader, 5000, 5 Life).
 * Card text: "[DON!! x1] [When Attacking] Draw 1 card if you have 3 or less cards in your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  C,
  inst,
  kind,
  LD,
  myTurn,
  passBlock,
  side,
  sideP,
  times,
} from './helpers-p2-ind-g1.ts';

const ME = 'P-047';

function game(opts: { don?: number; hand?: number; oppChars?: string[] } = {}) {
  return myTurn(
    sideP({ card: ME, don: opts.don ?? 1 }, C.gordon, {
      hand: times(opts.hand ?? 2, C.c2),
      costArea: { active: 5, rested: 0 },
    }),
    side(LD.kaido, C.mohji, { characters: opts.oppChars ?? [] }),
  );
}
const handSize = (g: ReturnType<typeof game>) => g.zone('p1', 'hand').length;

describe('P-047 Monkey.D.Luffy [DON!! x1][When Attacking]: draw 1 if 3 or less cards in hand', () => {
  it('draws 1 with 2 cards in hand and 1 DON!! attached', () => {
    const g = game({ hand: 2 });
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(handSize(g)).toBe(3);
    expect(g.zone('p1', 'deck')).toHaveLength(14);
  });

  it('boundary: draws with exactly 3 cards in hand', () => {
    const g = game({ hand: 3 });
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(handSize(g)).toBe(4);
  });

  it('does not draw with 4 cards in hand', () => {
    const g = game({ hand: 4 });
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(handSize(g)).toBe(4);
    expect(g.zone('p1', 'deck')).toHaveLength(15);
  });

  it('draws with an empty hand', () => {
    const g = game({ hand: 0 });
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(handSize(g)).toBe(1);
  });

  it('[DON!! x1]: with no DON!! attached it does not draw', () => {
    const g = game({ don: 0, hand: 2 });
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(handSize(g)).toBe(2);
    expect(g.zone('p1', 'deck')).toHaveLength(15);
  });

  it('with 2 DON!! attached it draws only 1 card', () => {
    const g = game({ don: 2, hand: 1 });
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(handSize(g)).toBe(2);
  });

  it('also triggers when attacking a Character', () => {
    const g = myTurn(
      sideP({ card: ME, don: 1 }, C.gordon, { hand: [C.c2] }),
      side(LD.kaido, C.mohji, { characters: [{ card: C.c3, rested: true }] }),
    );
    attack(g, g.leader('p1'), inst(g, 'p2', 'characters', C.c3));
    expect(handSize(g)).toBe(2);
  });

  it('the draw happens on the attack declaration, once per attack, not again at the end of the battle', () => {
    const g = game({ hand: 1 });
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(handSize(g)).toBe(2);
    passBlock(g);
    expect(handSize(g)).toBe(2);
    expect(kind(g)).not.toBe(null);
  });

  it('the draw is not an "up to"/"may": the card is drawn without a prompt', () => {
    const g = game({ hand: 2 });
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(kind(g)).toBe('block');
  });
});
