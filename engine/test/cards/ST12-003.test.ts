/** ST12-003 Dracule Mihawk. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, play } from './helpers.ts';
import { canPick, mk, MUGGY, SLASH, V, zoneIds } from './helpers-st1214g2.ts';

const ID = 'ST12-003';
const HAND = [ID, MUGGY.c3, SLASH.c2, SLASH.c5, V.c2, ID];

describe('ST12-003 Dracule Mihawk', () => {
  it('[On Play]: with 2 or less Characters, plays a {Muggy Kingdom} or <Slash> Character with a cost of 4 or less from hand, rested', () => {
    const g = mk({ hand: HAND });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'hand', MUGGY.c3))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', SLASH.c2))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', SLASH.c5))).toBe(false); // cost 5
    expect(canPick(g, g.find('p1', 'hand', V.c2))).toBe(false); // neither (Strike)
    expect(canPick(g, g.find('p1', 'hand', ID))).toBe(false); // other than [Dracule Mihawk]
    pick(g, [g.find('p1', 'hand', MUGGY.c3)]);
    const c = g.card(g.find('p1', 'characters', MUGGY.c3));
    expect(c.rested).toBe(true);
  });

  it('a <Slash> Character that is not {Muggy Kingdom} qualifies', () => {
    const g = mk({ hand: HAND });
    play(g, ID);
    pick(g, [g.find('p1', 'hand', SLASH.c2)]);
    expect(zoneIds(g, 'p1', 'characters').sort()).toEqual([ID, SLASH.c2].sort());
  });

  it('"up to 1": may play nothing', () => {
    const g = mk({ hand: HAND });
    play(g, ID);
    none(g);
    expect(zoneIds(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('QA-ST12 Q2: with 3 Characters including Mihawk the effect does not play a card', () => {
    const g = mk({ hand: HAND, characters: [V.c1, V.c2] });
    play(g, ID);
    expect(dec(g)?.kind).not.toBe('choose');
    expect(g.zone('p1', 'characters')).toHaveLength(3);
  });

  it('with 1 other Character (2 in all) the effect still plays a card', () => {
    const g = mk({ hand: HAND, characters: [V.c1] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
  });
});
