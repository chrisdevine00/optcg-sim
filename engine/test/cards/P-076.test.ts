/** P-076 Sakazuki (Leader). */
import { describe, expect, it } from 'vitest';
import { BLUE, game, hand, none, pick, PLAIN_BLUE, trash, V } from './helpers.ts';

const ID = 'P-076';
/** EB02-034 is a vanilla {Navy} Character (cost 4). */
const NAVY = 'EB02-034';

describe('P-076 Sakazuki (Leader): [Activate: Main] [Once Per Turn] trash 1 {Navy} card from hand: -1 cost on an opponent Character', () => {
  const start = (handCards: string[] = [NAVY, BLUE]) =>
    game({ leader: ID, hand: handCards }, { leader: PLAIN_BLUE, characters: [V.c3, V.c6] });
  const act = (g: ReturnType<typeof start>) =>
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'activate' });
  const canAct = (g: ReturnType<typeof start>) =>
    g.isLegal({ type: 'activate', card: g.leader('p1'), ability: 'activate', player: 'p1' });

  it('trashes the {Navy} card and gives an opponent Character -1 cost this turn', () => {
    const g = start();
    act(g);
    pick(g, [g.find('p1', 'hand', NAVY)]);
    expect(trash(g, 'p1')).toEqual([NAVY]);
    expect(hand(g, 'p1')).toEqual([BLUE]);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(g.card(g.find('p2', 'characters', V.c6)).cost).toBe(5);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(3);
  });

  it('is not offered without a {Navy} card in hand', () => {
    const g = start([BLUE, V.c1]);
    expect(canAct(g)).toBe(false);
  });

  it('"up to 1": no Character need be chosen, the cost is still paid', () => {
    const g = start();
    act(g);
    pick(g, [g.find('p1', 'hand', NAVY)]);
    none(g);
    expect(trash(g, 'p1')).toEqual([NAVY]);
    expect(g.card(g.find('p2', 'characters', V.c6)).cost).toBe(6);
  });

  it('[Once Per Turn]: a second {Navy} card cannot be used again this turn', () => {
    const g = start([NAVY, NAVY]);
    act(g);
    pick(g, [g.find('p1', 'hand', NAVY)]);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(canAct(g)).toBe(false);
  });

  it('only opponent Characters can be chosen', () => {
    const g = game(
      { leader: ID, hand: [NAVY], characters: [V.c2] },
      { leader: PLAIN_BLUE, characters: [V.c3] },
    );
    act(g);
    pick(g, [g.find('p1', 'hand', NAVY)]);
    const ids = g
      .legal()
      .flatMap((a) => (a.type === 'pick' && typeof a.choice === 'string' ? [a.choice] : []));
    expect(ids).toEqual([g.find('p2', 'characters', V.c3)]);
  });
});
