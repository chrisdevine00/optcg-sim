/** ST02-017 Straw Sword. */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../src/testing.ts';
import {
  canPick,
  dec,
  hand,
  mk,
  none,
  pick,
  play,
  rested,
  SUPERNOVA_VANILLA,
  trigG,
  V,
} from './helpers-st0109g2.ts';

const ID = 'ST02-017';

describe('ST02-017 Straw Sword', () => {
  it("[Main]: rests up to 1 of the opponent's Characters", () => {
    const g = mk({ hand: [ID] }, { characters: [V.c2, V.c3] });
    play(g, ID);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(false);
  });

  it('Q37: an already rested Character may be chosen, nothing happens', () => {
    const g = mk({ hand: [ID] }, { characters: [rested(V.c2)] });
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(true);
    expect(dec(g)?.kind).toBe('main');
  });

  it('"up to 1": may rest nothing', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c2] });
    play(g, ID);
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(false);
  });

  it('[Trigger]: plays a {Supernovas} Character with a cost of 2 or less from your hand (Q38: no Event)', () => {
    const g = trigG(ID, { hand: [SUPERNOVA_VANILLA, V.c1, 'ST02-005', 'ST02-015'] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p1', 'hand', SUPERNOVA_VANILLA))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false); // not {Supernovas}
    expect(canPick(g, g.find('p1', 'hand', 'ST02-005'))).toBe(false); // cost 3
    expect(canPick(g, g.find('p1', 'hand', 'ST02-015'))).toBe(false); // Q38: no Event
    pick(g, [g.find('p1', 'hand', SUPERNOVA_VANILLA)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([SUPERNOVA_VANILLA]);
    expect(hand(g, 'p1')).not.toContain(SUPERNOVA_VANILLA);
  });

  it("Q39: the played card's [On Play] activates", () => {
    const g = trigG(ID, { hand: [SUPERNOVA_VANILLA], deck: [V.c2, V.c3] });
    g.state = withAbilities(g.state, SUPERNOVA_VANILLA, [
      { id: 'op', kind: 'auto', when: ['onPlay'], effect: [{ do: { draw: 1 } }] } as Ability,
    ]);
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', SUPERNOVA_VANILLA)]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });
});
