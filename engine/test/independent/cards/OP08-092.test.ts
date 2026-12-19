/**
 * OP08-092 Page One (Black Character, cost 5, 5000, Counter +1000).
 * "[On Play] Play up to 1 [Ulti] with a cost of 4 or less from your trash."
 * Scenery (vanilla): ST09-003 Ulti (cost 4), OP08-078 Ulti (cost 4), EB03-039 Ulti (cost 6, has an
 * [On Play]), OP17-060 Ulti & Page One (cost 6, a different name), OP02-060 Mohji (cost 1).
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  chars,
  choose,
  drive,
  kind,
  mine,
  offeredCards,
  sorted,
  trash,
  V,
} from './helpers-op08-ind-g4.ts';

const PAGE = 'OP08-092';
const ULTI_Y = 'ST09-003';
const ULTI_B = 'OP08-078';
const ULTI_6 = 'EB03-039';

function game(trashCards: string[]) {
  const g = mine({ hand: [PAGE], trash: trashCards });
  play(g, g.find('p1', 'hand', PAGE));
  return g;
}

describe('OP08-092 Page One: [On Play] play up to 1 [Ulti] with cost 4 or less from the trash', () => {
  it('offers the Ulti with cost 4 or less, not the cost 6 Ulti, not other names', () => {
    const g = game([ULTI_Y, ULTI_B, ULTI_6, 'OP17-060', V.c1]);
    expect(offeredCards(g)).toEqual(sorted([ULTI_Y, ULTI_B]));
  });

  it('plays the chosen Ulti from the trash, active', () => {
    const g = game([ULTI_Y, ULTI_B]);
    choose(g, [g.find('p1', 'trash', ULTI_B)]);
    expect(chars(g).sort()).toEqual(sorted([PAGE, ULTI_B]));
    expect(trash(g)).toEqual([ULTI_Y]);
    expect(g.card(g.find('p1', 'characters', ULTI_B)).rested).toBe(false);
  });

  it('cost 4 is the boundary and is allowed', () => {
    const g = game([ULTI_Y]);
    expect(offeredCards(g)).toEqual([ULTI_Y]);
  });

  it('only a cost 6 Ulti in the trash: nothing to play', () => {
    const g = game([ULTI_6]);
    expect(kind(g)).toBe('main');
    expect(chars(g)).toEqual([PAGE]);
    expect(trash(g)).toEqual([ULTI_6]);
  });

  it('a differently named card containing "Ulti" is not an [Ulti]', () => {
    const g = game(['OP17-060']);
    expect(kind(g)).toBe('main');
    expect(chars(g)).toEqual([PAGE]);
  });

  it('"up to 1": may play nothing', () => {
    const g = game([ULTI_Y]);
    drive(g, 'p1');
    expect(chars(g)).toEqual([PAGE]);
    expect(trash(g)).toEqual([ULTI_Y]);
  });

  it('an empty trash: the effect does nothing', () => {
    const g = game([]);
    expect(kind(g)).toBe('main');
    expect(chars(g)).toEqual([PAGE]);
  });

  it('only one Ulti is played, the other stays in the trash', () => {
    const g = game([ULTI_Y, ULTI_B]);
    drive(g, 'p1', { want: [g.find('p1', 'trash', ULTI_Y), g.find('p1', 'trash', ULTI_B)] });
    expect(chars(g)).toHaveLength(2);
    expect(trash(g)).toHaveLength(1);
  });
});
