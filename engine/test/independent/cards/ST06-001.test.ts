/**
 * ST06-001 Sakazuki (Black Leader, 5000, 5 Life, {Navy}).
 * "[Activate: Main] [Once Per Turn] (3) (rest 3 DON!!) You may trash 1 card from your hand: K.O. up to 1
 *  of your opponent's Characters with a cost of 0."
 * A cost-0 Character is made with ST06-008 Hina (-4 cost) on a cost-4 Character, as no printed Character has cost 0.
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  at,
  chars,
  choose,
  chooseNone,
  dons,
  endTurn,
  hand,
  HINA,
  hinaOn,
  kind,
  pos,
  SAKAZUKI,
  trash,
  VN,
  canActivate,
} from './helpers-st0109-ind-g4.ts';

const U = SAKAZUKI;

/** Sakazuki; opponent has Hajrudin (cost 4, made cost 0 by Hina) and Marco (cost 3). */
function game(hand_: string[] = [VN.c2], active = 10) {
  const g = pos(
    { leader: U, hand: [HINA, ...hand_], costArea: { active, rested: 0 } },
    { characters: [VN.c4, VN.c3] },
  );
  hinaOn(g, at(g, 'p2', 'characters', VN.c4));
  return g;
}

describe('ST06-001 Sakazuki', () => {
  it('K.O.s the opponent Character with cost 0, paying 3 DON!! and 1 card from hand', () => {
    const g = game();
    expect(g.card(at(g, 'p2', 'characters', VN.c4)).cost).toBe(0);
    const restedBefore = dons(g, 'p1').rested;
    activate(g, g.leader('p1'));
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    // the K.O. target is the only cost-0 Character; it may already have been picked automatically
    if (kind(g) === 'choose') choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(trash(g, 'p2')).toEqual([VN.c4]);
    expect(trash(g)).toContain(VN.c2);
    expect(hand(g)).toEqual([]);
    expect(dons(g, 'p1').rested - restedBefore).toBe(3);
  });

  it('only Characters with a cost of exactly 0 are offered (Marco, cost 3, is not)', () => {
    const g = game();
    activate(g, g.leader('p1'));
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    expect(kind(g)).toBe('choose');
    const offeredCards = g
      .legal()
      .flatMap((a) =>
        a.type === 'pick' && typeof a.choice === 'string' ? [g.card(a.choice).card] : [],
      );
    expect(offeredCards).toEqual([VN.c4]);
  });

  it('"up to 1": may K.O. nothing, the cost (3 DON!! and the card) is still paid', () => {
    const g = game();
    activate(g, g.leader('p1'));
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(trash(g)).toContain(VN.c2);
    expect(hand(g)).toEqual([]);
  });

  it('[Once Per Turn]: after one use the ability is not offered again', () => {
    const g = game([VN.c2, VN.c1]);
    activate(g, g.leader('p1'));
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    if (kind(g) === 'choose') choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(hand(g)).toEqual([VN.c1]);
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it('once per turn resets: it can be used again on my next turn', () => {
    const g = game([VN.c2, VN.c1]);
    activate(g, g.leader('p1'));
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    if (kind(g) === 'choose') chooseNone(g);
    endTurn(g);
    endTurn(g); // the opponent ends their turn
    expect(canActivate(g, g.leader('p1'))).toBe(true);
  });

  it('cannot be used with an empty hand (nothing to trash)', () => {
    const g = game([]);
    expect(hand(g)).toEqual([]);
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it('cannot be used with fewer than 3 active DON!! (5 DON!!, Hina costs 3, leaves 2)', () => {
    const g = game([VN.c2], 5);
    expect(dons(g, 'p1').active).toBe(2);
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it('with no cost-0 Character on the field nothing is K.O.d', () => {
    const g = pos(
      { leader: U, hand: [VN.c2], costArea: { active: 10, rested: 0 } },
      { characters: [VN.c1, VN.c3] },
    );
    if (abilities(g, g.leader('p1')).length) {
      activate(g, g.leader('p1'));
      choose(g, [at(g, 'p1', 'hand', VN.c2)]);
      if (kind(g) === 'choose') chooseNone(g);
    }
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('only the targeted opponent Character leaves; my own Hina stays', () => {
    const g = game();
    activate(g, g.leader('p1'));
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    if (kind(g) === 'choose') choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    // Hina is mine and has cost 3, still on the field
    expect(chars(g)).toEqual([HINA]);
  });
});
