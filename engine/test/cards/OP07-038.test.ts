/** OP07-038 Boa Hancock (Leader). */
import { describe, expect, it } from 'vitest';
import { accept, BLUE, dec, decline, expectDecision, hand, pick, times } from './helpers.ts';
import { activate, game, PLAIN_BLUE, plantOn, V } from './helpers-op07g1.ts';
import { payCost, plant } from './helpers-op15g2.ts';

const ID = 'OP07-038';
const KO = { ko: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } } };
const BOUNCE_OWN = {
  move: { what: { from: 'characters', owner: 'you', pick: { exactly: 1 } }, to: { zone: 'hand' } },
};

const start = (handCards: string[] = [V.c5]) =>
  game(
    { leader: ID, characters: [V.c1], hand: handCards, deck: times(5, BLUE) },
    { leader: PLAIN_BLUE, characters: [V.c2, V.c3] },
  );
/** Run the planted removal from p1's Character V.c1. */
const removeBy = (g: ReturnType<typeof start>, action: object) => {
  plantOn(g, V.c1, action as Record<string, unknown>);
  activate(g, g.find('p1', 'characters', V.c1), 'k');
};

describe('OP07-038 Boa Hancock (Leader)', () => {
  it("[Your Turn] [Once Per Turn]: when your effect removes the opponent's Character, you may draw 1 card (5 or less in hand)", () => {
    const g = start();
    removeBy(g, KO);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(hand(g, 'p1')).toEqual([V.c5, BLUE]);
  });

  it('a Character of yours removed by your own effect counts too ("a Character")', () => {
    const g = start();
    removeBy(g, BOUNCE_OWN);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(hand(g, 'p1')).toEqual([V.c5, V.c1, BLUE]);
  });

  it('owner (2026-12-21): a Character removed as a cost does not count (a cost is not an effect)', () => {
    const g = start();
    payCost(
      g,
      'p1',
      [{ move: BOUNCE_OWN.move.what, to: BOUNCE_OWN.move.to }],
      [],
      g.find('p1', 'characters', V.c1),
    );
    expect(hand(g, 'p1')).toEqual([V.c5, V.c1]);
    expect(dec(g)?.kind).toBe('main');
  });

  it('owner (2026-12-21): a K.O. paid as a cost is a K.O. by effects, so it counts', () => {
    const g = start();
    payCost(
      g,
      'p1',
      [{ ko: { from: 'characters', owner: 'you', pick: { exactly: 1 } } }],
      [],
      g.find('p1', 'characters', V.c1),
    );
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(hand(g, 'p1')).toEqual([V.c5, BLUE]);
  });

  it('QA-OP07 Q14: it may be declined, and is then still available for a later removal', () => {
    const g = start();
    removeBy(g, KO);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    decline(g);
    expect(hand(g, 'p1')).toEqual([V.c5]);
    activate(g, g.find('p1', 'characters', V.c1), 'k'); // the lone candidate is K.O.'d without a prompt
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(hand(g, 'p1')).toEqual([V.c5, BLUE]);
  });

  it('is Once Per Turn: a second removal after a draw offers nothing', () => {
    const g = start();
    removeBy(g, KO);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    accept(g);
    activate(g, g.find('p1', 'characters', V.c1), 'k');
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(dec(g)?.kind).toBe('main');
    expect(hand(g, 'p1')).toEqual([V.c5, BLUE]);
  });

  it('with 6 or more cards in hand it does not activate (reading R3: Once Per Turn is not spent)', () => {
    const g = start(times(6, V.c5));
    removeBy(g, KO);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(dec(g)?.kind).toBe('main');
    expect(hand(g, 'p1')).toHaveLength(6);
  });

  it("must not fire when the opponent's effect removes your Character, or on the opponent's turn", () => {
    const g = game(
      { leader: ID, characters: [V.c1], hand: [V.c5], deck: times(5, BLUE) },
      { leader: PLAIN_BLUE, characters: [V.c2] },
      { turn: 4, activePlayer: 'p2' },
    );
    plant(g, 'p2', { ko: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } } });
    if (dec(g)?.kind === 'choose') pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(dec(g)?.kind).toBe('main');
    expect(hand(g, 'p1')).toEqual([V.c5]);
  });
});
