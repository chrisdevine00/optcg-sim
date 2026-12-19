/** OP06-031 Hatchan. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, V } from './helpers.ts';
import { damageGame, FISH, MERFOLK, RED_LEADER } from './helpers-op06g2.ts';

const ID = 'OP06-031';
const start = (hand: string[]) => damageGame(ID, { leader: RED_LEADER, hand });

describe('OP06-031 Hatchan', () => {
  it('[Trigger] plays a {Fish-Man} Character of cost 3 or less from your hand', () => {
    const g = start([FISH.c2, V.c2]);
    g.act({ type: 'trigger', activate: true });
    expect(g.legal().filter((a) => a.type === 'pick')).toHaveLength(1);
    pick(g, [g.find('p1', 'hand', FISH.c2)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([FISH.c2]);
    // The [Trigger] card itself is trashed once resolved.
    expect(g.zone('p1', 'trash').map((c) => c.card)).toContain(ID);
  });

  it('a {Merfolk} Character of cost 3 is a candidate; a cost 4 {Fish-Man} is not', () => {
    const g = start([MERFOLK.c3, FISH.c4]);
    g.act({ type: 'trigger', activate: true });
    expect(g.legal().filter((a) => a.type === 'pick')).toHaveLength(1);
    pick(g, [g.find('p1', 'hand', MERFOLK.c3)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([MERFOLK.c3]);
  });

  it('"up to 1": may play nothing', () => {
    const g = start([FISH.c2]);
    g.act({ type: 'trigger', activate: true });
    none(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('with no {Fish-Man} or {Merfolk} Character in hand nothing is played', () => {
    const g = start([V.c2, V.c1]);
    g.act({ type: 'trigger', activate: true });
    if (dec(g)?.kind === 'choose') none(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });
});
