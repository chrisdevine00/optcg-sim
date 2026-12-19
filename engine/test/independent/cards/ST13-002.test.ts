/**
 * ST13-002 Portgas.D.Ace (Leader, Blue/Yellow, 5000, 4 Life).
 * "[DON!! x2][Activate: Main][Once Per Turn] Look at 5 cards from the top of your deck and add up
 * to 1 Character card with a cost of 5 to the top of your Life cards face-up. Then, place the rest
 * at the bottom of your deck in any order.
 * [End of Your Turn] Trash all your face-up Life cards."
 * Q&A (ST13 Q2): the [End of Your Turn] trashes face-up Life cards placed by other effects too.
 */
import { describe, expect, it } from 'vitest';
import { act, endTurn, kind, pos } from './helpers-st37-38.ts';
import { abilities, chooseNone } from './kit.ts';
import {
  ACE5,
  GORDON,
  HAJ,
  KING,
  LUFFY5,
  MARCO,
  MOHJI,
  SAI,
  THATCH,
  deckIds,
  lifeOf,
  offeredIds,
  orderFirst,
  pickCardId,
  trashIds,
  up,
} from './helpers-st10-14-ind-g4.ts';

const L = 'ST13-002';
const LIFE4 = [MOHJI, MOHJI, MOHJI, MOHJI];

function ace(
  deck: string[],
  opts: { don?: number; life?: (string | { card: string; faceUp: boolean })[] } = {},
) {
  return pos({
    leader: { card: L, don: opts.don ?? 2 },
    costArea: { active: 8, rested: 0 },
    deck,
    life: opts.life ?? LIFE4,
  });
}

const offered = (g: ReturnType<typeof ace>) => abilities(g, g.leader('p1')).length > 0;
function use(g: ReturnType<typeof ace>) {
  const [ability] = abilities(g, g.leader('p1'));
  if (!ability) throw new Error('not offered');
  act(g, { type: 'activate', card: g.leader('p1'), ability });
}

// Top five: Sai, Kingdew (cost 5), Hajrudin, Thatch, Marco; then a sixth card.
const DECK = [SAI, KING, HAJ, THATCH, MARCO, ACE5, GORDON, GORDON];

