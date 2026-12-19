/** OP08-069 Charlotte Linlin. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  don,
  expectDecision,
  hand,
  none,
  option,
  payDon,
  pick,
  play,
  trash,
  V,
} from './helpers.ts';
import { canPick, mk } from './helpers-op08g1.ts';

const ID = 'OP08-069';
const start = (handCards: string[] = [ID, V.c1]) =>
  mk(
    { hand: handCards, deck: [V.c2, V.c3], life: [V.c4, V.c5] },
    { characters: [V.c3, V.c7], life: [V.c1, V.c1] },
  );
/** Play Linlin and pay both costs (trash V.c1), then take the deck card. */
const run = (g: ReturnType<typeof start>) => {
  play(g, ID);
  accept(g);
  payDon(g);
  pick(g, [g.find('p1', 'hand', V.c1)]);
  accept(g);
};

describe('OP08-069 Charlotte Linlin', () => {
  it('[On Play]: pays DON!! -1 and a hand card, adds the top deck card to your Life, then a Character to the bottom of their Life face-up', () => {
    const g = start();
    run(g);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    option(g, 'bottom');
    expect(don(g, 'p1').deck).toBe(1);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(g.zone('p1', 'life').map((c) => c.card)).toEqual([V.c2, V.c4, V.c5]);
    const theirs = g.zone('p2', 'life');
    expect(theirs.map((c) => c.card)).toEqual([V.c1, V.c1, V.c3]);
    expect(theirs[2]!.faceUp).toBe(true);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c7]);
  });

  it('the Character may go on top of their Life instead', () => {
    const g = start();
    run(g);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    option(g, 'top');
    expect(g.zone('p2', 'life').map((c) => c.card)).toEqual([V.c3, V.c1, V.c1]);
    expect(g.zone('p2', 'life')[0]!.faceUp).toBe(true);
  });

  it('only a Character with cost 6 or less can be placed; "up to 1" may place none', () => {
    const g = start();
    run(g);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false);
    none(g);
    expect(g.zone('p2', 'life')).toHaveLength(2);
    expect(g.zone('p1', 'life')).toHaveLength(3); // the deck card was added already
  });

  it('declining the cost does nothing: no DON!! returned, no card trashed', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(don(g, 'p1').deck).toBe(0);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.zone('p1', 'life')).toHaveLength(2);
    expectDecision(g, 'main', 'p1');
  });

  it('cannot be paid with no other card in hand (the trash cost)', () => {
    const g = start([ID]);
    play(g, ID);
    expectDecision(g, 'optional', 'p1');
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
    decline(g);
    expect(g.zone('p1', 'life')).toHaveLength(2);
    expect(don(g, 'p1').deck).toBe(0);
  });
});
