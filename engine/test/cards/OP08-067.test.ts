/** OP08-067 Charlotte Pudding. */
import { describe, expect, it } from 'vitest';
import {
  addMost,
  BLUE,
  dec,
  don,
  expectDecision,
  game,
  payDon,
  PLAIN_PURPLE,
  V,
} from './helpers.ts';
import { plantRun, returnNow } from './helpers-w5c1.ts';

const ID = 'OP08-067';
const turn = (active = 4) =>
  game(
    { leader: PLAIN_PURPLE, characters: [ID, BLUE], costArea: { active, rested: 0 } },
    { leader: PLAIN_PURPLE, characters: [V.c3] },
  );

describe('OP08-067 Charlotte Pudding', () => {
  it('a DON!! returned on your turn: add 1 DON!! from the deck, rested', () => {
    const g = turn();
    returnNow(g, BLUE, 1);
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1, deck: 6 });
    expect(dec(g)?.kind).toBe('main');
  });

  it('"up to 1": the add can be declined', () => {
    const g = turn();
    returnNow(g, BLUE, 1);
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.options?.map((o) => o.id)).toContain('0');
    g.act({ type: 'pick', choice: { option: '0' } });
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0, deck: 7 });
  });

  it('2 DON!! returned at once is one trigger: still only 1 added', () => {
    const g = turn();
    returnNow(g, BLUE, 2);
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 1, deck: 7 });
    expect(dec(g)?.kind).toBe('main');
  });

  it('once per turn: a second return adds nothing', () => {
    const g = turn(5);
    returnNow(g, BLUE, 1);
    addMost(g);
    returnNow(g, BLUE, 1);
    payDon(g);
    expect(dec(g)?.kind).toBe('main');
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1, deck: 6 });
  });

  it("not on the opponent's turn", () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [ID], costArea: { active: 4, rested: 0 } },
      { leader: PLAIN_PURPLE, characters: [V.c3] },
      { turn: 4, activePlayer: 'p2' },
    );
    plantRun(g, 'p2', V.c3, [{ do: { returnDon: { n: 1, player: 'opponent' } } }]);
    while (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0, deck: 7 });
  });

  it('with Pudding off the field nothing is added', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [BLUE], costArea: { active: 4, rested: 0 } },
      { leader: PLAIN_PURPLE },
    );
    returnNow(g, BLUE, 1);
    expect(dec(g)?.kind).toBe('main');
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0, deck: 7 });
  });
});
