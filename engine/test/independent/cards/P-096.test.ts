/**
 * P-096 Girl (Blue Character, cost 2, 0 power, Counter +1000, {Sabaody Archipelago}).
 * "[On Play] Draw 1 card and trash 1 card from your hand.
 * [Activate:Main] [Once Per Turn] Give up to 1 rested DON!! card to 1 of your [Nami] cards"
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  at,
  canActivate,
  choose,
  choiceCards,
  deck,
  hand,
  kind,
  playFromHand,
  pos,
  restedDon,
  SC2,
  LD2,
  trash,
  VN,
} from './helpers-prest-ind-g1.ts';

const G = 'P-096';
const NAMI_LEADER = LD2.nami; // OP03-040 Nami (Leader)

describe('P-096 Girl', () => {
  it('[On Play] draws 1 card, then trashes 1 card of my choice from the hand', () => {
    const g = pos({ hand: [G, VN.c1], deck: [VN.c2, VN.c3] });
    playFromHand(g, G);
    expect(hand(g)).toHaveLength(2);
    expect(hand(g)).toContain(VN.c2);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'hand', VN.c1)]);
    expect(trash(g)).toEqual([VN.c1]);
    expect(hand(g)).toEqual([VN.c2]);
    expect(deck(g)).toEqual([VN.c3]);
  });

  it('[On Play] may trash the card just drawn', () => {
    const g = pos({ hand: [G, VN.c1], deck: [VN.c2, VN.c3] });
    playFromHand(g, G);
    choose(g, [g.find('p1', 'hand', VN.c2)]);
    expect(trash(g)).toEqual([VN.c2]);
    expect(hand(g)).toEqual([VN.c1]);
  });

  it('[Activate: Main] gives a rested DON!! to my [Nami] Leader', () => {
    const g = pos({
      leader: NAMI_LEADER,
      characters: [G],
      costArea: { active: 5, rested: 2 },
    });
    expect(canActivate(g, at(g, 'p1', 'characters', G))).toBe(true);
    activate(g, at(g, 'p1', 'characters', G));
    if (kind(g) === 'choose') choose(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
    expect(restedDon(g, 'p1')).toBe(1);
  });

  it('[Activate: Main] may give the DON!! to a [Nami] Character instead; other Characters are not offered', () => {
    const g = pos({
      characters: [G, SC2.namiChar, VN.c1],
      costArea: { active: 5, rested: 2 },
    });
    activate(g, at(g, 'p1', 'characters', G));
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g)).toEqual([SC2.namiChar]);
    choose(g, [at(g, 'p1', 'characters', SC2.namiChar)]);
    expect(g.card(at(g, 'p1', 'characters', SC2.namiChar)).don).toBe(1);
    expect(g.card(at(g, 'p1', 'characters', VN.c1)).don).toBe(0);
    expect(restedDon(g, 'p1')).toBe(1);
  });

  it('only a DON!! that is rested is given: active DON!! stay active', () => {
    const g = pos({
      leader: NAMI_LEADER,
      characters: [G],
      costArea: { active: 5, rested: 2 },
    });
    activate(g, at(g, 'p1', 'characters', G));
    if (kind(g) === 'choose') choose(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
    // 5 active DON!! untouched, 1 rested left
    expect(restedDon(g, 'p1')).toBe(1);
  });

  it('[Once Per Turn]: a second activation in the same turn is not offered', () => {
    const g = pos({
      leader: NAMI_LEADER,
      characters: [G],
      costArea: { active: 5, rested: 2 },
    });
    activate(g, at(g, 'p1', 'characters', G));
    if (kind(g) === 'choose') choose(g, [g.leader('p1')]);
    expect(canActivate(g, at(g, 'p1', 'characters', G))).toBe(false);
  });

  it('no card named [Nami] of mine: no DON!! can be given to anything', () => {
    const g = pos({
      characters: [G, VN.c1],
      costArea: { active: 5, rested: 2 },
    });
    if (canActivate(g, at(g, 'p1', 'characters', G))) {
      activate(g, at(g, 'p1', 'characters', G));
    }
    expect(g.card(g.leader('p1')).don).toBe(0);
    expect(g.card(at(g, 'p1', 'characters', VN.c1)).don).toBe(0);
    expect(g.card(at(g, 'p1', 'characters', G)).don).toBe(0);
    expect(restedDon(g, 'p1')).toBe(2);
  });
});
