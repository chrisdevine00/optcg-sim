/**
 * OP03-076 Rob Lucci (Leader, Black, 5000, 5 Life, {CP9}).
 * "[Your Turn] [Once Per Turn] You may trash 2 cards from your hand: When your opponent's
 * Character is K.O.'d, set this Leader as active."
 * Q&A: the 2-card cost is paid when the opponent's Character is K.O.'d; declining does not use up
 * the once-per-turn, so the next K.O. that turn can still be answered.
 * Scenery: P-015 Sunny-Kun (3000) as victims; OP01-012 Sai / OP01-023 Marco / OP02-006 Kingdew
 * (4000 / 5000 / 7000) as my attackers.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  accept,
  act,
  canAttackAny,
  choose,
  decline,
  endBattleP1,
  hand,
  kind,
  myTurn,
  SC,
  side,
  trash,
  offered,
  theirTurn,
} from './helpers-op03-ind-g1.ts';

const LUCCI = 'OP03-076';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side({ card: LUCCI, rested: true } as never, SC.c1, {
      hand: [SC.c1, SC.c2, SC.c3],
      characters: [SC.c3, SC.c4],
      ...p1,
    }),
    side(SC.croc, SC.mohji, {
      characters: [
        { card: SC.c1, rested: true },
        { card: SC.c1, rested: true },
      ],
      ...p2,
    }),
  );
}

/** My Character attacks (and K.O.s) the nth rested opposing Character; the defender does nothing. */
function ko(g: ReturnType<typeof game>, attacker: string, nth: number) {
  act(g, {
    type: 'attack',
    attacker: g.find('p1', 'characters', attacker),
    target: g.find('p2', 'characters', SC.c1, nth),
  });
  endBattleP1(g);
}

describe('OP03-076 Lucci: [Your Turn] [Once Per Turn] trash 2 cards: when the opponent’s Character is K.O.’d, set this Leader active', () => {
  it('happy path: the K.O. offers the effect; paying 2 cards sets the rested Leader active', () => {
    const g = game();
    expect(canAttackAny(g, g.leader('p1'))).toBe(false);
    ko(g, SC.c3, 0);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    choose(g, [g.find('p1', 'hand', SC.c1), g.find('p1', 'hand', SC.c2)]);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(trash(g, 'p1').sort()).toEqual([SC.c1, SC.c2].sort());
    expect(hand(g, 'p1')).toEqual([SC.c3]);
  });

  it('the cost is paid when the K.O. happens (Q&A): the hand is untouched before it', () => {
    const g = game();
    expect(hand(g, 'p1')).toHaveLength(3); // nothing paid in advance
    ko(g, SC.c3, 0);
    expect(g.zone('p2', 'trash')).toHaveLength(1); // the K.O. happened
    expect(trash(g, 'p1')).toEqual([]); // and the cost is still unpaid at the question
    accept(g);
    choose(g, [g.find('p1', 'hand', SC.c1), g.find('p1', 'hand', SC.c2)]);
    expect(trash(g, 'p1')).toHaveLength(2);
  });

  it('declining pays nothing and the Leader stays rested', () => {
    const g = game();
    ko(g, SC.c3, 0);
    decline(g);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(hand(g, 'p1')).toHaveLength(3);
  });

  it('[Once Per Turn]: a second K.O. in the same turn is not offered after using it', () => {
    const g = game();
    ko(g, SC.c3, 0);
    accept(g);
    choose(g, [g.find('p1', 'hand', SC.c1), g.find('p1', 'hand', SC.c2)]);
    ko(g, SC.c4, 0);
    expect(kind(g)).toBe('main');
    expect(hand(g, 'p1')).toEqual([SC.c3]);
  });

  it('Q&A: declining the first K.O. does not use up [Once Per Turn]; the next K.O. offers it again', () => {
    const g = game();
    ko(g, SC.c3, 0);
    decline(g);
    ko(g, SC.c4, 0);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    choose(g, [g.find('p1', 'hand', SC.c1), g.find('p1', 'hand', SC.c2)]);
    expect(g.card(g.leader('p1')).rested).toBe(false);
  });

  it('with fewer than 2 cards in hand the cost cannot be paid and the Leader is not set active', () => {
    const g = game({ hand: [SC.c1] });
    ko(g, SC.c3, 0);
    // the engine may still ask; the effect cannot be used
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      decline(g);
    }
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(hand(g, 'p1')).toEqual([SC.c1]);
  });

  it('[Your Turn]: it is not offered when the opponent’s Character is K.O.’d on the opponent’s own turn', () => {
    const g = theirTurn(
      side({ card: LUCCI, rested: true } as never, SC.c1, {
        hand: [SC.c1, SC.c2, SC.c3],
        characters: [{ card: SC.c1, rested: true }],
      }),
      side(SC.croc, SC.mohji, { characters: [SC.c3] }),
    );
    // p2 attacks my rested Character 3000 with 5000: my Character is K.O.'d, not theirs
    act(g, {
      type: 'attack',
      attacker: g.find('p2', 'characters', SC.c3),
      target: g.find('p1', 'characters', SC.c1),
    });
    for (let i = 0; i < 6 && kind(g) !== 'main'; i++) {
      if (kind(g) === 'block') act(g, { type: 'block', blocker: null });
      else if (kind(g) === 'counter') act(g, { type: 'endCounter' });
      else break;
    }
    expect(kind(g)).not.toBe('optional');
    expect(hand(g, 'p1')).toHaveLength(3);
  });
});
