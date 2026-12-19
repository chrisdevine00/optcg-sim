/**
 * OP06-024 Ikaros Much (Green Character, cost 5, 6000, Counter +1000, {Fish-Man}/{New Fish-Man Pirates}).
 * "[On Play] If your Leader has the [New Fish-Man Pirates] type, play up to 1 [Fish-Man] type Character
 * card with a cost of 4 or less from your hand. Then, add 1 card from the top of your Life cards to
 * your hand."
 * QA-OP06: with a [New Fish-Man Pirates] Leader you still add 1 Life card to hand if you play no Character.
 */
import { describe, expect, it } from 'vitest';
import {
  activeDon,
  at,
  chars,
  choose,
  chooseNone,
  hand,
  kind,
  LEADER,
  lifeCount,
  NF,
  offered,
  playFromHand,
  pos,
  run,
  TY,
} from './helpers-op06-ind-g1.ts';

const IKAROS = 'OP06-024';
const LIFE_TOP = NF.p3000;

function game(
  handCards: string[],
  leader: string = LEADER.hody,
  life = [LIFE_TOP, NF.mohji, NF.mohji],
) {
  return pos({ leader, hand: [IKAROS, ...handCards], life });
}

describe('OP06-024 Ikaros Much', () => {
  it('with a New Fish-Man Pirates Leader: plays a Fish-Man Character from hand, then adds the top Life card to hand', () => {
    const g = game([TY.fish3]);
    playFromHand(g, IKAROS);
    choose(g, [at(g, 'p1', 'hand', TY.fish3)]);
    run(g);
    expect(chars(g).sort()).toEqual([IKAROS, TY.fish3].sort());
    expect(lifeCount(g)).toBe(2);
    expect(hand(g)).toEqual([LIFE_TOP]);
  });

  it('only Fish-Man Characters with cost 4 or less are offered: cost 3 and 4 yes; cost 5, non-Fish-Man no', () => {
    const g = game([TY.fish3, TY.fish4, TY.fish5, NF.p3000, TY.merfolk3]);
    playFromHand(g, IKAROS);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([TY.fish3, TY.fish4].sort());
  });

  it("the played Fish-Man costs nothing: only Ikaros' 5 DON!! are spent", () => {
    const g = game([TY.fish4]);
    playFromHand(g, IKAROS);
    run(g, { prefer: [TY.fish4] });
    expect(activeDon(g, 'p1')).toBe(5);
  });

  it('QA-OP06: declining to play any Character still adds 1 Life card to hand', () => {
    const g = game([TY.fish3]);
    playFromHand(g, IKAROS);
    chooseNone(g);
    run(g);
    expect(chars(g)).toEqual([IKAROS]);
    expect(lifeCount(g)).toBe(2);
    expect(hand(g).sort()).toEqual([LIFE_TOP, TY.fish3].sort());
  });

  it('QA-OP06: with no Fish-Man Character in hand it still adds 1 Life card', () => {
    const g = game([NF.p4000]);
    playFromHand(g, IKAROS);
    run(g);
    expect(lifeCount(g)).toBe(2);
    expect(hand(g).sort()).toEqual([LIFE_TOP, NF.p4000].sort());
  });

  it('"up to 1": with two eligible Fish-Man Characters only one is played', () => {
    const g = game([TY.fish3, TY.fish4]);
    playFromHand(g, IKAROS);
    choose(g, [at(g, 'p1', 'hand', TY.fish3)]);
    run(g);
    expect(chars(g).sort()).toEqual([IKAROS, TY.fish3].sort());
    expect(hand(g).sort()).toEqual([LIFE_TOP, TY.fish4].sort());
  });

  it('Leader without the New Fish-Man Pirates type (Kid): nothing is played and no Life card is added', () => {
    const g = game([TY.fish3], LEADER.kid);
    playFromHand(g, IKAROS);
    run(g);
    expect(chars(g)).toEqual([IKAROS]);
    expect(lifeCount(g)).toBe(3);
    expect(hand(g)).toEqual([TY.fish3]);
  });

  it('exactly 1 Life card is added, not more', () => {
    const g = game([]);
    playFromHand(g, IKAROS);
    run(g);
    expect(lifeCount(g)).toBe(2);
    expect(hand(g)).toEqual([LIFE_TOP]);
  });

  it('with 0 Life cards nothing is added, and the Fish-Man Character is still played', () => {
    const g = game([TY.fish3], LEADER.hody, []);
    playFromHand(g, IKAROS);
    run(g, { prefer: [TY.fish3] });
    expect(chars(g).sort()).toEqual([IKAROS, TY.fish3].sort());
    expect(lifeCount(g)).toBe(0);
    expect(hand(g)).toEqual([]);
  });
});
