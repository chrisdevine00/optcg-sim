/** OP02-042 Yamato. */
import { describe, expect, it } from 'vitest';
import { none, play, V } from './helpers.ts';
import { canPick, choose, kind, mk, rested, RED } from './helpers-op08g2.ts';

const ID = 'OP02-042';
const TOKI = 'OP02-031'; // gains [Blocker] with a [Kouzuki Oden] Character

describe('OP02-042 Yamato', () => {
  it("[On Play]: rests up to 1 of the opponent's Characters with a cost of 6 or less", () => {
    const g = mk(RED, { hand: [ID] }, { characters: [V.c1, V.c6, V.c7] });
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(true); // cost 6 is allowed
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false); // cost 7
    choose(g, g.find('p2', 'characters', V.c6));
    expect(g.card(g.find('p2', 'characters', V.c6)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c1)).rested).toBe(false);
  });

  it('"up to 1": may rest nobody', () => {
    const g = mk(RED, { hand: [ID] }, { characters: [V.c1] });
    play(g, ID);
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c1)).rested).toBe(false);
  });

  it('no prompt without an opposing Character; your own Characters are never chosen', () => {
    const g = mk(RED, { hand: [ID], characters: [V.c1] });
    play(g, ID);
    expect(kind(g)).toBe('main');
  });

  it('an already rested opposing Character stays rested without error', () => {
    const g = mk(RED, { hand: [ID] }, { characters: [rested(V.c2)] });
    play(g, ID);
    if (kind(g) === 'choose') choose(g, g.find('p2', 'characters', V.c2));
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(true);
  });

  it('is treated as [Kouzuki Oden]: a [Kouzuki Toki] gains [Blocker] (QA-OP02 Q30)', () => {
    const g = mk(RED, { characters: [ID, TOKI] });
    expect(g.card(g.find('p1', 'characters', TOKI)).keywords).toContain('Blocker');
  });
});
