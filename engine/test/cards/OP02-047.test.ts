/** OP02-047 Paradise Totsuka. */
import { describe, expect, it } from 'vitest';
import { none, play, V } from './helpers.ts';
import { canPick, choose, mk, RED, rested, trigStep } from './helpers-op08g2.ts';

const ID = 'OP02-047';

describe('OP02-047 Paradise Totsuka', () => {
  it("[Main]: rests up to 1 of the opponent's Characters with a cost of 4 or less", () => {
    const g = mk(RED, { hand: [ID] }, { characters: [V.c4, V.c5, rested(V.c2)] });
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true); // cost 4 is allowed
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    choose(g, g.find('p2', 'characters', V.c4));
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c5)).rested).toBe(false);
  });

  it('"up to 1": may rest nobody; your own Characters are not candidates', () => {
    const g = mk(RED, { hand: [ID], characters: [V.c1] }, { characters: [V.c3] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(false);
  });

  it('[Trigger]: K.O.s up to 1 rested opposing Character with a cost of 3 or less', () => {
    const g = trigStep(ID, {}, [rested(V.c3), rested(V.c4), V.c2]);
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true); // cost 3 is allowed
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false); // cost 4
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false); // active
    choose(g, g.find('p2', 'characters', V.c3));
    expect(
      g
        .zone('p2', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([V.c7, V.c4, V.c2].sort());
  });

  it('[Trigger]: with no rested Character in range nothing is chosen', () => {
    const g = trigStep(ID, {}, [V.c2]);
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
