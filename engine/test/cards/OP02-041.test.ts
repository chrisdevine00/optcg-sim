/** OP02-041 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { none, play, V } from './helpers.ts';
import { canPick, choose, mk, RED } from './helpers-op08g2.ts';

const ID = 'OP02-041';
const FILM2 = 'OP02-034'; // {FILM}/{Straw Hat Crew}, cost 2
const SHC3 = 'OP07-104'; // {Straw Hat Crew} only, cost 3
const SHC4 = 'OP07-107'; // {Straw Hat Crew} only, cost 4
const SHC5 = 'OP02-039'; // {FILM}/{Straw Hat Crew}, cost 5
const FILM_EVENT = 'OP02-046'; // {FILM}/{Straw Hat Crew} Event, cost 2

describe('OP02-041 Monkey.D.Luffy', () => {
  it('[On Play]: plays a {FILM} or {Straw Hat Crew} Character with a cost of 4 or less from the hand', () => {
    const g = mk(RED, { hand: [ID, FILM2, SHC3, SHC4, SHC5, V.c1, FILM_EVENT] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'hand', FILM2))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', SHC3))).toBe(true); // {Straw Hat Crew} without {FILM}
    expect(canPick(g, g.find('p1', 'hand', SHC4))).toBe(true); // cost 4 is allowed
    expect(canPick(g, g.find('p1', 'hand', SHC5))).toBe(false); // cost 5
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false); // other type
    expect(canPick(g, g.find('p1', 'hand', FILM_EVENT))).toBe(false); // not a Character
    choose(g, g.find('p1', 'hand', SHC4));
    expect(
      g
        .zone('p1', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual([ID, SHC4].sort());
  });

  it('"up to 1": may play nothing', () => {
    const g = mk(RED, { hand: [ID, FILM2] });
    play(g, ID);
    none(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('with no matching card in the hand nothing can be played (the pick is asked, and offers no card)', () => {
    const g = mk(RED, { hand: [ID, V.c1, FILM_EVENT] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', FILM_EVENT))).toBe(false);
    none(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });
});

describe('OP02-041 Monkey.D.Luffy [Blocker]', () => {
  it('has [Blocker]', () => {
    const g = mk(RED, { characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });
});
