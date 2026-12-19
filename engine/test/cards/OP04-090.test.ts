/** OP04-090 Monkey.D.Luffy. QA-OP04 Q61: the 7 cards are shown, their order is not. */
import { describe, expect, it } from 'vitest';
import { accept, dec, expectDecision, pick, times, V } from './helpers.ts';
import { skipRefreshOn } from './helpers-op18-g2.ts';
import { canActivate, canAttack, finishOrder, mk, OTHER_LEADER } from './helpers-op04g4.ts';

const ID = 'OP04-090';
const start = (trashN: number, rested = true, extra: object = {}) =>
  mk(
    {
      leader: OTHER_LEADER,
      characters: [{ card: ID, rested }],
      trash: times(trashN, V.c1),
      ...extra,
    },
    { characters: [V.c3] },
  );
const luffy = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);
const go = (g: ReturnType<typeof start>) => {
  g.act({ type: 'activate', card: luffy(g), ability: 'reset' });
  if (dec(g)?.kind === 'optional') accept(g);
  if (dec(g)?.kind === 'choose') {
    const d = dec(g)!;
    if ((d.max ?? 0) >= 7)
      pick(
        g,
        g
          .zone('p1', 'trash')
          .slice(0, 7)
          .map((c) => c.instance),
      );
  }
  finishOrder(g);
};

describe('OP04-090 Monkey.D.Luffy', () => {
  it('can also attack active Characters', () => {
    const g = start(0, false);
    expect(canAttack(g, luffy(g), g.find('p2', 'characters', V.c3))).toBe(true);
  });

  it('[Activate: Main] return 7 from the trash to the deck bottom: set active, and skip the next Refresh', () => {
    const g = start(8);
    expect(g.card(luffy(g)).rested).toBe(true);
    go(g);
    expect(g.card(luffy(g)).rested).toBe(false);
    expect(skipRefreshOn(g, luffy(g))).toBe(1);
    expect(g.zone('p1', 'trash')).toHaveLength(1);
    expect(g.zone('p1', 'deck')).toHaveLength(17); // 10 default deck + 7
    expectDecision(g, 'main', 'p1');
  });

  it('the cards go to the bottom of the deck', () => {
    const g = start(7, true, { deck: [V.c2, V.c3] });
    go(g);
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual([V.c2, V.c3, ...times(7, V.c1)]);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('must not be offered with only 6 cards in the trash', () => {
    const g = start(6);
    expect(canActivate(g, luffy(g), 'reset')).toBe(false);
  });

  it('[Once Per Turn]: not offered a second time', () => {
    const g = start(14);
    go(g);
    expect(canActivate(g, luffy(g), 'reset')).toBe(false);
  });
});
