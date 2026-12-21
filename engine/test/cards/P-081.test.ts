/** P-081 Dracule Mihawk. */
import { describe, expect, it } from 'vitest';
import { BLUE, expectDecision, game, hand, none, pick, PLAIN_BLUE, PLAIN_PURPLE } from './helpers.ts';
import { activate, canPick, offeredAb } from './helpers-w3s.ts';

const ID = 'P-081';
const AB = 'activate';
const CG5 = 'OP12-055'; // blue {Cross Guild}, cost 5, vanilla
const CG5B = 'OP09-055'; // blue {Former Baroque Works}{Cross Guild}, cost 5, vanilla
const CG6 = 'OP12-049'; // blue {Cross Guild}, cost 6, vanilla
const mk = (chars: string[], handCards: string[] = [CG5]) =>
  game(
    { leader: PLAIN_PURPLE, characters: chars, hand: handCards },
    { leader: PLAIN_BLUE },
  );
const chars = (g: ReturnType<typeof mk>) => g.zone('p1', 'characters').map((c) => c.card);

describe('P-081 Dracule Mihawk', () => {
  it('[Activate: Main] return this Character to hand: with 3 blue {Cross Guild} Characters, plays a cost-5 {Cross Guild} from hand', () => {
    const g = mk([ID, CG5, CG5B, CG6]);
    activate(g, g.find('p1', 'characters', ID), AB);
    pick(g, [g.find('p1', 'hand', CG5)]);
    expect(chars(g)).toEqual([CG5, CG5B, CG6, CG5]);
    expect(hand(g, 'p1')).toEqual([ID]);
    expectDecision(g, 'main', 'p1');
  });

  it('reading R2: the count is read after the cost, so this Mihawk no longer counts (2 others: nothing is played)', () => {
    const g = mk([ID, CG5, CG5B]);
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(true);
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(chars(g)).toEqual([CG5, CG5B]);
    expect(hand(g, 'p1').sort()).toEqual([CG5, ID].sort());
    expectDecision(g, 'main', 'p1');
  });

  it('the Characters counted must be blue and {Cross Guild}', () => {
    const g = mk([ID, CG5, CG5B, BLUE]);
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(chars(g)).toEqual([CG5, CG5B, BLUE]);
    expect(hand(g, 'p1')).toContain(CG5);
  });

  it('only a {Cross Guild} Character with a cost of exactly 5 can be played; "up to 1" may play none', () => {
    const g = mk([ID, CG5, CG5B, CG6], [CG6, BLUE, CG5]);
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(canPick(g, g.find('p1', 'hand', CG5))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', CG6))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', BLUE))).toBe(false);
    none(g);
    expect(chars(g)).toEqual([CG5, CG5B, CG6]);
  });

  it('the cost is paid even when the condition fails, and it is not an [Opponent]-gated ability: P-081 is in hand afterwards', () => {
    const g = mk([ID], []);
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(chars(g)).toEqual([]);
    expect(hand(g, 'p1')).toEqual([ID]);
  });
});
