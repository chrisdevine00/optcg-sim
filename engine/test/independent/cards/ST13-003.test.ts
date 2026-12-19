/**
 * ST13-003 Monkey.D.Luffy (Leader, Black/Yellow, 5000, 4 Life).
 * "Your face-up Life cards are placed at the bottom of your deck instead of being added to your
 * hand, according to the rules.
 * [DON!! x2][Activate: Main][Once Per Turn] You may trash 1 card from your hand: If you have 0 Life
 * cards, add up to 2 Character cards with a cost of 5 from your hand or trash to the top of your
 * Life cards face-up."
 * Q&A (ST13 Q3..Q6): Triggers of face-up Life are not activated; ST13-012 Makino and OP06-116
 * Reject with face-up Life; 1 from hand and 1 from trash are both allowed.
 */
import { describe, expect, it } from 'vitest';
import { act, at, attack, kind, passBlock, playFromHand, pos } from './helpers-st37-38.ts';
import { abilities, accept, canActivate, choose } from './kit.ts';
import {
  ACE5,
  GORDON,
  HAJ,
  KING,
  LUFFY5,
  MARCO,
  MOHJI,
  SAI,
  deckIds,
  handIds,
  lifeOf,
  offeredIds,
  pickCardId,
  trashIds,
  up,
} from './helpers-st10-14-ind-g4.ts';

const L = 'ST13-003';
const REJECT = 'OP06-116'; // Event, cost 4, [Trigger] Draw 1 card
const MAKINO = 'ST13-012';

function luffy(
  o: {
    don?: number;
    hand?: string[];
    trash?: string[];
    life?: (string | { card: string; faceUp: boolean })[];
    deck?: string[];
    characters?: string[];
  } = {},
) {
  return pos({
    leader: { card: L, don: o.don ?? 2 },
    costArea: { active: 8, rested: 0 },
    hand: o.hand ?? [MOHJI, KING, ACE5],
    trash: o.trash ?? [],
    life: o.life ?? [],
    deck: o.deck,
    characters: o.characters,
  });
}

type G = ReturnType<typeof luffy>;

function start(g: G) {
  const [ability] = abilities(g, g.leader('p1'));
  if (!ability) throw new Error('not offered');
  act(g, { type: 'activate', card: g.leader('p1'), ability });
}
const offeredNow = (g: G) => abilities(g, g.leader('p1')).length > 0;

/** Pay the hand cost with `card`, then add the listed cards (hand first or trash) with picks. */
function payWith(g: G, card: string) {
  if (kind(g) === 'optional') accept(g);
  pickCardId(g, card);
}

function finishUp(g: G) {
  for (let i = 0; i < 5 && kind(g) === 'choose'; i++) {
    if (g.legal().some((a) => a.type === 'done')) act(g, { type: 'done' });
    else break;
  }
}

