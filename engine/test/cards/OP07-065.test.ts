/** OP07-065 Gina. */
import { describe, expect, it } from 'vitest';
import { dec, don, option, play } from './helpers.ts';
import { game, PLAIN_BLUE, PURPLE_LEADER } from './helpers-op07g1.ts';

const ID = 'OP07-065';
const FOXY_LEADER = 'OP07-059';

/** p1's Leader `leader` (with `given` DON!! on it); p1 has `mine` active DON!! in the cost area, p2 `theirs`. */
const start = (mine: number, theirs: number, leader: string = FOXY_LEADER, given = 0) =>
  game(
    {
      leader: { card: leader, don: given },
      hand: [ID],
      costArea: { active: mine, rested: 0 },
      donDeck: 10 - mine - given,
    },
    { leader: PLAIN_BLUE, costArea: { active: theirs, rested: 0 } },
  );

describe('OP07-065 Gina', () => {
  it('[On Play] with a {Foxy Pirates} Leader and fewer DON!! on your field than your opponent, adds up to 1 DON!! from your DON!! deck, active', () => {
    const g = start(2, 5);
    play(g, ID);
    option(g, '1');
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 1, deck: 7 }); // 2 - 1 paid + 1 added
  });

  it('equal counts qualify ("equal to or less")', () => {
    const g = start(3, 3);
    play(g, ID);
    option(g, '1');
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1, deck: 6 });
  });

  it('"up to 1": may add none', () => {
    const g = start(2, 5);
    play(g, ID);
    option(g, '0');
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 1, deck: 8 });
  });

  it('more DON!! on your field than your opponent: nothing is added', () => {
    const g = start(4, 3);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 1, deck: 6 });
  });

  it('DON!! given to your cards count as on your field (reading R13)', () => {
    const g = start(2, 3, FOXY_LEADER, 2); // 2 in the cost area + 2 given = 4 > 3
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 1 });
  });

  it('with a Leader that is not {Foxy Pirates} nothing is added', () => {
    const g = start(2, 5, PURPLE_LEADER);
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 1 });
  });
});
