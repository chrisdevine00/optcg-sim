/** OP06-012 Bear.King. */
import { describe, expect, it } from 'vitest';
import { game, PLAIN_BLUE, V } from './helpers.ts';
import { boost, finishBattle, koByEffect } from './helpers-a09g1.ts';

const ID = 'OP06-012';

/** p2 attacks the rested Bear.King with `attacker`; p1 has `ours` besides. */
const battle = (attacker: string, boosted = 0, p2extra: string[] = []) => {
  const g = game(
    { leader: 'ST01-001', characters: [{ card: ID, rested: true }] },
    { leader: PLAIN_BLUE, characters: [attacker, ...p2extra] },
    { turn: 4, activePlayer: 'p2' },
  );
  if (boosted) boost(g, g.find('p2', 'characters', attacker), boosted, 4);
  g.act({
    type: 'attack',
    attacker: g.find('p2', 'characters', attacker),
    target: g.find('p1', 'characters', ID),
  });
  finishBattle(g);
  return g;
};

describe('OP06-012 Bear.King', () => {
  it("with an opponent Character of 6000 base power or more it cannot be K.O.'d in battle", () => {
    const g = battle(V.c7);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('without one, it is K.O.d in battle (a boosted 5000-base attacker does not count)', () => {
    const g = battle(V.c3, 4000);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('a Leader never counts: the opponent Leader has 5000 base power, so there is no protection', () => {
    const g = battle(V.c1, 8000);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('another opponent Character with 6000 base power (not the attacker) switches it on', () => {
    const g = battle(V.c3, 4000, [V.c4]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('only battle is covered: an effect still K.O.s it', () => {
    const g = game(
      { leader: 'ST01-001', characters: [ID] },
      { leader: PLAIN_BLUE, characters: [V.c7] },
    );
    koByEffect(g, 'p1', ID);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });
});
