/** OP02-121 Kuzan. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { SCRIPTED_ID_LIST } from '../../../cards/effects/registry.ts';
import { game, none, payDon, pick, play, PLAIN_BLUE, PLAIN_PURPLE } from './helpers.ts';
import { canPick, choose, costOf, lower, mk, RED, V } from './helpers-op02g5.ts';

const ID = 'OP02-121';
const HELMEPPO = 'OP03-091';

const bounceKuzan = (g: ReturnType<typeof mk>) => {
  g.state = applyOp(g.state, {
    op: 'bounce',
    card: g.find('p1', 'characters', ID),
    by: 'p1',
  }).state;
};

describe('OP02-121 Kuzan', () => {
  it('[Your Turn]: all of the opponent Characters get -5 cost (not below 0)', () => {
    const g = mk(RED, { characters: [ID, V.c4] }, { characters: [V.c6, V.c3] });
    expect(costOf(g, 'p2', V.c6)).toBe(1);
    expect(costOf(g, 'p2', V.c3)).toBe(0);
    expect(costOf(g, 'p1', V.c4)).toBe(4);
  });

  it("it is off on the opponent's turn", () => {
    const g = mk(RED, { characters: [ID] }, { characters: [V.c6] });
    g.act({ type: 'endTurn' });
    expect(costOf(g, 'p2', V.c6)).toBe(6);
  });

  it('[On Play]: K.O.s an opponent Character with a cost of 0, its own -5 included (Q83)', () => {
    const g = mk(RED, { hand: [ID] }, { characters: [V.c3, V.c6] });
    play(g, ID);
    payDon(g);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true); // base 3, now 0
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false); // base 6, now 1
    choose(g, g.find('p2', 'characters', V.c3));
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c6]);
  });

  it('"up to 1": may K.O. nobody', () => {
    const g = mk(RED, { hand: [ID] }, { characters: [V.c3] });
    play(g, ID);
    payDon(g);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('Q81: Character cards in the opponent hand or trash are not given -5 cost', () => {
    const g = mk(RED, { characters: [ID] }, { hand: [V.c4], trash: [V.c5] });
    expect(g.card(g.find('p2', 'hand', V.c4)).cost).toBe(4);
    expect(g.card(g.find('p2', 'trash', V.c5)).cost).toBe(5);
  });

  it('Q82: base 6 at 1 under Kuzan, then -2 (to 0): when Kuzan leaves the cost is 4', () => {
    const g = mk(RED, { characters: [ID] }, { characters: [V.c6] });
    expect(costOf(g, 'p2', V.c6)).toBe(1);
    lower(g, 'p2', V.c6, 2);
    expect(costOf(g, 'p2', V.c6)).toBe(0);
    bounceKuzan(g);
    expect(costOf(g, 'p2', V.c6)).toBe(4);
  });

  it.runIf(SCRIPTED_ID_LIST.includes(HELMEPPO))(
    'QA-OP03 Q37: base 6 at 1 under Kuzan, set to 0 by [OP03-091 Helmeppo]: Kuzan leaves, it is still 0',
    () => {
      const g = game(
        {
          leader: PLAIN_PURPLE,
          hand: [HELMEPPO],
          characters: [ID],
          costArea: { active: 1, rested: 0 },
        },
        { leader: PLAIN_BLUE, characters: [V.c6] },
      );
      expect(costOf(g, 'p2', V.c6)).toBe(1);
      play(g, HELMEPPO);
      payDon(g);
      pick(g, [g.find('p2', 'characters', V.c6)]);
      expect(costOf(g, 'p2', V.c6)).toBe(0);
      g.state = applyOp(g.state, {
        op: 'bounce',
        card: g.find('p1', 'characters', ID),
        by: 'p1',
      }).state;
      expect(costOf(g, 'p2', V.c6)).toBe(0);
    },
  );
});
