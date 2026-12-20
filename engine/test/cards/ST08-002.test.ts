/** ST08-002 Uta. */
import { describe, expect, it } from 'vitest';
import {
  canUse,
  game,
  ids,
  koBy,
  mk,
  NEUTRAL_LEADER,
  none,
  PLAIN_BLUE,
  pick,
  use,
  V,
} from './helpers-st0109g5.ts';
import { finishBattle } from './helpers-st0109g3.ts';

const ID = 'ST08-002';
const AB = 'activate';
/** p2's turn: p2's `attacker` (or its Leader) attacks p1's rested Uta. */
const attacked = (attacker: string | 'leader') => {
  const g = game(
    { leader: NEUTRAL_LEADER, characters: [{ card: ID, rested: true }] },
    { leader: PLAIN_BLUE, characters: [V.c4] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({
    type: 'attack',
    attacker: attacker === 'leader' ? g.leader('p2') : g.find('p2', 'characters', attacker),
    target: g.find('p1', 'characters', ID),
  });
  finishBattle(g);
  return g;
};

describe('ST08-002 Uta', () => {
  it("cannot be K.O.'d in battle by a Leader", () => {
    const g = attacked('leader');
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });

  it("is K.O.'d in battle by a Character", () => {
    const g = attacked(V.c4);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });

  it("is still K.O.'d by an effect", () => {
    const g = game({ leader: NEUTRAL_LEADER, characters: [ID] }, { leader: PLAIN_BLUE });
    koBy(g, 'p1', ID, 'p2');
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });

  it('[Activate: Main] rest this Character: give up to 1 opponent Character -2 cost during this turn', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c4, V.c3] });
    const t = g.find('p2', 'characters', V.c4);
    use(g, g.find('p1', 'characters', ID), AB);
    pick(g, [t]);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(g.card(t).cost).toBe(2);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(3);
    g.act({ type: 'endTurn' });
    expect(g.card(t).cost).toBe(4);
  });

  it('"up to 1": may choose none; a rested Uta cannot activate', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c4] });
    use(g, g.find('p1', 'characters', ID), AB);
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c4)).cost).toBe(4);
    expect(canUse(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });
});
