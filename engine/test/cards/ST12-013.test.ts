/** ST12-013 Zeff. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, option, pick, play, V } from './helpers.ts';
import { attack, drain, mk, zoneIds } from './helpers-st1214g2.ts';

const ID = 'ST12-013';

describe('ST12-013 Zeff', () => {
  it('[On Play]: looks at 3 cards and places them at the top or bottom in any order (all 3 stay in the deck)', () => {
    const g = mk({ hand: [ID], deck: [V.c1, V.c2, V.c3, V.c4, V.c5] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(drain(g)).toBeGreaterThan(0);
    expect(dec(g)?.kind).toBe('main');
    expect([...zoneIds(g, 'p1', 'deck')].sort()).toEqual([V.c1, V.c2, V.c3, V.c4, V.c5].sort());
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('[When Attacking]: reveals the top card and plays it RESTED when it is a Character with a cost of 2', () => {
    const g = mk({ characters: [ID], deck: [V.c2, V.c4, V.c5] });
    attack(g, g.find('p1', 'characters', ID));
    expect(g.eventsOfType('CardRevealed').at(-1)!.card).toBe(V.c2);
    pick(g, [g.zone('p1', 'deck')[0]!.instance]);
    expect(g.card(g.find('p1', 'characters', V.c2)).rested).toBe(true);
    expect(zoneIds(g, 'p1', 'deck')[0]).toBe(V.c4);
  });

  it('[When Attacking]: a card that is not a cost-2 Character is placed at the top or bottom', () => {
    const g = mk({ characters: [ID], deck: [V.c3, V.c4, V.c5] });
    attack(g, g.find('p1', 'characters', ID));
    expectDecision(g, 'choose', 'p1');
    option(g, 'bottom');
    expect(zoneIds(g, 'p1', 'deck').at(-1)).toBe(V.c3);
    expect(zoneIds(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('"up to 1": declining the play places the revealed card (QA-ST12 Q6 wording: the rest is the revealed card)', () => {
    const g = mk({ characters: [ID], deck: [V.c2, V.c4, V.c5] });
    attack(g, g.find('p1', 'characters', ID));
    none(g);
    option(g, 'top');
    expect(zoneIds(g, 'p1', 'deck')[0]).toBe(V.c2);
  });

  it('QA-ST12 Q5 (as ST12-010): a cost-2 Character in the hand cannot be played by the [When Attacking]', () => {
    const g = mk({ characters: [ID], hand: [V.c2], deck: [V.c3, V.c4] });
    attack(g, g.find('p1', 'characters', ID));
    option(g, 'top');
    expect(zoneIds(g, 'p1', 'hand')).toEqual([V.c2]);
  });
});
