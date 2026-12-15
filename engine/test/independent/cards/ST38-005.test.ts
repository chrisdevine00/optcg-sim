/**
 * ST38-005 Miss Doublefinger(Zala) (Blue Character, cost 4, 6000, no Counter, {Baroque Works}).
 * "[Blocker] [On Play]/[On K.O.] Look at 3 cards from the top of your deck and place them at the
 *  top or bottom of the deck in any order. Then, draw 1 card and trash 1 card from your hand."
 */
import { describe, expect, it } from 'vitest';
import { lightning } from './op18/kit-c.ts';
import {
  act,
  at,
  atMain,
  blockWith,
  chars,
  choose,
  deck,
  endBattle,
  hand,
  kind,
  LD,
  playFromHand,
  pos,
  trash,
  VN,
} from './helpers-st37-38.ts';

const Z = 'ST38-005';
const D = [VN.c2, VN.c3, VN.c4, VN.c5, VN.c6]; // deck, top first

/** Answer the top/bottom question, then the order questions with `order` (card ids, top first). */
function place(g: ReturnType<typeof pos>, where: 'top' | 'bottom', order: string[]) {
  expect(kind(g)).toBe('choose');
  act(g, { type: 'pick', choice: { option: where } });
  const left = [...order];
  while (kind(g) === 'order') {
    const want = left.shift()!;
    const a = g.legal().find((x) => x.type === 'order' && g.card(x.first).card === want);
    if (!a) throw new Error(`cannot order ${want}`);
    g.act(a);
  }
}

describe('ST38-005 [On Play]', () => {
  it('top: the 3 looked-at cards go back on top in the chosen order, then the top one is drawn', () => {
    const g = pos({ hand: [Z, VN.c1], deck: D }, {});
    playFromHand(g, Z);
    place(g, 'top', [VN.c4, VN.c2, VN.c3]);
    // Drew the first of the new order (c4), then trash 1 of the hand.
    expect(kind(g)).toBe('choose');
    expect(hand(g).sort()).toEqual([VN.c1, VN.c4].sort());
    choose(g, [g.find('p1', 'hand', VN.c1)]);
    expect(hand(g)).toEqual([VN.c4]);
    expect(trash(g)).toEqual([VN.c1]);
    expect(deck(g)).toEqual([VN.c2, VN.c3, VN.c5, VN.c6]);
    expect(atMain(g)).toBe(true);
  });

  it('bottom: the 3 cards go under the deck in the chosen order, the draw takes the card that was 4th', () => {
    const g = pos({ hand: [Z, VN.c1], deck: D }, {});
    playFromHand(g, Z);
    place(g, 'bottom', [VN.c3, VN.c2, VN.c4]);
    expect(hand(g).sort()).toEqual([VN.c1, VN.c5].sort());
    choose(g, [g.find('p1', 'hand', VN.c5)]);
    expect(deck(g)).toEqual([VN.c6, VN.c3, VN.c2, VN.c4]);
    expect(trash(g)).toEqual([VN.c5]);
  });

  it('the card just drawn may be the one trashed', () => {
    const g = pos({ hand: [Z], deck: D }, {});
    playFromHand(g, Z);
    place(g, 'top', [VN.c2, VN.c3, VN.c4]);
    if (kind(g) === 'choose') choose(g, [g.find('p1', 'hand', VN.c2)]);
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toEqual([VN.c2]);
  });

  it('net effect on hand size is zero (draw 1, trash 1)', () => {
    const g = pos({ hand: [Z, VN.c1, VN.c1], deck: D }, {});
    playFromHand(g, Z);
    place(g, 'top', [VN.c2, VN.c3, VN.c4]);
    choose(g, [g.find('p1', 'hand', VN.c1)]);
    expect(hand(g)).toHaveLength(2);
  });
});

describe('ST38-005 [On K.O.] and [Blocker]', () => {
  it("[On K.O.] in battle (as a blocker K.O.'d by 7000)", () => {
    const g = pos({ characters: [Z], hand: [VN.c1], deck: D }, { characters: [VN.c5] }, 'p2');
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c5), target: g.leader('p1') });
    blockWith(g, at(g, 'p1', 'characters', Z));
    expect(chars(g, 'p1')).toEqual([]);
    expect(g.decider).toBe('p1');
    place(g, 'top', [VN.c2, VN.c3, VN.c4]);
    choose(g, [g.find('p1', 'hand', VN.c1)]);
    expect(hand(g)).toEqual([VN.c2]);
    expect(trash(g).sort()).toEqual([VN.c1, Z].sort());
  });

  it("[On K.O.] by an opponent's effect", () => {
    const g = pos(
      { characters: [Z], hand: [VN.c1], deck: D },
      { leader: LD.kaido, hand: ['OP09-077'] },
      'p2',
    );
    lightning(g, at(g, 'p1', 'characters', Z));
    place(g, 'bottom', [VN.c2, VN.c3, VN.c4]);
    choose(g, [g.find('p1', 'hand', VN.c1)]);
    expect(deck(g)).toEqual([VN.c6, VN.c2, VN.c3, VN.c4]);
  });

  it('[Blocker]: blocks a 5000 attacker and survives (6000)', () => {
    const g = pos({ characters: [Z], hand: [] }, { characters: [VN.c3] }, 'p2');
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c3), target: g.leader('p1') });
    blockWith(g, at(g, 'p1', 'characters', Z));
    expect(chars(g, 'p1')).toEqual([Z]);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    void endBattle;
  });
});
