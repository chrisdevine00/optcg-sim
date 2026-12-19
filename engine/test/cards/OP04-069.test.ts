/** OP04-069 Mr.2.Bon.Kurei(Bentham). */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  don,
  expectDecision,
  game,
  payDon,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  V,
} from './helpers.ts';
import { damageWith } from './triggers.ts';
import { idsOf } from './helpers-op08g3.ts';

const ID = 'OP04-069'; // cost 3, 4000
type G = ReturnType<typeof game>;
const attacked = (attacker: { card: string; don?: number } | null) => {
  const g = game(
    { leader: PLAIN_PURPLE, characters: [ID], costArea: { active: 2, rested: 0 } },
    { leader: PLAIN_BLUE, characters: attacker ? [attacker] : [] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({
    type: 'attack',
    attacker: attacker ? g.find('p2', 'characters', attacker.card) : g.leader('p2'),
    target: g.leader('p1'),
  });
  return g;
};
const mine = (g: G) => g.power(g.find('p1', 'characters', ID));

describe('OP04-069 Mr.2.Bon.Kurei(Bentham)', () => {
  it("[On Your Opponent's Attack] DON!! −1: base power becomes the attacker's power (7000 + 2000 = 9000)", () => {
    const g = attacked({ card: V.c5, don: 2 });
    accept(g);
    payDon(g);
    expect(don(g, 'p1').active).toBe(1);
    expect(mine(g)).toBe(9000);
    expectDecision(g, 'block', 'p1');
  });

  it('copies a Leader attacker too (5000)', () => {
    const g = attacked(null);
    accept(g);
    payDon(g);
    expect(mine(g)).toBe(g.power(g.leader('p2')));
  });

  it('declined: no DON!! returned, power unchanged', () => {
    const g = attacked({ card: V.c7 });
    decline(g);
    expect(don(g, 'p1').active).toBe(2);
    expect(mine(g)).toBe(4000);
  });

  it('the base power lasts the turn and ends with it (audit R16)', () => {
    const g = attacked({ card: V.c7 });
    accept(g);
    payDon(g);
    expect(mine(g)).toBe(9000);
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    while (g.legal().some((a) => a.type === 'trigger')) g.act({ type: 'trigger', activate: false });
    expect(mine(g)).toBe(9000);
    g.act({ type: 'endTurn' });
    expect(mine(g)).toBe(4000);
  });

  it('QA-OP04 Q44: the [Trigger] DON!! −1 plays this Character; it cannot be paid without playing', () => {
    const g = damageWith(ID, { leader: PLAIN_PURPLE, costArea: { active: 2, rested: 0 } });
    g.act({ type: 'trigger', activate: true });
    expect(idsOf(g, 'p1', 'characters')).toEqual([ID]);
    expect(don(g, 'p1').active).toBe(1);
  });

  it('[Trigger] with no DON!! on the field cannot be activated', () => {
    const g = damageWith(ID, {
      leader: PLAIN_PURPLE,
      costArea: { active: 0, rested: 0 },
      donDeck: 10,
    });
    expect(g.isLegal({ type: 'trigger', activate: true, player: 'p1' })).toBe(false);
  });
});
