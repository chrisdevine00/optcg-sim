/** OP04-004 Karoo. */
import { describe, expect, it } from 'vitest';
import { dec, don, expectDecision, giveMostEach, pick, V } from './helpers.ts';
import { activate, mk, offeredAb, rested } from './helpers-a09g1.ts';

const ID = 'OP04-004';
const AB = 'activate';
const ALA = 'OP04-007'; // {Alabasta} Character
const given = (g: ReturnType<typeof mk>, card: string, nth = 0) =>
  g.card(g.find('p1', 'characters', card, nth)).don;

describe('OP04-004 Karoo', () => {
  it('[Activate: Main]: rests Karoo and gives up to 1 rested DON!! to each of your {Alabasta} Characters (Karoo included)', () => {
    const g = mk({
      leader: 'OP04-001',
      characters: [ID, ALA, V.c3],
      costArea: { active: 4, rested: 3 },
    });
    activate(g, g.find('p1', 'characters', ID), AB);
    giveMostEach(g);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(given(g, ID)).toBe(1);
    expect(given(g, ALA)).toBe(1);
    expect(given(g, V.c3)).toBe(0); // not {Alabasta}
    expect(g.card(g.leader('p1')).don).toBe(0); // R5: an {Alabasta} Leader gets none
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 1, given: 2 });
  });

  it('QA-OP04 Q3: with fewer rested DON!! than targets, the player picks which Characters get one', () => {
    const g = mk({ characters: [ID, ALA, ALA], costArea: { active: 4, rested: 2 } });
    activate(g, g.find('p1', 'characters', ID), AB);
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.max).toBe(2);
    pick(g, [g.find('p1', 'characters', ID), g.find('p1', 'characters', ALA, 1)]);
    giveMostEach(g);
    expect(given(g, ID)).toBe(1);
    expect(given(g, ALA, 0)).toBe(0);
    expect(given(g, ALA, 1)).toBe(1);
    expect(don(g, 'p1')).toMatchObject({ rested: 0, given: 2 });
  });

  it('"up to 1" each: any Character may be given none', () => {
    const g = mk({ characters: [ID, ALA], costArea: { active: 4, rested: 3 } });
    activate(g, g.find('p1', 'characters', ID), AB);
    const first = dec(g)!;
    expect(first.kind).toBe('choose');
    g.act({ type: 'pick', choice: { option: '0' } });
    g.act({ type: 'pick', choice: { option: '0' } });
    expect(given(g, ID) + given(g, ALA)).toBe(0);
    expect(don(g, 'p1').rested).toBe(3);
  });

  it('QA-OP04 Q4: only rested DON!! in the cost area, never one already given to a Character', () => {
    const g = mk({ characters: [ID, { card: ALA, don: 1 }], costArea: { active: 4, rested: 0 } });
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(dec(g)?.kind).toBe('main'); // nothing to give, no prompt
    expect(given(g, ALA)).toBe(1);
    expect(given(g, ID)).toBe(0);
  });

  it('cannot be activated while rested', () => {
    const g = mk({ characters: [rested(ID), ALA], costArea: { active: 4, rested: 2 } });
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });
});
