/** OP05-089 Saint Mjosgard: [Activate: Main] (1), rest this and 1 of your Characters: add a black Character cost 1 from the trash. */
import { describe, expect, it } from 'vitest';
import { dec, hand, none, pick, V } from './helpers.ts';
import { activate, canPick, mk, offeredAb } from './helpers-a09g1.ts';

const ID = 'OP05-089';
const B1 = 'OP02-097';
const B2 = 'OP03-084';

const start = (chars: (string | { card: string; rested: boolean })[], trashCards = [B1, B2]) =>
  mk(
    { characters: chars as string[], trash: trashCards, costArea: { active: 2, rested: 0 } },
    { characters: [V.c1] },
  );

describe('OP05-089 Saint Mjosgard', () => {
  it('rests itself and another Character, then adds a black Character cost 1 from the trash', () => {
    const g = start([ID, V.c1]);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p1', 'trash', B1)]);
    expect(hand(g, 'p1')).toEqual([B1]);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', V.c1)).rested).toBe(true);
  });

  it('only cost 1 black Characters are candidates', () => {
    const g = start([ID, V.c1]);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(canPick(g, g.find('p1', 'trash', B1))).toBe(true);
    expect(canPick(g, g.find('p1', 'trash', B2))).toBe(false);
  });

  it('"up to 1": the two rests stay paid when nothing is added', () => {
    const g = start([ID, V.c1]);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    none(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.card(g.find('p1', 'characters', V.c1)).rested).toBe(true);
  });

  it('is not offered when it has no other active Character (the Leader is not a candidate)', () => {
    const g = start([ID]);
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
    expect(dec(g)?.kind).toBe('main');
  });

  it('is not offered when the other Character is already rested', () => {
    const g = start([ID, { card: V.c1, rested: true }]);
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });
});
