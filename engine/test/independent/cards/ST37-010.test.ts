/**
 * ST37-010 Koza (Blue Character, cost 2, 3000, Counter +1000, {Alabasta}).
 * "[On Play] Draw 1 card and trash 1 card from your hand.
 *  [On K.O.] Your opponent trashes 1 card from their hand."
 */
import { describe, expect, it } from 'vitest';
import { lightning } from './op18/kit-c.ts';
import {
  act,
  at,
  atMain,
  choose,
  choices,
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

const K = 'ST37-010';

describe('ST37-010 Koza', () => {
  it('[On Play]: draws 1 and then the player trashes 1 card of their choice from hand', () => {
    const g = pos({ hand: [K, VN.c3, VN.c4] }, {});
    playFromHand(g, K);
    // Draw happened first: hand is 2 + 1 = 3, then a trash is asked.
    expect(hand(g)).toHaveLength(3);
    expect(deck(g)).toHaveLength(9);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    choose(g, [g.find('p1', 'hand', VN.c4)]);
    expect(hand(g).sort()).toEqual([VN.c3, VN.gordon].sort());
    expect(trash(g)).toEqual([VN.c4]);
    expect(atMain(g)).toBe(true);
  });

  it('the card just drawn may be the one trashed', () => {
    const g = pos({ hand: [K] }, {});
    playFromHand(g, K);
    // Hand is just the drawn card; trashing it is forced or asked, either way it ends in the trash.
    if (kind(g) === 'choose') choose(g, choices(g).slice(0, 1));
    expect(hand(g)).toEqual([]);
    expect(trash(g)).toEqual([VN.gordon]);
  });

  it('[On K.O.] in battle: the OPPONENT picks a card from their hand to trash', () => {
    const g = pos(
      { characters: [{ card: K, rested: true }] },
      { characters: [VN.c1], hand: [VN.c3, VN.c4] },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.c1),
      target: at(g, 'p1', 'characters', K),
    });
    endBattle(g);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p2');
    choose(g, [g.find('p2', 'hand', VN.c3)]);
    expect(hand(g, 'p2')).toEqual([VN.c4]);
    expect(trash(g, 'p2')).toEqual([VN.c3]);
    expect(trash(g, 'p1')).toEqual([K]);
  });

  it("[On K.O.] when K.O.'d by an effect: the opponent (the effect's controller) trashes a card", () => {
    const g = pos(
      { characters: [K], hand: [VN.c2] },
      { leader: LD.kaido, hand: ['OP09-077', VN.c3, VN.c4] },
      'p2',
    );
    lightning(g, at(g, 'p1', 'characters', K));
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p2');
    choose(g, [g.find('p2', 'hand', VN.c4)]);
    expect(hand(g, 'p2')).toEqual([VN.c3]);
    expect(hand(g, 'p1')).toEqual([VN.c2]);
  });

  it('[On K.O.] against an empty hand: nothing happens and nothing is asked', () => {
    const g = pos(
      { characters: [{ card: K, rested: true }] },
      { characters: [VN.c1], hand: [] },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: at(g, 'p2', 'characters', VN.c1),
      target: at(g, 'p1', 'characters', K),
    });
    endBattle(g);
    expect(atMain(g, 'p2')).toBe(true);
    expect(trash(g, 'p2')).toEqual([]);
  });
});
