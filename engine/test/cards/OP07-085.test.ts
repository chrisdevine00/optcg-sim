/** OP07-085 Stussy. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, pick, play } from './helpers.ts';
import { canPick, game, PLAIN_BLUE, V } from './helpers-op07g1.ts';

const ID = 'OP07-085';
const BLACK_LEADER = 'ST06-001';

const start = (mine: string[] = [V.c1]) =>
  game(
    { leader: BLACK_LEADER, hand: [ID], characters: mine, costArea: { active: 9, rested: 0 } },
    { leader: PLAIN_BLUE, characters: [V.c3, V.c7] },
  );

describe('OP07-085 Stussy', () => {
  it("[On Play] you may trash 1 of your Characters: K.O. up to 1 of your opponent's Characters (any cost)", () => {
    const g = start();
    play(g, ID);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(true);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([V.c1]);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c7)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c3]);
  });

  it('QA-OP07 Q20: Stussy herself may be the Character trashed', () => {
    const g = start([]);
    play(g, ID);
    accept(g); // the only candidate is Stussy: taken without a pick
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c7]);
  });

  it('declining trashes nothing and K.O.s nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(g.zone('p1', 'characters')).toHaveLength(2);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('"up to 1": after the cost the K.O. may be declined', () => {
    const g = start();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    g.act({ type: 'done' });
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(dec(g)?.kind).toBe('main');
  });

  it('K.O. is not available to an opponent with no Characters: the cost is still payable and only Stussy is trashed', () => {
    const g = game(
      { leader: BLACK_LEADER, hand: [ID], characters: [], costArea: { active: 9, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    play(g, ID);
    accept(g);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
  });
});
