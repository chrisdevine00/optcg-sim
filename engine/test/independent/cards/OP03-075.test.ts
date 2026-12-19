/**
 * OP03-075 Galley-La Company (Purple Stage, cost 3, {Galley-La Company}{Water Seven}).
 * "[Activate:Main] You may rest this Stage: If your Leader is [Iceburg], add up to 1 DON!! card from
 * your DON!! deck and rest it."
 * Leaders: OP03-058 Iceburg; OP18-021 Franky ({Water Seven}, not Iceburg).
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import { activate, canActivate, donOf, drive, kind, LD3, mine } from './helpers-op03-ind-g4.ts';

const STAGE = 'OP03-075';

function game(leader: string = LD3.iceburg, p1: object = {}) {
  return mine({ stage: STAGE, costArea: { active: 5, rested: 0 }, ...p1 }, {}, leader);
}
const stageOf = (g: ReturnType<typeof game>) => g.card(g.find('p1', 'stage', STAGE));

describe('OP03-075 Galley-La Company: [Activate:Main] rest this Stage: Iceburg adds 1 rested DON!!', () => {
  it('with [Iceburg] as Leader: the Stage rests and 1 DON!! is added from the DON!! deck, rested', () => {
    const g = game();
    const before = donOf(g, 'p1');
    activate(g, g.find('p1', 'stage', STAGE));
    drive(g, 'p1');
    expect(stageOf(g).rested).toBe(true);
    const after = donOf(g, 'p1');
    expect(after.deck).toBe(before.deck - 1);
    expect(after.rested).toBe(before.rested + 1);
    expect(after.active).toBe(before.active);
  });

  it('the Stage can be played from hand and used at once (Stages have no summoning sickness)', () => {
    const g = mine({ hand: [STAGE] }, {}, LD3.iceburg);
    play(g, g.find('p1', 'hand', STAGE));
    expect(canActivate(g, g.find('p1', 'stage', STAGE))).toBe(true);
  });

  it('a Leader that is not [Iceburg] (Franky): the Stage is rested as the cost but no DON!! is added', () => {
    const g = game(LD3.franky);
    const before = donOf(g, 'p1');
    activate(g, g.find('p1', 'stage', STAGE));
    drive(g, 'p1');
    expect(stageOf(g).rested).toBe(true);
    expect(donOf(g, 'p1')).toEqual(before);
  });

  it('an unrelated Leader (Kaido): no DON!! is added', () => {
    const g = game(LD3.kaido);
    const before = donOf(g, 'p1');
    activate(g, g.find('p1', 'stage', STAGE));
    drive(g, 'p1');
    expect(donOf(g, 'p1')).toEqual(before);
  });

  it('a rested Stage cannot be activated again', () => {
    const g = mine({ stage: { card: STAGE, rested: true } }, {}, LD3.iceburg);
    expect(canActivate(g, g.find('p1', 'stage', STAGE))).toBe(false);
  });

  it('it cannot be used twice in a turn (resting is the cost)', () => {
    const g = game();
    activate(g, g.find('p1', 'stage', STAGE));
    drive(g, 'p1');
    expect(kind(g)).toBe('main');
    expect(canActivate(g, g.find('p1', 'stage', STAGE))).toBe(false);
  });

  it('with an empty DON!! deck nothing is added', () => {
    const g = mine({ stage: STAGE, costArea: { active: 10, rested: 0 } }, {}, LD3.iceburg);
    activate(g, g.find('p1', 'stage', STAGE));
    drive(g, 'p1');
    expect(donOf(g, 'p1')).toMatchObject({ active: 10, rested: 0, deck: 0 });
  });

  it('the added DON!! is rested, so it cannot pay for a card this turn', () => {
    const g = game(LD3.iceburg, { costArea: { active: 0, rested: 0 }, hand: [V3] });
    activate(g, g.find('p1', 'stage', STAGE));
    drive(g, 'p1');
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 1 });
  });
});
const V3 = 'OP02-060';
