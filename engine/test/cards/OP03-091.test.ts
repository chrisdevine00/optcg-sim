/** OP03-091 Helmeppo. */
import { describe, expect, it } from 'vitest';
import { applyOp, withAbilities, type Ability } from '../../src/testing.ts';
import { game, none, payDon, pick, PLAIN_BLUE, PLAIN_PURPLE, play, V } from './helpers.ts';
import { pickable } from './helpers-w3s.ts';

const ID = 'OP03-091'; // cost 1
/** OP04-086 Chinjao: a Character with a base effect. */
const EFFECT = 'OP04-086';
/** A permanent "give all of your opponent's Characters −5 cost" (OP02-121 Kuzan's effect). */
const minus5 = {
  id: 'p',
  kind: 'permanent',
  apply: [{ cost: { target: { from: 'characters', owner: 'opponent' }, amount: -5 } }],
} as unknown as Ability;

const mk = (theirs: string[]) =>
  game(
    { leader: PLAIN_PURPLE, hand: [ID], characters: [V.c3], costArea: { active: 1, rested: 0 } },
    { leader: PLAIN_BLUE, characters: theirs },
  );
type G = ReturnType<typeof mk>;
const cost = (g: G, card: string) => g.zone('p2', 'characters').find((c) => c.card === card)!.cost;
const start = (g: G) => {
  play(g, ID);
  payDon(g);
};

describe('OP03-091 Helmeppo', () => {
  it('[On Play] a vanilla cost 4 is cost 0 this turn, 4 again the next', () => {
    const g = mk([V.c4]);
    start(g);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(cost(g, V.c4)).toBe(0);
    g.act({ type: 'endTurn' });
    expect(cost(g, V.c4)).toBe(4);
  });

  it('QA-OP03 Q37: base cost 6 at 1 under a −5, set to 0; the −5 source leaves: still 0', () => {
    const g = mk([V.c6]);
    g.state = withAbilities(g.state, V.c3, [minus5]);
    expect(cost(g, V.c6)).toBe(1);
    start(g);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(cost(g, V.c6)).toBe(0);
    g.state = applyOp(g.state, {
      op: 'bounce',
      card: g.find('p1', 'characters', V.c3),
      by: 'p1',
    }).state;
    expect(cost(g, V.c6)).toBe(0);
  });

  it('a Character with a base effect cannot be chosen', () => {
    const g = mk([V.c4, EFFECT]);
    start(g);
    expect(pickable(g)).toContain(g.find('p2', 'characters', V.c4));
    expect(pickable(g)).not.toContain(g.find('p2', 'characters', EFFECT));
  });

  it('R21: a +2 cost given after the set applies over it', () => {
    const g = mk([V.c6]);
    start(g);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'cost',
        target: g.find('p2', 'characters', V.c6),
        amount: 2,
        duration: { kind: 'thisTurn', turn: 3 },
        controller: 'p1',
      },
    }).state;
    expect(cost(g, V.c6)).toBe(2);
  });

  it('"up to 1": choosing none changes nothing', () => {
    const g = mk([V.c4]);
    start(g);
    none(g);
    expect(cost(g, V.c4)).toBe(4);
  });
});
