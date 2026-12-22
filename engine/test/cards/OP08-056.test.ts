/** OP08-056 Moby Dick. */
import { describe, expect, it } from 'vitest';
import { dec, hand, option, pick, play } from './helpers.ts';
import { koBy } from './helpers-w3s.ts';
import { damageWith } from './triggers.ts';
import { payCost } from './helpers-op15g2.ts';
import { deckOf, idsOf, mk, V, WB3, WB4, WB_LEADER } from './helpers-op08g3.ts';

const ID = 'OP08-056';
const start = () =>
  mk({ hand: [ID, V.c2], characters: [WB4, WB3, V.c1], deck: deckOf([V.c3, V.c4]) });
const withMoby = () => {
  const g = start();
  play(g, ID);
  return g;
};
const finish = (g: ReturnType<typeof start>, place: string, end: 'top' | 'bottom') => {
  pick(g, [g.find('p1', 'hand', place)]);
  option(g, end);
};

describe('OP08-056 Moby Dick', () => {
  it('your Whitebeard Pirates Character removed by an effect on your turn: draw 1, then place 1 hand card at the top or bottom', () => {
    const g = withMoby();
    koBy(g, 'p1', WB4, 'p2');
    // draw happened (the 2 hand cards + the drawn V.c3)
    expect(hand(g, 'p1').sort()).toEqual([V.c2, V.c3].sort());
    finish(g, V.c2, 'bottom');
    expect(hand(g, 'p1')).toEqual([V.c3]);
    expect(idsOf(g, 'p1', 'deck').at(-1)).toBe(V.c2);
    expect(dec(g)?.kind).toBe('main');
  });

  it('owner (2026-12-21): a Whitebeard Pirates Character removed as a cost does not trigger it (a cost is not an effect)', () => {
    const g = withMoby();
    payCost(g, 'p1', [
      {
        move: { from: 'characters', owner: 'you', filter: { name: 'Atmos' }, pick: { exactly: 1 } },
        to: { zone: 'trash' },
      },
    ]);
    expect(idsOf(g, 'p1', 'trash')).toContain(WB4);
    expect(dec(g)?.kind).toBe('main');
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('owner (2026-12-21): a K.O. paid as a cost is a K.O. by effects, so it triggers it', () => {
    const g = withMoby();
    payCost(g, 'p1', [
      { ko: { from: 'characters', owner: 'you', filter: { name: 'Atmos' }, pick: { exactly: 1 } } },
    ]);
    expect(idsOf(g, 'p1', 'trash')).toContain(WB4);
    expect(hand(g, 'p1').sort()).toEqual([V.c2, V.c3].sort());
  });

  it('the card placed may be the drawn one, at the top', () => {
    const g = withMoby();
    koBy(g, 'p1', WB4, 'p2');
    finish(g, V.c3, 'top');
    expect(idsOf(g, 'p1', 'deck')[0]).toBe(V.c3);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('once per turn: a second removal that turn does nothing', () => {
    const g = withMoby();
    koBy(g, 'p1', WB4, 'p2');
    finish(g, V.c2, 'bottom');
    koBy(g, 'p1', WB3, 'p2');
    expect(dec(g)?.kind).toBe('main');
    expect(hand(g, 'p1')).toEqual([V.c3]);
  });

  it("a Character without the type, or the opponent's Character, does not trigger it", () => {
    const g = withMoby();
    koBy(g, 'p1', V.c1, 'p2');
    expect(dec(g)?.kind).toBe('main');
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it("only on your turn: not on the opponent's turn", () => {
    const h = mk(
      { stage: ID, characters: [WB4], hand: [V.c2], deck: deckOf([V.c3]) },
      {},
      { turn: 4, activePlayer: 'p2' },
    );
    koBy(h, 'p1', WB4, 'p2');
    expect(hand(h, 'p1')).toEqual([V.c2]);
  });

  it('a K.O. in battle is not "by an effect"', () => {
    const g = mk(
      { stage: ID, characters: [{ card: WB4, rested: true }], hand: [V.c2], deck: deckOf([V.c3]) },
      { characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c7),
      target: g.find('p1', 'characters', WB4),
    });
    while (dec(g)?.kind === 'block' || dec(g)?.kind === 'counter') {
      g.act(dec(g)!.kind === 'block' ? { type: 'block', blocker: null } : { type: 'endCounter' });
    }
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('[Trigger] play this card', () => {
    const g = damageWith(ID, { leader: WB_LEADER });
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([ID]);
  });
});