describe('ST13-003 Monkey.D.Luffy', () => {
  it('with 0 Life: trash 1 card from hand, then add a cost-5 Character from hand to the top of Life face-up', () => {
    const g = luffy();
    start(g);
    payWith(g, MOHJI);
    expect(handIds(g)).not.toContain(MOHJI);
    expect(trashIds(g)).toContain(MOHJI);
    pickCardId(g, KING);
    finishUp(g);
    expect(lifeOf(g)).toEqual([[KING, true]]);
    expect(handIds(g)).toEqual([ACE5]);
  });

  it('adds up to 2 Characters: two from hand go on top, both face-up, Life becomes 2', () => {
    const g = luffy();
    start(g);
    payWith(g, MOHJI);
    choose(g, [at(g, 'p1', 'hand', KING), at(g, 'p1', 'hand', ACE5)]);
    finishUp(g);
    expect(lifeOf(g).map(([, f]) => f)).toEqual([true, true]);
    expect(
      lifeOf(g)
        .map(([c]) => c)
        .sort(),
    ).toEqual([ACE5, KING].sort());
    expect(handIds(g)).toEqual([]);
  });

  it('"up to 2": adding none is allowed, the hand card stays trashed as the cost', () => {
    const g = luffy();
    start(g);
    payWith(g, MOHJI);
    finishUp(g);
    expect(lifeOf(g)).toEqual([]);
    expect(trashIds(g)).toContain(MOHJI);
  });

  it('only Characters with a cost of exactly 5 are offered (cost 4, cost 6 and Events are not)', () => {
    const g = luffy({ hand: [MOHJI, KING, HAJ, 'OP02-007', REJECT] });
    start(g);
    payWith(g, MOHJI);
    expect(offeredIds(g)).toEqual([KING]);
  });

  it('Q6: 1 card from hand and 1 card from trash (2 in total) can be added', () => {
    const g = luffy({ hand: [MOHJI, KING], trash: [ACE5] });
    start(g);
    payWith(g, MOHJI);
    expect(offeredIds(g).sort()).toEqual([ACE5, KING].sort());
    act(g, { type: 'pick', choice: at(g, 'p1', 'hand', KING) });
    act(g, { type: 'pick', choice: at(g, 'p1', 'trash', ACE5) });
    finishUp(g);
    expect(
      lifeOf(g)
        .map(([c]) => c)
        .sort(),
    ).toEqual([ACE5, KING].sort());
    expect(lifeOf(g).every(([, f]) => f)).toBe(true);
    expect(trashIds(g)).toEqual([MOHJI]);
    expect(handIds(g)).toEqual([]);
  });

  it('a cost-5 Character in the trash is enough on its own', () => {
    const g = luffy({ hand: [MOHJI], trash: [LUFFY5] });
    start(g);
    payWith(g, MOHJI);
    pickCardId(g, LUFFY5);
    finishUp(g);
    expect(lifeOf(g)).toEqual([[LUFFY5, true]]);
  });

  it('the Character added goes on top of the Life cards (and 0 Life is required, so it is the only one)', () => {
    const g = luffy();
    start(g);
    payWith(g, MOHJI);
    pickCardId(g, KING);
    finishUp(g);
    expect(lifeOf(g)[0]).toEqual([KING, true]);
  });

  it('"If you have 0 Life cards": with 1 Life card the cost is paid but nothing is added', () => {
    const g = luffy({ life: [MOHJI] });
    start(g);
    if (kind(g) === 'optional') accept(g);
    if (kind(g) === 'choose' && offeredIds(g).includes(MOHJI)) pickCardId(g, MOHJI);
    finishUp(g);
    expect(lifeOf(g)).toEqual([[MOHJI, false]]);
    expect(handIds(g)).toHaveLength(2);
    expect(trashIds(g)).toHaveLength(1);
  });

  it('is only available with 2 DON!! given [DON!! x2]', () => {
    expect(offeredNow(luffy({ don: 1 }))).toBe(false);
    expect(offeredNow(luffy({ don: 2 }))).toBe(true);
  });

  it('[Once Per Turn]: not offered a second time the same turn', () => {
    const g = luffy({ hand: [MOHJI, MOHJI, KING] });
    start(g);
    payWith(g, MOHJI);
    finishUp(g);
    expect(kind(g)).toBe('main');
    expect(offeredNow(g)).toBe(false);
  });

  it('the hand cost needs a card in hand: with an empty hand the ability does nothing', () => {
    const g = luffy({ hand: [], trash: [KING] });
    if (offeredNow(g) && canActivate(g, g.leader('p1'))) {
      start(g);
      if (kind(g) === 'optional') act(g, { type: 'optional', accept: false });
    }
    expect(lifeOf(g)).toEqual([]);
    expect(trashIds(g)).toEqual([KING]);
  });

  describe('damage with face-up Life (the passive)', () => {
    function hit(life: (string | { card: string; faceUp: boolean })[], deck?: string[]) {
      const g = pos({ leader: { card: L, don: 0 }, life, deck, hand: [] }, {}, 'p2');
      attack(g, g.leader('p2'), g.leader('p1'));
      passBlock(g);
      return g;
    }

    it('a face-up Life card taken as damage goes to the bottom of the deck, not to hand', () => {
      const g = hit([up(MARCO), MOHJI, MOHJI], [GORDON, GORDON, GORDON]);
      for (let i = 0; i < 4 && (kind(g) === 'counter' || kind(g) === 'trigger'); i++) {
        if (kind(g) === 'counter') act(g, { type: 'endCounter' });
        else act(g, { type: 'trigger', activate: false });
      }
      expect(handIds(g)).toEqual([]);
      expect(deckIds(g).at(-1)).toBe(MARCO);
      expect(lifeOf(g).map(([c]) => c)).toEqual([MOHJI, MOHJI]);
    });

    it('a face-down Life card taken as damage still goes to hand', () => {
      const g = hit([MARCO, MOHJI, MOHJI], [GORDON, GORDON, GORDON]);
      for (let i = 0; i < 4 && (kind(g) === 'counter' || kind(g) === 'trigger'); i++) {
        if (kind(g) === 'counter') act(g, { type: 'endCounter' });
        else act(g, { type: 'trigger', activate: false });
      }
      expect(handIds(g)).toEqual([MARCO]);
      expect(deckIds(g)).toHaveLength(3);
    });

    it('Q3: the [Trigger] of a face-up Life card is not offered, and not activated', () => {
      const g = hit([up(REJECT), MOHJI, MOHJI], [GORDON, GORDON, GORDON]);
      expect(kind(g)).not.toBe('trigger');
      for (let i = 0; i < 4 && kind(g) === 'counter'; i++) act(g, { type: 'endCounter' });
      expect(kind(g)).not.toBe('trigger');
      expect(handIds(g)).toEqual([]); // no card drawn by the Trigger "Draw 1 card"
      expect(deckIds(g).at(-1)).toBe(REJECT);
      expect(lifeOf(g)).toHaveLength(2);
    });

    it('a face-down Life card with [Trigger] can still be activated', () => {
      const g = hit([REJECT, MOHJI, MOHJI], [GORDON, GORDON, GORDON]);
      for (let i = 0; i < 4 && kind(g) === 'counter'; i++) act(g, { type: 'endCounter' });
      expect(kind(g)).toBe('trigger');
    });
  });

  it('Q4: Makino [On Play] paid with a face-up Life card puts it at the deck bottom, but you did not add it to hand, so nothing happens', () => {
    const g = pos({
      leader: { card: L, don: 0 },
      hand: [MAKINO],
      life: [up(MARCO), SAI, HAJ],
      deck: [GORDON, GORDON],
    });
    playFromHand(g, MAKINO);
    expect(kind(g)).toBe('optional');
    accept(g);
    if (kind(g) === 'choose') act(g, { type: 'pick', choice: { option: 'top' } });
    expect(handIds(g)).toEqual([]);
    expect(deckIds(g).at(-1)).toBe(MARCO);
    expect(kind(g)).not.toBe('order');
    expect(lifeOf(g).map(([c]) => c)).toEqual([SAI, HAJ]);
  });

  it('Q5: Reject with my 1 face-up Life and the opponent at 1 Life: 1 damage, then my Life card goes to the deck bottom', () => {
    const g = pos(
      { leader: { card: L, don: 0 }, hand: [REJECT], life: [up(MARCO)], deck: [GORDON, GORDON] },
      { life: [MOHJI] },
    );
    playFromHand(g, REJECT);
    act(g, { type: 'pick', choice: { option: '1' } });
    for (let i = 0; i < 4 && kind(g) === 'trigger'; i++)
      act(g, { type: 'trigger', activate: false });
    expect(g.zone('p2', 'life')).toHaveLength(0);
    expect(handIds(g)).toEqual([]);
    expect(deckIds(g).at(-1)).toBe(MARCO);
    expect(lifeOf(g)).toEqual([]);
  });
});
