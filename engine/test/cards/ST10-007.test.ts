/** ST10-007 Killer. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, pick, V } from './helpers.ts';
import { plantOpponentEffect } from './helpers-rgl-penel.ts';
import {
  attackLeader,
  canPick,
  mk,
  plantOppReturnOnAttack,
  plantReturnDon,
  rested,
  settleDon,
} from './helpers-st1011g1.ts';
import { PLAIN_PURPLE } from './helpers.ts';

const ID = 'ST10-007';
const returnOne = (g: ReturnType<typeof mk>) => {
  g.act({ type: 'activate', card: g.leader('p1'), ability: 'planted' });
  settleDon(g);
};
const board = () => {
  const g = mk({ characters: [ID] }, { characters: [rested(V.c3), V.c2, rested(V.c4)] });
  plantReturnDon(g, PLAIN_PURPLE);
  return g;
};

describe('ST10-007 Killer', () => {
  it('[Your Turn] [Once Per Turn]: when a DON!! is returned to your DON!! deck, K.O. up to 1 rested opponent Character with cost 3 or less', () => {
    const g = board();
    returnOne(g);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    // Active (cost 2) and cost 4 rested are not candidates.
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c3]);
  });

  it('[Once Per Turn]: the second return in the turn K.O.s nothing', () => {
    const g = board();
    returnOne(g);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    returnOne(g);
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it("QA-ST10 Q8: a DON!! returned by an opponent's effect counts", () => {
    const g = mk({ characters: [ID, V.c4] }, { characters: [rested(V.c3)] });
    plantOppReturnOnAttack(g);
    attackLeader(g, g.find('p1', 'characters', V.c4));
    settleDon(g);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });

  it("[Your Turn]: a return on the opponent's turn does nothing", () => {
    const g = mk(
      { characters: [ID], costArea: { active: 3, rested: 0 } },
      { characters: [rested(V.c3)] },
      { turn: 4, activePlayer: 'p2' },
    );
    plantOpponentEffect(g, { returnDon: { n: 1, player: 'opponent' } });
    settleDon(g);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c3]);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  it('"up to 1": may be left empty', () => {
    const g = board();
    returnOne(g);
    g.act({ type: 'done' });
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });
});
