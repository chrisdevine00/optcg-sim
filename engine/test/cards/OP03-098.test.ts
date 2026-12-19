/** OP03-098 Enies Lobby (Stage, cost 2). */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick } from './helpers.ts';
import {
  activate,
  canPick,
  cardsIn,
  CP_LEADER,
  damageGame,
  mk,
  offeredAb,
  OTHER_LEADER,
  V,
} from './helpers-op03g4.ts';

const ID = 'OP03-098';
const start = (leader: string, stage: string | { card: string; rested: boolean } = ID) =>
  mk({ leader, stage }, { characters: [V.c5, V.c6] });
const cost = (g: ReturnType<typeof start>, card: string) =>
  g.card(g.find('p2', 'characters', card)).cost;

describe('OP03-098 Enies Lobby', () => {
  it('[Activate: Main] rest this Stage: with a "CP" Leader gives up to 1 opponent Character -2 cost this turn', () => {
    const g = start(CP_LEADER);
    const stage = g.find('p1', 'stage', ID);
    expect(offeredAb(g, stage, 'activate')).toBe(true);
    activate(g, stage, 'activate');
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(cost(g, V.c5)).toBe(3);
    expect(cost(g, V.c6)).toBe(6);
    expect(g.card(stage).rested).toBe(true);
  });

  it('the Leader check is an effect condition: with another Leader the Stage is rested and nothing happens', () => {
    const g = start(OTHER_LEADER);
    const stage = g.find('p1', 'stage', ID);
    activate(g, stage, 'activate');
    expect(g.card(stage).rested).toBe(true);
    expectDecision(g, 'main', 'p1');
    expect(cost(g, V.c5)).toBe(5);
  });

  it('"up to 1": may lower nothing; only opponent Characters are candidates', () => {
    const g = mk({ leader: CP_LEADER, stage: ID, characters: [V.c4] }, { characters: [V.c5] });
    activate(g, g.find('p1', 'stage', ID), 'activate');
    expect(canPick(g, g.find('p1', 'characters', V.c4))).toBe(false);
    none(g);
    expect(cost(g, V.c5)).toBe(5);
  });

  it('the cost reduction lasts only this turn, and a rested Stage cannot be activated', () => {
    const g = start(CP_LEADER);
    const stage = g.find('p1', 'stage', ID);
    activate(g, stage, 'activate');
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(offeredAb(g, stage, 'activate')).toBe(false);
    g.act({ type: 'endTurn' });
    expect(cost(g, V.c5)).toBe(5);
  });

  it('[Trigger] plays this card', () => {
    const g = damageGame(ID, { leader: CP_LEADER }, {});
    g.act({ type: 'trigger', activate: true });
    expect(cardsIn(g, 'p1', 'stage')).toEqual([ID]);
  });
});
