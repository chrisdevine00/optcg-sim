/**
 * OP03-077 Charlotte Linlin (Leader, Yellow/Black, 5000, 4 Life, {The Four Emperors}/{Big Mom
 * Pirates}).
 * "[DON!! x2] [When Attacking] (2) (You may rest the specified number of DON!! cards in your cost
 * area.) You may trash 1 card from your hand: If you have 1 or less Life cards, add up to 1 card
 * from the top of your deck to the top of your Life cards."
 * Deck top is OP01-012 Sai, hand cards are P-015 Sunny-Kun / OP01-023 Marco, filler is Mohji-free.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  accept,
  act,
  choose,
  chooseNone,
  decline,
  deckOf,
  don,
  hand,
  kind,
  myTurn,
  SC,
  side,
  trash,
} from './helpers-op03-ind-g1.ts';

const LINLIN = 'OP03-077';

function game(p1: Partial<PlayerSpec> = {}, leaderDon = 2) {
  const g = myTurn(
    side({ card: LINLIN, don: leaderDon } as never, SC.c1, {
      hand: [SC.c1, SC.c3],
      life: [SC.c1],
      deck: [SC.c2, SC.c4, SC.c4, SC.c4],
      costArea: { active: 3, rested: 0 },
      ...p1,
    }),
    side(SC.croc, SC.mohji),
  );
  act(g, { type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
  return g;
}

/** Pay (2) and the hand-trash cost with `card`, if asked. */
function use(g: ReturnType<typeof game>, card: string) {
  for (let i = 0; i < 4; i++) {
    if (kind(g) === 'optional') accept(g);
    else if (kind(g) === 'choose') choose(g, [g.find('p1', 'hand', card)]);
    else break;
  }
}

describe('OP03-077 Linlin: [DON!! x2] [When Attacking] pay (2), trash 1: if 1 or less Life, add the top card of the deck to Life', () => {
  it('happy path (1 Life): the top deck card goes on top of Life, Life 1 -> 2', () => {
    const g = game();
    const top = g.zone('p1', 'deck')[0]!.instance;
    use(g, SC.c1);
    expect(g.life('p1')).toBe(2);
    expect(g.zone('p1', 'life')[0]!.instance).toBe(top);
    expect(deckOf(g, 'p1')).toHaveLength(3);
  });

  it('pays the costs: 2 DON!! rested and 1 card trashed from hand', () => {
    const g = game();
    use(g, SC.c1);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 2 });
    expect(trash(g, 'p1')).toEqual([SC.c1]);
    expect(hand(g, 'p1')).toEqual([SC.c3]);
  });

  it('works with 0 Life as well ("1 or less")', () => {
    const g = game({ life: [] });
    use(g, SC.c1);
    expect(g.life('p1')).toBe(1);
  });

  it('with 2 Life the "if" fails: no card is added to Life', () => {
    const g = game({ life: [SC.c1, SC.c1] });
    use(g, SC.c1);
    expect(g.life('p1')).toBe(2);
    expect(deckOf(g, 'p1')).toHaveLength(4);
  });

  it('"you may": declining leaves everything as it was', () => {
    const g = game();
    if (kind(g) === 'optional') decline(g);
    else chooseNone(g);
    expect(g.life('p1')).toBe(1);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(don(g, 'p1').rested).toBe(0);
  });

  it('"up to 1": exactly one card is added even with plenty in the deck', () => {
    const g = game();
    use(g, SC.c3);
    expect(g.life('p1')).toBe(2);
  });

  it('[DON!! x2]: with only 1 DON!! given to the Leader the attack proceeds with no question', () => {
    const g = game({}, 1);
    expect(kind(g)).toBe('block');
    expect(g.life('p1')).toBe(1);
  });

  it('it needs a card in hand to trash: with an empty hand nothing is added', () => {
    const g = game({ hand: [] });
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      decline(g);
    }
    expect(g.life('p1')).toBe(1);
  });

  it('it needs (2) active DON!!: with only 1 active the effect cannot be used', () => {
    const g = game({ costArea: { active: 1, rested: 2 } });
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      decline(g);
    }
    expect(g.life('p1')).toBe(1);
    expect(hand(g, 'p1')).toHaveLength(2);
  });
});
