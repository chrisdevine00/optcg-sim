/** P-091 Shirahoshi. */
import { describe, expect, it } from 'vitest';
import { none, pick, play, V } from './helpers.ts';
import { activate, canPick, FMI5, FMI6, mk, NEPT6, offeredAb } from './helpers-prestg2.ts';

const ID = 'P-091';

describe('P-091 Shirahoshi', () => {
  it('[On Play]: plays a {Neptunian} or {Fish-Man Island} Character with a cost of 5 or less from hand', () => {
    const g = mk({ hand: [ID, FMI5, FMI6, NEPT6, V.c3] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'hand', FMI5))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', FMI6))).toBe(false); // cost 6
    expect(canPick(g, g.find('p1', 'hand', NEPT6))).toBe(false); // cost 6
    expect(canPick(g, g.find('p1', 'hand', V.c3))).toBe(false); // other type
    pick(g, [g.find('p1', 'hand', FMI5)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID, FMI5]);
  });

  it('[On Play] "up to 1": may play nothing', () => {
    const g = mk({ hand: [ID, FMI5] });
    play(g, ID);
    none(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('[Activate: Main] You may rest this Character: a {Neptunian} Character gains [Rush: Character] this turn', () => {
    const g = mk({ characters: [ID, NEPT6] });
    const me = g.find('p1', 'characters', ID);
    activate(g, me, 'rush');
    expect(g.card(me).rested).toBe(true);
    pick(g, [g.find('p1', 'characters', NEPT6)]);
    expect(g.card(g.find('p1', 'characters', NEPT6)).keywords).toContain('Rush: Character');
  });

  it('only a {Neptunian} Character can be picked (not Shirahoshi, who is {Merfolk})', () => {
    const g = mk({ characters: [ID, NEPT6, V.c3] });
    activate(g, g.find('p1', 'characters', ID), 'rush');
    expect(canPick(g, g.find('p1', 'characters', NEPT6))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(false);
  });

  it('cannot be activated while rested (the cost)', () => {
    const g = mk({ characters: [{ card: ID, rested: true }, NEPT6] });
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'rush')).toBe(false);
  });

  it('the grant ends with the turn', () => {
    const g = mk({ characters: [ID, NEPT6] });
    activate(g, g.find('p1', 'characters', ID), 'rush');
    pick(g, [g.find('p1', 'characters', NEPT6)]);
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p1', 'characters', NEPT6)).keywords).not.toContain('Rush: Character');
  });
});
