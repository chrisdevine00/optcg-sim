/**
 * P-076 Sakazuki (Blue/Black Leader, 5000, 4 Life, type Navy, attribute Special).
 * Card text: "[Activate: Main] [Once Per Turn] You may trash 1 [Navy] type card from your hand: Give
 * up to 1 of your opponent's Characters -1 cost during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  accept,
  C,
  choiceCards,
  choose,
  endTurn,
  inst,
  kind,
  LD,
  myTurn,
  offered,
  payWith,
  SC,
  side,
} from './helpers-p2-ind-g1.ts';

const ME = 'P-076';

function game(hand: string[], oppChars: string[] = [C.c4], myChars: string[] = []) {
  return myTurn(
    side(ME, C.gordon, { hand, characters: myChars }),
    side(LD.kaido, C.mohji, { characters: oppChars }),
  );
}
type G = ReturnType<typeof game>;
const cost = (g: G, card: string) => g.card(inst(g, 'p2', 'characters', card)).cost;

/** Activate, accept the "you may", trash the given Navy card and aim at `target` (an opposing Character). */
function use(g: G, navy: string, target: string) {
  activate(g, g.leader('p1'));
  if (kind(g) === 'optional') accept(g);
  payWith(g, [g.find('p1', 'hand', navy)]);
  choose(g, [inst(g, 'p2', 'characters', target)]);
}

describe('P-076 Sakazuki [Activate: Main] [Once Per Turn]: trash 1 Navy: -1 cost', () => {
  it('trashing a Navy card gives an opposing Character -1 cost (4 -> 3)', () => {
    const g = game([SC.navy1]);
    use(g, SC.navy1, C.c4);
    expect(cost(g, C.c4)).toBe(3);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([SC.navy1]);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('the reduction is exactly 1 (a cost 3 Character becomes 2)', () => {
    const g = game([SC.navy3], [C.c3]);
    use(g, SC.navy3, C.c3);
    expect(cost(g, C.c3)).toBe(2);
  });

  it('a non-Navy card cannot pay the cost: only Navy cards are offered', () => {
    const g = game([SC.navy1, SC.plain]);
    activate(g, g.leader('p1'));
    if (kind(g) === 'optional') accept(g);
    expect(choiceCards(g)).toEqual([SC.navy1]);
  });

  it('no Navy card in hand: the ability cannot be used (no cost reduction possible)', () => {
    const g = game([SC.plain, C.c2]);
    const can = abilities(g, g.leader('p1')).length > 0;
    if (can) {
      activate(g, g.leader('p1'));
      expect(offered(g, 'p1')).toBe(false);
    }
    expect(cost(g, C.c4)).toBe(4);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('[Once Per Turn]: a second activation in the same turn is not available', () => {
    const g = game([SC.navy1, SC.navy3]);
    use(g, SC.navy1, C.c4);
    expect(abilities(g, g.leader('p1'))).toEqual([]);
    expect(cost(g, C.c4)).toBe(3);
  });

  it('"You may": the Leader offers an activation when a Navy card is in hand, and nothing changes until it is used', () => {
    const g = game([SC.navy1]);
    expect(abilities(g, g.leader('p1'))).toHaveLength(1);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
    expect(cost(g, C.c4)).toBe(4);
  });

  it("only the opponent's Characters are targets, not my own", () => {
    const g = game([SC.navy1], [C.c4], [C.c3]);
    activate(g, g.leader('p1'));
    if (kind(g) === 'optional') accept(g);
    payWith(g, [g.find('p1', 'hand', SC.navy1)]);
    expect(choiceCards(g)).toEqual([C.c4]);
  });

  it('"up to 1": only one Character is reduced even with two on the field', () => {
    const g = game([SC.navy1], [C.c4, C.c5]);
    use(g, SC.navy1, C.c4);
    expect(cost(g, C.c4)).toBe(3);
    expect(cost(g, C.c5)).toBe(5);
  });

  it('"during this turn": the cost is back to normal on the opponent\'s turn', () => {
    const g = game([SC.navy1]);
    use(g, SC.navy1, C.c4);
    expect(cost(g, C.c4)).toBe(3);
    endTurn(g);
    expect(cost(g, C.c4)).toBe(4);
  });
});
