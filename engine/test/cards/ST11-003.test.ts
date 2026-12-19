/** ST11-003 Backlight. */
import { describe, expect, it } from 'vitest';
import { dec, option, pick, play, V } from './helpers.ts';
import { canPick, mk, rested, UTA } from './helpers-st1011g1.ts';

const ID = 'ST11-003';
const two = { costArea: { active: 2, rested: 0 } };
const modes = (g: ReturnType<typeof mk>) => dec(g)!.options!.map((o) => o.id);

describe('ST11-003 Backlight', () => {
  it('[Main] with an [Uta] Leader, mode 1: rest up to 1 opponent Character with cost 5 or less', () => {
    const g = mk({ leader: UTA, hand: [ID], ...two }, { characters: [V.c5, V.c6] });
    play(g, ID);
    option(g, modes(g)[0]!);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.card(g.find('p2', 'characters', V.c5)).rested).toBe(true);
  });

  it('mode 2: K.O. up to 1 rested opponent Character with cost 5 or less', () => {
    const g = mk(
      { leader: UTA, hand: [ID], ...two },
      { characters: [rested(V.c5), V.c3, rested(V.c6)] },
    );
    play(g, ID);
    option(g, modes(g)[1]!);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true);
    // Active, and rested with cost 6: not candidates.
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c5]);
  });

  it('with any other Leader nothing happens', () => {
    const g = mk({ hand: [ID], ...two }, { characters: [V.c3] });
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(false);
  });

  it('"up to 1": the chosen mode may find nothing', () => {
    const g = mk({ leader: UTA, hand: [ID], ...two }, { characters: [V.c3] });
    play(g, ID);
    option(g, modes(g)[1]!);
    if (dec(g)?.kind === 'choose') g.act({ type: 'done' });
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });
});
