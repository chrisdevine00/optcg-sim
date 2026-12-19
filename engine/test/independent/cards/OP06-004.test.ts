/**
 * OP06-004 Baron Omatsuri (Red Character, cost 2, 3000, Counter +1000, {FILM}/{Omatsuri Island}).
 * "[On Play] Play up to 1 [Lily Carnation] from your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  activeDon,
  at,
  chars,
  choose,
  chooseNone,
  FILM,
  hand,
  kind,
  NF,
  offered,
  playFromHand,
  pos,
  restedOf,
  run,
  trash,
} from './helpers-op06-ind-g1.ts';

const BARON = 'OP06-004';
const LILY = 'OP06-015';

describe('OP06-004 Baron Omatsuri', () => {
  it('[On Play] plays [Lily Carnation] from hand without paying her cost of 4', () => {
    const g = pos({ hand: [BARON, LILY] });
    playFromHand(g, BARON);
    choose(g, [at(g, 'p1', 'hand', LILY)]);
    expect(chars(g).sort()).toEqual([BARON, LILY].sort());
    expect(hand(g)).toEqual([]);
    expect(activeDon(g, 'p1')).toBe(8);
  });

  it('Lily Carnation enters active (not rested)', () => {
    const g = pos({ hand: [BARON, LILY] });
    playFromHand(g, BARON);
    run(g, { prefer: [LILY] });
    expect(restedOf(g, at(g, 'p1', 'characters', LILY))).toBe(false);
  });

  it('only [Lily Carnation] is offered, not other cards in hand', () => {
    const g = pos({ hand: [BARON, LILY, NF.p3000, FILM.p3000] });
    playFromHand(g, BARON);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([LILY]);
  });

  it('"up to 1": may decline, Lily stays in hand', () => {
    const g = pos({ hand: [BARON, LILY] });
    playFromHand(g, BARON);
    chooseNone(g);
    expect(chars(g)).toEqual([BARON]);
    expect(hand(g)).toEqual([LILY]);
  });

  it('"up to 1": with two [Lily Carnation] in hand only one is played', () => {
    const g = pos({ hand: [BARON, LILY, LILY] });
    playFromHand(g, BARON);
    run(g, { prefer: [LILY] });
    expect(chars(g).filter((c) => c === LILY)).toHaveLength(1);
    expect(hand(g)).toEqual([LILY]);
  });

  it('with no [Lily Carnation] in hand nothing happens', () => {
    const g = pos({ hand: [BARON, NF.p3000] });
    playFromHand(g, BARON);
    run(g);
    expect(chars(g)).toEqual([BARON]);
    expect(hand(g)).toEqual([NF.p3000]);
  });

  it('only from hand: a [Lily Carnation] in the trash or on top of the deck is not played', () => {
    const g = pos({ hand: [BARON], trash: [LILY], deck: [LILY, NF.mohji, NF.mohji] });
    playFromHand(g, BARON);
    run(g);
    expect(chars(g)).toEqual([BARON]);
    expect(trash(g)).toEqual([LILY]);
  });

  it('the Omatsuri cost of 2 is paid, nothing more', () => {
    const g = pos({ hand: [BARON, LILY] });
    playFromHand(g, BARON);
    run(g, { prefer: [LILY] });
    expect(activeDon(g, 'p1')).toBe(8);
  });
});