describe('ST13-002 Portgas.D.Ace', () => {
  it('only a Character card with a cost of exactly 5 among the top 5 can be chosen', () => {
    const g = ace(DECK);
    use(g);
    expect(kind(g)).toBe('choose');
    expect(offeredIds(g)).toEqual([KING]);
  });

  it('adds the chosen Character to the top of Life face-up (4 Life becomes 5)', () => {
    const g = ace(DECK);
    use(g);
    pickCardId(g, KING);
    expect(lifeOf(g)[0]).toEqual([KING, true]);
    expect(lifeOf(g)).toHaveLength(5);
    expect(
      lifeOf(g)
        .slice(1)
        .every(([, f]) => f === false),
    ).toBe(true);
  });

  it('only the top 5 are looked at: a cost-5 Character in 6th place is not offered', () => {
    const g = ace(DECK);
    use(g);
    expect(offeredIds(g)).not.toContain(ACE5);
  });

  it('places the rest (4 cards) at the bottom of the deck in the order the player gives', () => {
    const g = ace(DECK);
    use(g);
    pickCardId(g, KING);
    expect(kind(g)).toBe('order');
    orderFirst(g, [MARCO, SAI, THATCH, HAJ]);
    const deck = deckIds(g);
    expect(deck).toHaveLength(DECK.length - 1);
    expect(deck.slice(0, 3)).toEqual([ACE5, GORDON, GORDON]); // the unlooked cards are now on top
    expect(deck.slice(3)).toEqual([MARCO, SAI, THATCH, HAJ]);
  });

  it('"up to 1": taking nothing places all 5 looked-at cards at the bottom and Life stays at 4', () => {
    const g = ace(DECK);
    use(g);
    chooseNone(g);
    if (kind(g) === 'order') orderFirst(g, [KING, SAI, HAJ, THATCH, MARCO]);
    expect(lifeOf(g)).toHaveLength(4);
    expect(deckIds(g)).toHaveLength(DECK.length);
    expect(deckIds(g).slice(3)).toEqual([KING, SAI, HAJ, THATCH, MARCO]);
  });

  it('with no cost-5 Character in the top 5 nothing is added and all 5 go to the bottom', () => {
    const g = ace([SAI, HAJ, THATCH, MARCO, MOHJI, KING, GORDON]);
    use(g);
    if (kind(g) === 'choose') chooseNone(g);
    if (kind(g) === 'order') orderFirst(g, [SAI, HAJ, THATCH, MARCO, MOHJI]);
    expect(lifeOf(g)).toHaveLength(4);
    expect(deckIds(g).slice(0, 2)).toEqual([KING, GORDON]);
    expect(deckIds(g)).toHaveLength(7);
  });

  it('is only available with 2 DON!! given to the Leader [DON!! x2]', () => {
    expect(offered(ace(DECK, { don: 1 }))).toBe(false);
    expect(offered(ace(DECK, { don: 0 }))).toBe(false);
    expect(offered(ace(DECK, { don: 2 }))).toBe(true);
  });

  it('[Once Per Turn]: a second activation in the same turn is not offered', () => {
    const g = ace(DECK);
    use(g);
    pickCardId(g, KING);
    orderFirst(g, [SAI, HAJ, THATCH, MARCO]);
    expect(kind(g)).toBe('main');
    expect(offered(g)).toBe(false);
  });

  it('a second Character choice is not possible: only 1 may be added', () => {
    const g = ace([KING, ACE5, LUFFY5, SAI, HAJ, GORDON]);
    use(g);
    expect(offeredIds(g)).toEqual([ACE5, KING, LUFFY5].sort());
    pickCardId(g, ACE5);
    // after one pick the "up to 1" is spent: the engine moves on to the ordering of the rest
    expect(kind(g)).toBe('order');
    orderFirst(g, [KING, LUFFY5, SAI, HAJ]);
    expect(lifeOf(g)).toHaveLength(5);
    expect(lifeOf(g)[0]).toEqual([ACE5, true]);
  });

  it('[End of Your Turn] trashes all my face-up Life cards (the one just added) and face-down ones stay', () => {
    const g = ace(DECK);
    use(g);
    pickCardId(g, KING);
    orderFirst(g, [SAI, HAJ, THATCH, MARCO]);
    endTurn(g);
    expect(lifeOf(g).map(([c]) => c)).toEqual(LIFE4);
    expect(lifeOf(g).every(([, f]) => !f)).toBe(true);
    expect(trashIds(g)).toContain(KING);
  });

  it('Q2: face-up Life cards that came from other effects are trashed too, wherever they are', () => {
    const g = ace(DECK, { life: [MOHJI, up(SAI), MOHJI, up(MARCO), MOHJI] });
    endTurn(g);
    expect(lifeOf(g)).toEqual([
      [MOHJI, false],
      [MOHJI, false],
      [MOHJI, false],
    ]);
    expect(trashIds(g).sort()).toEqual([MARCO, SAI].sort());
  });

  it('[End of Your Turn] with no face-up Life cards does nothing', () => {
    const g = ace(DECK);
    endTurn(g);
    expect(lifeOf(g)).toHaveLength(4);
    expect(trashIds(g)).toEqual([]);
  });

  it('[End of Your Turn] is about my Life only: the opponent face-up Life cards stay', () => {
    const g = pos(
      { leader: { card: L, don: 2 }, costArea: { active: 8, rested: 0 }, life: LIFE4 },
      { life: [up(HAJ), MOHJI, MOHJI] },
    );
    endTurn(g);
    expect(g.zone('p2', 'life').map((c) => [c.card, c.faceUp])).toEqual([
      [HAJ, true],
      [MOHJI, false],
      [MOHJI, false],
    ]);
  });
});
