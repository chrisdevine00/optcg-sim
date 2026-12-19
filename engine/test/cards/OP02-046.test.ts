/** OP02-046 Diable Jambe Venaison Shoot. */
import { describe, expect, it } from 'vitest';
import { none, play, V } from './helpers.ts';
import { canPick, choose, mk, RED, rested, trigStep } from './helpers-op08g2.ts';

const ID = 'OP02-046';
const EFFECT_CHAR = 'OP02-034'; // has a base effect, cost 2

describe('OP02-046 Diable Jambe Venaison Shoot', () => {
  it("[Main]: K.O.s up to 1 of the opponent's rested Characters with a cost of 4 or less", () => {
    const g = mk(
      RED,
      { hand: [ID] },
      { characters: [rested(V.c3), V.c2, rested(V.c4), rested(V.c5)] },
    );
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true); // cost 4 is allowed
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false); // active
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false); // cost 5
    choose(g, g.find('p2', 'characters', V.c4));
    expect(
      g
        .zone('p2', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([V.c2, V.c3, V.c5].sort());
  });

  it('"up to 1": may K.O. nobody', () => {
    const g = mk(RED, { hand: [ID] }, { characters: [rested(V.c3)] });
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('does not reach your own rested Characters', () => {
    const g = mk(RED, { hand: [ID], characters: [rested(V.c3)] }, { characters: [rested(V.c2)] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
  });

  it('[Trigger]: plays a Character with a cost of 4 or less and no base effect from the hand', () => {
    const g = trigStep(ID, { hand: [V.c4, V.c5, EFFECT_CHAR] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p1', 'hand', V.c4))).toBe(true); // cost 4 is allowed
    expect(canPick(g, g.find('p1', 'hand', V.c5))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', EFFECT_CHAR))).toBe(false);
    choose(g, g.find('p1', 'hand', V.c4));
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([V.c4]);
  });
});
