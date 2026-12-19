/** OP04-056 Gum-Gum Red Roc. */
import { describe, expect, it } from 'vitest';
import { none, pick, play, trash, V } from './helpers.ts';
import { canPick, damageWith, ICE, ids, mk, WS_LEADER } from './helpers-op04g3.ts';

const ID = 'OP04-056';
const start = (mine: string[] = [], theirs: string[] = [ICE]) =>
  mk(
    { leader: WS_LEADER, hand: [ID], characters: mine },
    { leader: WS_LEADER, characters: theirs },
    6,
  );

describe('OP04-056 Gum-Gum Red Roc', () => {
  it("[Main] places up to 1 Character of any cost at the bottom of its owner's deck", () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p2', 'characters', ICE)]);
    expect(ids(g, 'p2', 'characters')).toEqual([]);
    expect(g.zone('p2', 'deck').at(-1)!.card).toBe(ICE);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('your own Character may be chosen', () => {
    const g = start([V.c4], []);
    play(g, ID);
    pick(g, [g.find('p1', 'characters', V.c4)]);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(V.c4);
  });

  it('"up to 1": may place nothing', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(ids(g, 'p2', 'characters')).toEqual([ICE]);
  });

  it('[Trigger] places a Character with a cost of 4 or less; a cost-5 one is not a candidate', () => {
    const g = damageWith(ID, { leader: WS_LEADER, characters: [V.c5, V.c4] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p1', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p1', 'characters', V.c4)]);
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(V.c4);
    expect(ids(g, 'p1', 'characters')).toEqual([V.c5]);
  });
});
