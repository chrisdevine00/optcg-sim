/**
 * OP06-098 Thriller Bark (Black Stage, cost 1, {Thriller Bark Pirates}).
 * Text: "[Activate: Main] (1) (You may rest the specified number of DON!! cards in your cost area.) You may rest this
 * Stage: If your Leader has the [Thriller Bark Pirates] type, play up to 1 [Thriller Bark Pirates] type Character card
 * with a cost of 2 or less from your trash rested."
 */
import { describe, expect, it } from 'vitest';
import { act } from '../helpers.ts';
import {
  C,
  LD,
  mine,
  zone,
  n,
  drive,
  abilities,
  offeredIds,
  kind,
  donOf,
} from './helpers-op06-ind-g4.ts';

const STG = 'OP06-098';
// TBP cost<=2 in the trash: Kumacy OP14-102 (cost 1), Victoria Cindry OP06-091 (cost 1, [On Play] trashes 5 with a TBP Leader).

function use(g: ReturnType<typeof mine>, s: Parameters<typeof drive>[2] = {}) {
  const stage = g.find('p1', 'stage', STG);
  const [ability] = abilities(g, stage);
  act(g, { type: 'activate', card: stage, ability: ability! });
  drive(g, 'p1', s);
}

describe('OP06-098 Thriller Bark: rest it and 1 DON!!, play a cheap {Thriller Bark Pirates} Character from the trash rested', () => {
  it('happy path: the Character enters rested, the Stage is rested, 1 DON!! is rested', () => {
    const g = mine({ stage: STG, trash: [C.tbp1] }, {}, LD.tbp);
    use(g, { picks: [[g.find('p1', 'trash', C.tbp1)]] });
    expect(zone(g, 'p1', 'characters')).toEqual([C.tbp1]);
    expect(g.card(g.find('p1', 'characters', C.tbp1)).rested).toBe(true);
    expect(g.card(g.find('p1', 'stage', STG)).rested).toBe(true);
    expect(zone(g, 'p1', 'trash')).toEqual([]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 9, rested: 1 });
  });

  it('only {Thriller Bark Pirates} Characters with cost 2 or less are offered', () => {
    const g = mine(
      { stage: STG, trash: [C.tbp1, C.lola, C.gordon, C.cindry, C.taralan] },
      {},
      LD.tbp,
    );
    const stage = g.find('p1', 'stage', STG);
    act(g, { type: 'activate', card: stage, ability: abilities(g, stage)[0]! });
    // pay the optional / cost parts until the target pick is open
    for (let i = 0; i < 4 && kind(g) === 'optional'; i++)
      act(g, { type: 'optional', accept: true });
    expect(offeredIds(g)).toEqual([C.cindry, C.tbp1, C.taralan].sort());
  });

  it('with a Leader that is not {Thriller Bark Pirates}: the cost is paid but nothing is played', () => {
    const g = mine({ stage: STG, trash: [C.tbp1] }, {}, LD.neutral);
    use(g);
    expect(zone(g, 'p1', 'characters')).toEqual([]);
    expect(zone(g, 'p1', 'trash')).toEqual([C.tbp1]);
    expect(g.card(g.find('p1', 'stage', STG)).rested).toBe(true);
  });

  it('"up to 1": may play nothing', () => {
    const g = mine({ stage: STG, trash: [C.tbp1] }, {}, LD.tbp);
    use(g, { picks: [[]] });
    expect(zone(g, 'p1', 'characters')).toEqual([]);
    expect(zone(g, 'p1', 'trash')).toEqual([C.tbp1]);
  });

  it('once used it is rested: it cannot be activated a second time that turn', () => {
    const g = mine({ stage: STG, trash: [C.tbp1, C.cindry] }, {}, LD.tbp);
    use(g, { picks: [[g.find('p1', 'trash', C.tbp1)]] });
    expect(abilities(g, g.find('p1', 'stage', STG))).toEqual([]);
  });

  it('a rested Stage cannot be activated', () => {
    const g = mine({ stage: { card: STG, rested: true }, trash: [C.tbp1] }, {}, LD.tbp);
    expect(abilities(g, g.find('p1', 'stage', STG))).toEqual([]);
  });

  it('without an active DON!! the (1) cost cannot be paid', () => {
    const g = mine(
      { stage: STG, trash: [C.tbp1], costArea: { active: 0, rested: 10 } },
      {},
      LD.tbp,
    );
    const stage = g.find('p1', 'stage', STG);
    const abs = abilities(g, stage);
    if (abs.length) {
      act(g, { type: 'activate', card: stage, ability: abs[0]! });
      drive(g, 'p1');
    }
    expect(zone(g, 'p1', 'characters')).toEqual([]);
  });

  it('the Character played is a real play: its [On Play] fires (Victoria Cindry trashes 5 from the deck)', () => {
    const g = mine(
      { stage: STG, trash: [C.cindry], deck: [C.c1, C.c2, C.c3, C.c4, C.c5, C.c6] },
      {},
      LD.tbp,
    );
    use(g, { picks: [[g.find('p1', 'trash', C.cindry)]] });
    drive(g, 'p1');
    expect(zone(g, 'p1', 'characters')).toEqual([C.cindry]);
    expect(n(g, 'p1', 'deck')).toBe(1);
    expect(n(g, 'p1', 'trash')).toBe(5);
  });

  it("cards in the opponent's trash are never offered", () => {
    const g = mine({ stage: STG, trash: [] }, { trash: [C.tbp1] }, LD.tbp);
    use(g);
    expect(zone(g, 'p1', 'characters')).toEqual([]);
    expect(zone(g, 'p2', 'trash')).toEqual([C.tbp1]);
  });
});
