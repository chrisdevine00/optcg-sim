/** OP06-098 Thriller Bark. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, V } from './helpers.ts';
import { activate, CERBERUS, LOLA, mk, names, offeredAb, TBP_L } from './helpers-op06g4.ts';
import { PLAIN_BLUE } from './helpers.ts';

const ID = 'OP06-098';
const board = (leader: string, trash: string[] = [CERBERUS, LOLA, V.c1], rested = 0) =>
  mk({ leader, stage: ID, trash, costArea: { active: 3, rested } });

describe('OP06-098 Thriller Bark', () => {
  it('[Activate: Main]: rests 1 DON!! and this Stage, then plays up to 1 {Thriller Bark Pirates} Character with cost 2 or less from the trash rested', () => {
    const g = board(TBP_L);
    const stage = g.find('p1', 'stage', ID);
    activate(g, stage, 'activate');
    // Lola (cost 4) and the non-TBP vanilla are not candidates.
    expect(g.legal().filter((a) => a.type === 'pick')).toHaveLength(1);
    pick(g, [g.find('p1', 'trash', CERBERUS)]);
    const c = g.find('p1', 'characters', CERBERUS);
    expect(g.card(c).rested).toBe(true);
    expect(g.card(stage).rested).toBe(true);
    expect(g.zone('p1', 'trash')).toHaveLength(2);
  });
  it('costs 1 DON!!: not offered with no active DON!!', () => {
    const g = mk({
      leader: TBP_L,
      stage: ID,
      trash: [CERBERUS],
      costArea: { active: 0, rested: 3 },
    });
    expect(offeredAb(g, g.find('p1', 'stage', ID), 'activate')).toBe(false);
  });
  it('is not offered once the Stage is rested', () => {
    const g = mk({
      leader: TBP_L,
      stage: { card: ID, rested: true },
      trash: [CERBERUS],
      costArea: { active: 3, rested: 0 },
    });
    expect(offeredAb(g, g.find('p1', 'stage', ID), 'activate')).toBe(false);
  });
  it('with a Leader of another type the cost is paid and nothing is played', () => {
    const g = board(PLAIN_BLUE);
    const stage = g.find('p1', 'stage', ID);
    activate(g, stage, 'activate');
    expectDecision(g, 'main');
    expect(g.card(stage).rested).toBe(true);
    expect(names(g, 'p1', 'characters')).toEqual([]);
  });
  it('"up to 1": may play nothing', () => {
    const g = board(TBP_L);
    activate(g, g.find('p1', 'stage', ID), 'activate');
    none(g);
    expect(names(g, 'p1', 'characters')).toEqual([]);
  });
});
