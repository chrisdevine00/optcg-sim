/** OP06-060 Vinsmoke Ichiji. */
import { describe, expect, it } from 'vitest';
import { don, expectDecision, game, none, pick, PLAIN_BLUE, V } from './helpers.ts';
import { activate, blank, ICHIJI7, offeredAb } from './helpers-op06g2.ts';

const ID = 'OP06-060';
const REIJU = 'OP06-042';

const start = (leader: string = REIJU, hand: string[] = [ICHIJI7], trash: string[] = []) => {
  const g = game(
    { leader, characters: [ID], hand, trash, costArea: { active: 3, rested: 0 } },
    { leader: PLAIN_BLUE },
  );
  // The Leader's own draw is not under test.
  if (leader === REIJU) blank(g, REIJU);
  return g;
};

describe('OP06-060 Vinsmoke Ichiji', () => {
  it('[Activate: Main] DON!! -1, trash this Character: with a {GERMA 66} Leader, plays a cost-7 [Vinsmoke Ichiji] from your hand', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'swap');
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', ICHIJI7)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ICHIJI7]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
    expect(don(g, 'p1')).toMatchObject({ active: 2 });
  });

  it('or from your trash', () => {
    const g = start(REIJU, [], [ICHIJI7]);
    activate(g, g.find('p1', 'characters', ID), 'swap');
    pick(g, [g.find('p1', 'trash', ICHIJI7)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ICHIJI7]);
  });

  it('the cost-4 [Vinsmoke Ichiji] (this card, now in the trash) is not a candidate', () => {
    const g = start(REIJU, []);
    activate(g, g.find('p1', 'characters', ID), 'swap');
    // Nothing qualifies: the effect ends with nothing played.
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
  });

  it('"up to 1": may play nothing', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), 'swap');
    none(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([ICHIJI7]);
  });

  it('with a Leader that is not {GERMA 66} the cost is still paid and nothing is played', () => {
    const g = start('ST01-001');
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'swap')).toBe(true);
    activate(g, g.find('p1', 'characters', ID), 'swap');
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([ICHIJI7]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
  });

  it('is not offered without a DON!! card to return', () => {
    const g = game({ leader: REIJU, characters: [ID], hand: [ICHIJI7] }, { leader: PLAIN_BLUE });
    blank(g, REIJU);
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'swap')).toBe(false);
    expect(V.c1).toBeTruthy();
  });
});
