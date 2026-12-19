/** OP02-118 Yasakani Sacred Jewel. */
import { describe, expect, it } from 'vitest';
import { accept, decline, endCounter, game, hand, none, pick, PLAIN_BLUE, V } from './helpers.ts';
import { canPick, RED, rested, useCounter } from './helpers-op02g5.ts';

const ID = 'OP02-118';
const STAGE3 = 'OP03-075'; // cost 3
const STAGE5 = 'OP05-040'; // cost 5

/** p2's V.c7 attacks p1's rested V.c3; the counter step is open. */
const counter = (hnd: string[]) => {
  const g = game(
    {
      leader: RED,
      hand: hnd,
      characters: [rested(V.c3), rested(V.c2)],
      costArea: { active: 10, rested: 0 },
    },
    { leader: PLAIN_BLUE, characters: [V.c7] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({
    type: 'attack',
    attacker: g.find('p2', 'characters', V.c7),
    target: g.find('p1', 'characters', V.c3),
  });
  g.act({ type: 'block', blocker: null });
  return g;
};
const alive = (g: ReturnType<typeof counter>, card: string) =>
  g.zone('p1', 'characters').some((c) => c.card === card);

describe('OP02-118 Yasakani Sacred Jewel', () => {
  it('[Counter]: trash 1 card: the selected Character cannot be K.O.d during this battle', () => {
    const g = counter([ID, V.c1]);
    useCounter(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    endCounter(g);
    expect(alive(g, V.c3)).toBe(true);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('the protection is only for the selected Character', () => {
    const g = counter([ID, V.c1]);
    useCounter(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    endCounter(g);
    expect(alive(g, V.c3)).toBe(false);
    expect(alive(g, V.c2)).toBe(true);
  });

  it('the cost may be declined: nothing is trashed and the Character is K.O.d', () => {
    const g = counter([ID, V.c1]);
    useCounter(g, ID);
    decline(g);
    endCounter(g);
    expect(alive(g, V.c3)).toBe(false);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('"up to 1": may select nobody', () => {
    const g = counter([ID, V.c1]);
    useCounter(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    none(g);
    endCounter(g);
    expect(alive(g, V.c3)).toBe(false);
  });

  it('[Trigger]: the Stage with cost 3 is K.O.d, one with cost 5 cannot be chosen', () => {
    const run = (stage: string) => {
      const g = game(
        { leader: RED, life: [ID, V.c1, V.c1] },
        { leader: PLAIN_BLUE, characters: [V.c7], stage },
        { turn: 4, activePlayer: 'p2' },
      );
      g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
      g.act({ type: 'block', blocker: null });
      endCounter(g);
      g.act({ type: 'trigger', activate: true });
      return g;
    };
    const g = run(STAGE3);
    expect(canPick(g, g.find('p2', 'stage', STAGE3))).toBe(true);
    pick(g, [g.find('p2', 'stage', STAGE3)]);
    expect(g.zone('p2', 'stage')).toHaveLength(0);
    const h = run(STAGE5);
    if (h.decider === 'p1' && h.legal().some((a) => a.type === 'pick'))
      expect(canPick(h, h.find('p2', 'stage', STAGE5))).toBe(false);
    expect(h.zone('p2', 'stage')).toHaveLength(1);
  });
});
