/** OP03-073 Hull Dismantler Slash (Event, cost 1). */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, expectDecision, none, payDon, pick, play } from './helpers.ts';
import {
  canPick,
  damageGame,
  gone,
  mk,
  OTHER_LEADER,
  V,
  WS_LEADER,
} from './helpers-op03g4.ts';

const ID = 'OP03-073';
const start = (leader: string, active = 5) =>
  mk({ leader, hand: [ID], costArea: { active, rested: 0 } }, { characters: [V.c1, V.c2, V.c3] });

describe('OP03-073 Hull Dismantler Slash', () => {
  it('[Main] DON!! -1: with a {Water Seven} Leader K.O.s up to 1 opponent Character with a cost of 2 or less', () => {
    const g = start(WS_LEADER);
    const before = don(g, 'p1').deck;
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true); // cost 2: the boundary
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(gone(g, V.c2)).toBe(true);
    expect(gone(g, V.c3)).toBe(false);
    expect(don(g, 'p1').deck).toBe(before + 1);
  });

  it('the Leader check is an effect condition: with another Leader the DON!! is paid and nothing is K.O.\'d', () => {
    const g = start(OTHER_LEADER);
    const before = don(g, 'p1').deck;
    play(g, ID);
    accept(g);
    payDon(g);
    expectDecision(g, 'main', 'p1');
    expect(don(g, 'p1').deck).toBe(before + 1);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('declining pays no DON!! and K.O.s nothing; "up to 1" may K.O. none', () => {
    const g = start(WS_LEADER);
    const before = don(g, 'p1').deck;
    play(g, ID);
    decline(g);
    expect(don(g, 'p1').deck).toBe(before);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    const h = start(WS_LEADER);
    play(h, ID);
    accept(h);
    payDon(h);
    none(h);
    expect(h.zone('p2', 'characters')).toHaveLength(3);
  });

  it('[Trigger] activates the [Main]: with a {Water Seven} Leader and a DON!! to return it K.O.s', () => {
    const g = damageGame(
      ID,
      { leader: WS_LEADER, costArea: { active: 2, rested: 0 } },
      { characters: [V.c2] },
    );
    g.act({ type: 'trigger', activate: true });
    accept(g);
    payDon(g);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(gone(g, V.c2)).toBe(true);
    expect(gone(g, V.c7)).toBe(false);
  });

  it('[Trigger] with no DON!! on the field the [Main] cannot be paid and K.O.s nothing', () => {
    const g = damageGame(ID, { leader: WS_LEADER }, { characters: [V.c2] });
    g.act({ type: 'trigger', activate: true });
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    expect(gone(g, V.c2)).toBe(false);
  });
});
