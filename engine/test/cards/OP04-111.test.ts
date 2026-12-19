/** OP04-111 Hera. QA-OP04 Q58 (two Heras may trash each other); [Olin] counts as [Charlotte Linlin]. */
import { describe, expect, it } from 'vitest';
import { none, pick, V } from './helpers.ts';
import { activate, canPick, mk, offeredAb, rested } from './helpers-a09g1.ts';
import { cardsOf, trigGame } from './helpers-a10g4.ts';

const ID = 'OP04-111';
const HOMIES = 'OP04-113'; // Rabiyan
const OLIN = 'OP04-099'; // also named [Charlotte Linlin]

describe('OP04-111 Hera', () => {
  it('trashes another {Homies} Character and rests itself: sets [Olin] (a [Charlotte Linlin]) as active', () => {
    const g = mk({ characters: [ID, HOMIES, HOMIES, rested(OLIN), rested(V.c1)] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    pick(g, [g.find('p1', 'characters', HOMIES, 1)]);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'characters', OLIN)]);
    expect(g.card(g.find('p1', 'characters', OLIN)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', V.c1)).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(cardsOf(g, 'p1', 'trash')).toEqual([HOMIES]);
    expect(cardsOf(g, 'p1', 'characters').filter((c) => c === HOMIES)).toHaveLength(1);
  });

  it('QA-OP04 Q58: with two Heras, one may trash the other', () => {
    const g = mk({ characters: [ID, ID, rested(OLIN)] });
    activate(g, g.find('p1', 'characters', ID, 0), 'activate');
    // the other Hera is the only candidate, so it is trashed without a pick
    pick(g, [g.find('p1', 'characters', OLIN)]);
    expect(cardsOf(g, 'p1', 'characters').filter((c) => c === ID)).toHaveLength(1);
    expect(g.card(g.find('p1', 'characters', OLIN)).rested).toBe(false);
  });

  it('cannot trash itself: alone (a {Homies} itself) it is not offered', () => {
    const g = mk({ characters: [ID, rested(OLIN)] });
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });

  it('not offered while Hera is rested', () => {
    const g = mk({ characters: [rested(ID), HOMIES, rested(OLIN)] });
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(false);
  });

  it('"up to 1": may set nothing, and [Trigger] plays this card', () => {
    const g = mk({ characters: [ID, HOMIES, rested(OLIN)] });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    none(g);
    expect(g.card(g.find('p1', 'characters', OLIN)).rested).toBe(true);
    const t = trigGame(ID);
    t.act({ type: 'trigger', activate: true });
    expect(cardsOf(t, 'p1', 'characters')).toEqual([ID]);
  });
});
