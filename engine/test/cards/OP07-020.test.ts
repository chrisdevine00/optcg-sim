/** OP07-020 Aladine. */
import { describe, expect, it } from 'vitest';
import {
  at,
  choices,
  expectDecision,
  FISH_LEADER,
  FISH3,
  hand,
  koBy,
  MERFOLK3,
  none,
  p2Attacks,
  pick,
  V,
  mkx,
  oppTurn,
} from './helpers-op07g2.ts';
import { koByBattle } from './helpers-op16g4.ts';

const ID = 'OP07-020';
const FISH6 = 'OP06-037'; // {Fish-Man}, cost 6
const H = [FISH3, MERFOLK3, FISH6, V.c3];
const start = (leader = FISH_LEADER, handCards = H) =>
  mkx({ leader, characters: [ID], hand: handCards }, {}, oppTurn);

describe('OP07-020 Aladine', () => {
  it('[On K.O.]: with a {Fish-Man} Leader, plays a {Fish-Man} or {Merfolk} Character with a cost of 3 or less from hand', () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    expectDecision(g, 'choose', 'p1');
    // Cost 3 {Fish-Man} and {Merfolk}; not the cost-6 {Fish-Man}, not an unrelated Character.
    expect(choices(g).sort()).toEqual(
      [g.find('p1', 'hand', FISH3), g.find('p1', 'hand', MERFOLK3)].sort(),
    );
    pick(g, [g.find('p1', 'hand', MERFOLK3)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([MERFOLK3]);
    expect(hand(g, 'p1')).toHaveLength(3);
  });

  it("also fires when K.O.'d in battle", () => {
    const g = koByBattle({ leader: FISH_LEADER, hand: H }, ID);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', FISH3)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([FISH3]);
  });

  it('"up to 1": may play nothing', () => {
    const g = start();
    koBy(g, 'p1', ID, 'p2');
    none(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(hand(g, 'p1')).toHaveLength(4);
  });

  it('must not play with a Leader that is not {Fish-Man} (a {Merfolk}-only Leader does not count)', () => {
    const plain = start('ST01-001');
    koBy(plain, 'p1', ID, 'p2');
    expect(plain.zone('p1', 'characters')).toHaveLength(0);
    const merfolk = start('OP11-022'); // {Merfolk} {Fish-Man Island}, not {Fish-Man}
    koBy(merfolk, 'p1', ID, 'p2');
    expect(merfolk.zone('p1', 'characters')).toHaveLength(0);
  });

  it('[Blocker]: can block', () => {
    const g = p2Attacks({ leader: FISH_LEADER, characters: [ID] });
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', ID)),
    ).toBe(true);
  });
});
