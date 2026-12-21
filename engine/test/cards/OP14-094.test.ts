/** OP14-094 Mr.5(Gem). */
import { describe, expect, it } from 'vitest';
import type { InstanceId } from '@optcg/engine';
import { applyOp } from '../../src/testing.ts';
import { expectDecision, hand, pick, play, V } from './helpers.ts';
import { BLACK_LEADER, game, PLAIN_BLUE } from './helpers-op07g1.ts';

const ID = 'OP14-094';
const COST8 = 'EB02-004'; // vanilla, cost 8 / 10000

const start = (mine: string[], theirs: string[]) =>
  game(
    {
      leader: BLACK_LEADER,
      hand: [ID, V.c1],
      deck: [V.c2, V.c3, V.c4],
      characters: mine,
      costArea: { active: 10, rested: 0 },
    },
    { leader: PLAIN_BLUE, characters: theirs },
  );

/** Lower a Character's cost by `n` this turn (a stand-in for an effect that did it). */
const lower = (g: ReturnType<typeof start>, id: InstanceId, n: number) => {
  g.state = applyOp(g.state, {
    op: 'modifier',
    mod: {
      kind: 'cost',
      target: id,
      amount: -n,
      duration: { kind: 'thisTurn', turn: 3 },
      controller: 'p1',
    },
  } as never).state;
};

describe('OP14-094 Mr.5(Gem)', () => {
  it('has [Blocker]', () => {
    const g = start([], []);
    expect(g.card(g.find('p1', 'hand', ID)).keywords).toContain('Blocker');
  });

  it('[On Play] with an opposing Character of cost 8 or more: draws 2, then trashes exactly 1 card from the hand', () => {
    const g = start([], [COST8]);
    play(g, ID);
    expect(hand(g, 'p1')).toHaveLength(3); // V.c1 plus 2 drawn
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([V.c2]);
    expect(hand(g, 'p1')).toEqual([V.c1, V.c3]);
    expectDecision(g, 'main', 'p1');
  });

  it('one of your own Characters at cost 8 or more counts too (either side)', () => {
    const g = start([COST8], []);
    play(g, ID);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([V.c1]);
    expect(hand(g, 'p1')).toHaveLength(2);
  });

  it('a Character with a current cost of 0 counts (cost read live)', () => {
    const g = start([], [V.c1]);
    lower(g, g.find('p2', 'characters', V.c1), 1);
    play(g, ID);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(hand(g, 'p1')).toHaveLength(2);
  });

  it('with no Character of cost 0 or 8+ (a cost 7 only): nothing is drawn or trashed', () => {
    const g = start([], [V.c7]);
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('Mr.5 himself (cost 5) does not make the condition true', () => {
    const g = start([], []);
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });
});
