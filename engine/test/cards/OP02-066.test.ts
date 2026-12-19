/** OP02-066 Impel Down All Stars. */
import { describe, expect, it } from 'vitest';
import { accept, decline, expectDecision, hand, option, pick, play, trash, V } from './helpers.ts';
import { mk, RED, trigStep } from './helpers-op08g2.ts';

const ID = 'OP02-066';
const IMPEL_LEADER = 'OP02-049'; // {Impel Down} Leader, no script of its own
const board = (leader: string) => mk(leader, { hand: [ID, V.c1, V.c2, V.c3] });

describe('OP02-066 Impel Down All Stars', () => {
  it('[Main]: trash 2 cards from hand: with an {Impel Down} Leader, draws up to 2 cards', () => {
    const g = board(IMPEL_LEADER);
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.options?.map((o) => o.id)).toEqual(['0', '1', '2']);
    option(g, '2');
    expect(trash(g, 'p1').sort()).toEqual([ID, V.c1, V.c2].sort()); // the Event and the 2 cost cards
    expect(hand(g, 'p1')).toHaveLength(3); // c3 + 2 drawn
  });

  it('"up to 2": may draw 1 or 0', () => {
    const g = board(IMPEL_LEADER);
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    option(g, '1');
    expect(hand(g, 'p1')).toHaveLength(2);
  });

  it('with a Leader that is not {Impel Down} the cost can still be paid but nothing is drawn (Q48)', () => {
    const g = board(RED);
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1), g.find('p1', 'hand', V.c2)]);
    expect(trash(g, 'p1')).toHaveLength(3); // the Event and the 2 cost cards
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expectDecision(g, 'main', 'p1');
  });

  it('the cost may be declined: nothing is trashed or drawn', () => {
    const g = board(IMPEL_LEADER);
    play(g, ID);
    decline(g);
    expect(hand(g, 'p1')).toEqual([V.c1, V.c2, V.c3]);
  });

  it('[Trigger]: draws 2 cards', () => {
    const g = trigStep(ID, {});
    g.act({ type: 'trigger', activate: true });
    expect(hand(g, 'p1')).toHaveLength(2);
  });
});
