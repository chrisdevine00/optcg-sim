/** OP07-071 Foxy. */
import { describe, expect, it } from 'vitest';
import { don, option } from './helpers.ts';
import { activate, game, offeredAb, PLAIN_BLUE, PURPLE_LEADER, V } from './helpers-op07g1.ts';

const ID = 'OP07-071';
const FOXY_LEADER = 'OP07-059';

const start = (leader: string, turn = 3) =>
  game(
    { leader, characters: [ID, V.c4], costArea: { active: 3, rested: 0 } },
    { leader: PLAIN_BLUE, characters: [V.c4] },
    turn === 4 ? { turn: 4, activePlayer: 'p2' } : {},
  );

describe('OP07-071 Foxy', () => {
  it("[Opponent's Turn] with a {Foxy Pirates} Leader, all of your opponent's Characters get −1000 power", () => {
    const g = start(FOXY_LEADER, 4);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(5000);
    expect(g.power(g.leader('p2'))).toBe(5000); // Characters only: their Leader is untouched
    expect(g.power(g.find('p1', 'characters', V.c4))).toBe(6000); // not your own
  });

  it("it is [Opponent's Turn] only: on your own turn their Characters keep their power", () => {
    const g = start(FOXY_LEADER);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000);
  });

  it('with a Leader that is not {Foxy Pirates} there is no −1000', () => {
    const g = start(PURPLE_LEADER, 4);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000);
  });

  it('[Activate: Main] [Once Per Turn]: adds up to 1 DON!! from the DON!! deck, rested (no Leader type needed)', () => {
    const g = start(PURPLE_LEADER);
    const f = g.find('p1', 'characters', ID);
    activate(g, f, 'activate');
    option(g, '1');
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1 });
    expect(offeredAb(g, f, 'activate')).toBe(false);
  });
});
