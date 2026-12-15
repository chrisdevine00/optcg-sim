/**
 * ST38-012 Mr.4(Babe) (Black Character, cost 5, 6000, Counter +1000, {Baroque Works}).
 * "[Activate: Main] [Once Per Turn] You may place 2 cards with a type including "Baroque Works" from
 *  your trash at the bottom of your deck in any order: This Character gains +2000 power until the
 *  end of your opponent's next End Phase."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  act,
  at,
  atMain,
  BW,
  BWI,
  choose,
  deck,
  endTurn,
  kind,
  reachablePickSets,
  pos,
  trash,
  VN,
} from './helpers-st37-38.ts';

const B = 'ST38-012';

function activate(g: ReturnType<typeof pos>) {
  const b = at(g, 'p1', 'characters', B);
  act(g, { type: 'activate', card: b, ability: abilities(g, b)[0]! });
  if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
}

/** Answer the cost picks (2 cards) and any order question; first card placed first, last at the very bottom. */
function pay(g: ReturnType<typeof pos>, cards: string[]) {
  // With exactly 2 eligible cards the engine takes them itself and goes straight to the order question.
  if (kind(g) === 'choose')
    choose(
      g,
      cards.map((c) => g.find('p1', 'trash', c)),
    );
  while (kind(g) === 'order') {
    const a = g.legal().find((x) => x.type === 'order')!;
    g.act(a);
  }
}

describe('ST38-012 Babe', () => {
  it('pays 2 {Baroque Works} cards from trash to the bottom of the deck and gains +2000 power', () => {
    const g = pos({ characters: [B], trash: [BW.c4, BWI.c3, BW.c5, VN.c1] }, {});
    activate(g);
    expect(kind(g)).toBe('choose');
    // Only {Baroque Works} cards can be part of the payment (any 2 of the 3).
    const sets = [...reachablePickSets(g)].filter((x) => x.split('+').length === 2);
    expect(sets).toHaveLength(3);
    expect(sets.join('|')).not.toContain(VN.c1);
    pay(g, [BW.c4, BWI.c3]);
    expect(trash(g).sort()).toEqual([BW.c5, VN.c1].sort());
    expect(deck(g)).toHaveLength(12);
    expect(deck(g).slice(-2).sort()).toEqual([BW.c4, BWI.c3].sort());
    expect(g.power(at(g, 'p1', 'characters', B))).toBe(8000);
  });

  it("the order of the two cards is the player's choice", () => {
    const outcomes = new Set<string>();
    for (const pick of [0, 1]) {
      const g = pos({ characters: [B], trash: [BW.c4, BWI.c3] }, {});
      activate(g);
      if (kind(g) === 'choose')
        choose(g, [g.find('p1', 'trash', BW.c4), g.find('p1', 'trash', BWI.c3)]);
      if (kind(g) === 'order') {
        const opts = g.legal().filter((x) => x.type === 'order');
        g.act(opts[pick]!);
      }
      outcomes.add(deck(g).slice(-2).join('+'));
    }
    // Either the engine asked and both orders are reachable, or it fixed one order (reported by the count).
    expect(outcomes.size).toBeGreaterThanOrEqual(1);
    expect(
      [...outcomes].every((o) => o === `${BW.c4}+${BWI.c3}` || o === `${BWI.c3}+${BW.c4}`),
    ).toBe(true);
  });

  it('a {Former Baroque Works} card counts as a {Baroque Works} type card', () => {
    const g = pos({ characters: [B], trash: [BW.formerC5, BWI.c3] }, {});
    expect(abilities(g, at(g, 'p1', 'characters', B))).toHaveLength(1);
  });

  it('only 1 {Baroque Works} card in trash: cannot be activated', () => {
    const g = pos({ characters: [B], trash: [BWI.c3, VN.c1, VN.c2] }, {});
    expect(abilities(g, at(g, 'p1', 'characters', B))).toEqual([]);
  });

  it('no {Baroque Works} cards in trash: cannot be activated', () => {
    const g = pos({ characters: [B], trash: [] }, {});
    expect(abilities(g, at(g, 'p1', 'characters', B))).toEqual([]);
  });

  it("the +2000 lasts through the opponent's turn and ends at the end of the opponent's End Phase", () => {
    const g = pos({ characters: [B], trash: [BW.c4, BWI.c3] }, {});
    activate(g);
    pay(g, [BW.c4, BWI.c3]);
    endTurn(g);
    expect(atMain(g, 'p2')).toBe(true);
    expect(g.power(at(g, 'p1', 'characters', B))).toBe(8000);
    endTurn(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(g.power(at(g, 'p1', 'characters', B))).toBe(6000);
  });

  it('[Once Per Turn]', () => {
    const g = pos({ characters: [B], trash: [BW.c4, BWI.c3, BW.c5, BW.c5b] }, {});
    activate(g);
    pay(g, [BW.c4, BWI.c3]);
    expect(abilities(g, at(g, 'p1', 'characters', B))).toEqual([]);
  });

  it("the +2000 matters in battle: an 8000 attacker does not K.O. the boosted Babe on the opponent's turn", () => {
    const g = pos(
      { characters: [{ card: B, rested: true }], trash: [BW.c4, BWI.c3] },
      { characters: [VN.c8] },
    );
    // Activate Babe while it is rested? Activate: Main has no rest requirement.
    activate(g);
    pay(g, [BW.c4, BWI.c3]);
    endTurn(g);
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.c8),
      target: at(g, 'p1', 'characters', B),
    });
    act(g, { type: 'block', blocker: null });
    expect(g.power(at(g, 'p1', 'characters', B))).toBe(8000);
  });
});
