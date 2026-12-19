/** OP01-009 Carrot. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, game, PLAIN_BLUE, V } from './helpers.ts';
import { finishBattle, p2Attacks } from './helpers-a09g1.ts';

const ID = 'OP01-009';
const hit = (life: string[]) => {
  const g = p2Attacks({ leader: 'ST01-001', life }, V.c4);
  if (dec(g)?.kind === 'block') g.act({ type: 'block', blocker: null });
  if (dec(g)?.kind === 'counter') g.act({ type: 'endCounter' });
  return g;
};

describe('OP01-009 Carrot', () => {
  it('[Trigger]: play this card', () => {
    const g = hit([ID, V.c1]);
    expectDecision(g, 'trigger', 'p1');
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(g.zone('p1', 'life')).toHaveLength(1);
  });

  it('the [Trigger] may be declined: the card goes to hand', () => {
    const g = hit([ID, V.c1]);
    g.act({ type: 'trigger', activate: false });
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([ID]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('with no effect text: playing it from hand does nothing extra', () => {
    const g = game(
      { leader: 'ST01-001', hand: [ID], costArea: { active: 2, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    g.act({ type: 'playCard', card: g.find('p1', 'hand', ID) });
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  it('played by the [Trigger] it is a normal Character (can block)', () => {
    const g = hit([ID, V.c1]);
    g.act({ type: 'trigger', activate: true });
    finishBattle(g);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(3000);
  });
});
