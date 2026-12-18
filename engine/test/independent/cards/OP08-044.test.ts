/**
 * OP08-044 Kingdew (Character, Blue, cost 4, 4000, Counter +2000, {Whitebeard Pirates}, Strike).
 *
 * Card text: "[Activate: Main] [Once Per Turn] You may reveal 2 cards with a type including "Whitebeard
 * Pirates" from your hand: This Character gains +2000 power during this turn."
 *
 * Rules: revealing exactly 2 matching hand cards is the cost (CR 8-3-1); revealed cards stay in hand;
 * "a type including X" matches any type that contains the text, e.g. {Whitebeard Pirates Allies} (CR 2-4-3-1);
 * [Once Per Turn] limits it to one activation per turn (CR 8-3-2-2); "during this turn" ends in the End Phase.
 */
import { describe, expect, it } from 'vitest';
import {
  CH,
  F,
  LD,
  V,
  canActivate,
  endTurn,
  reachablePickSets,
  hand,
  kind,
  mine,
  accept,
  act,
  offered,
  skipUnusable,
  choose,
} from './helpers-op08-ind-g2.ts';

const KINGDEW = 'OP08-044';

function game(handCards: string[]) {
  const g = mine(LD.kuja, { hand: handCards, characters: [KINGDEW] });
  return { g, k: g.find('p1', 'characters', KINGDEW) };
}
/** Activate and pay with these hand cards. */
function use(g: ReturnType<typeof game>['g'], k: string, pay: string[]) {
  const [ability] = g
    .legal()
    .flatMap((a) => (a.type === 'activate' && a.card === k ? [a.ability] : []));
  act(g, { type: 'activate', card: k, ability: ability! });
  if (offered(g, 'p1')) accept(g);
  if (kind(g) === 'choose')
    choose(
      g,
      pay.map((c) => g.find('p1', 'hand', c)),
    );
}

describe('OP08-044 Kingdew: [Activate: Main] [Once Per Turn] reveal 2 "Whitebeard Pirates" cards from hand: +2000 this turn', () => {
  it('happy path: revealing two matching cards gives +2000 (4000 -> 6000); the cards stay in hand', () => {
    const { g, k } = game([V.namule, V.jil, F.blue]);
    use(g, k, [V.namule, V.jil]);
    expect(g.power(k)).toBe(6000);
    expect(hand(g)).toEqual([V.namule, V.jil, F.blue].sort());
  });

  it('cost candidates: only cards with a type including "Whitebeard Pirates" (a Mohji is not offered)', () => {
    const { g, k } = game([V.namule, V.jil, F.blue]);
    const [ability] = g
      .legal()
      .flatMap((a) => (a.type === 'activate' && a.card === k ? [a.ability] : []));
    act(g, { type: 'activate', card: k, ability: ability! });
    if (offered(g, 'p1')) accept(g);
    // exactly 2 candidates for a cost of 2: the engine may pay it on its own, or ask with both
    // picks of an unordered cost are made in canonical order, so the first offer is not the whole candidate set:
    // look at every pair the engine can end with
    if (kind(g) === 'choose')
      expect([...reachablePickSets(g)]).toEqual([[V.jil, V.namule].sort().join('+')]);
    else expect(g.power(k)).toBe(6000);
  });

  it('"a type including": {Whitebeard Pirates Allies} (Doma) and a multi-type card (Namule: Fish-Man / Whitebeard Pirates) both count', () => {
    const { g, k } = game([V.doma, V.namule, F.blue]);
    use(g, k, [V.doma, V.namule]);
    expect(g.power(k)).toBe(6000);
  });

  it('exactly 2 are revealed even when 3 qualify: it offers all 3 as candidates', () => {
    const { g, k } = game([V.namule, V.jil, V.doma]);
    const [ability] = g
      .legal()
      .flatMap((a) => (a.type === 'activate' && a.card === k ? [a.ability] : []));
    act(g, { type: 'activate', card: k, ability: ability! });
    if (offered(g, 'p1')) accept(g);
    expect(kind(g)).toBe('choose');
    const pairs = [...reachablePickSets(g)].sort();
    expect(pairs).toEqual(
      [
        [V.jil, V.namule],
        [V.doma, V.jil],
        [V.doma, V.namule],
      ]
        .map((p) => p.sort().join('+'))
        .sort(),
    );
    choose(g, [g.find('p1', 'hand', V.namule), g.find('p1', 'hand', V.jil)]);
    expect(g.power(k)).toBe(6000);
  });

  it('with only 1 matching card the cost cannot be paid: no bonus', () => {
    const { g, k } = game([V.namule, F.blue, F.green]);
    if (canActivate(g, k)) {
      const [ability] = g
        .legal()
        .flatMap((a) => (a.type === 'activate' && a.card === k ? [a.ability] : []));
      act(g, { type: 'activate', card: k, ability: ability! });
      skipUnusable(g, 'p1');
    }
    expect(g.power(k)).toBe(4000);
  });

  it('non-matching cards never pay the cost: 2 Mohji and a Jil give no bonus', () => {
    const { g, k } = game([F.blue, F.blue, V.jil]);
    if (canActivate(g, k)) {
      const [ability] = g
        .legal()
        .flatMap((a) => (a.type === 'activate' && a.card === k ? [a.ability] : []));
      act(g, { type: 'activate', card: k, ability: ability! });
      skipUnusable(g, 'p1');
    }
    expect(g.power(k)).toBe(4000);
  });

  it('[Once Per Turn]: after one use the ability is not offered again even with 2 more matching cards', () => {
    const { g, k } = game([V.namule, V.jil, V.doma, CH.doma]);
    use(g, k, [V.namule, V.jil]);
    expect(canActivate(g, k)).toBe(false);
    expect(g.power(k)).toBe(6000);
  });

  it('"during this turn": the +2000 is gone on the opponent\'s turn', () => {
    const { g, k } = game([V.namule, V.jil]);
    use(g, k, [V.namule, V.jil]);
    endTurn(g);
    expect(g.power(k)).toBe(4000);
  });

  it('it can be used again on our next turn', () => {
    const { g, k } = game([V.namule, V.jil]);
    use(g, k, [V.namule, V.jil]);
    endTurn(g);
    endTurn(g);
    expect(canActivate(g, k)).toBe(true);
  });
});
