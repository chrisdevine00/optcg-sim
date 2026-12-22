/** OP08-046 Shakuyaku. */
import { describe, expect, it } from 'vitest';
import { BLUE, dec, hand, pick, times, V } from './helpers.ts';
import { M1, mk, RED, rested } from './helpers-op08g2.ts';
import { payCost, plant } from './helpers-op15g2.ts';

const ID = 'OP08-046';
const KO = { ko: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } } };
const BOUNCE_OWN = {
  move: {
    what: {
      from: 'characters',
      owner: 'you',
      filter: { not: { name: 'Shakuyaku' } },
      pick: { exactly: 1 },
    },
    to: { zone: 'hand' },
  },
};
const board = (oppHand: number, shaku: object | string = ID) =>
  mk(
    RED,
    { characters: [shaku as string, M1] },
    { characters: [V.c1, V.c2], hand: times(oppHand, BLUE), deck: [V.c3, V.c4] },
  );
const shakuRested = (g: ReturnType<typeof board>) => g.card(g.find('p1', 'characters', ID)).rested;

describe('OP08-046 Shakuyaku', () => {
  it("[Your Turn][OPT] when your effect removes a Character: with 5 or more cards in the opponent's hand, they place 1 at the bottom of their deck, then Shakuyaku is rested", () => {
    const g = board(5);
    plant(g, 'p1', KO);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(dec(g)?.kind).toBe('choose');
    expect(dec(g)?.player).toBe('p2'); // the opponent chooses the card
    pick(g, [g.find('p2', 'hand', BLUE)]);
    expect(g.zone('p2', 'hand')).toHaveLength(4);
    expect(g.zone('p2', 'deck').at(-1)!.card).toBe(BLUE);
    expect(g.zone('p2', 'deck')).toHaveLength(3);
    expect(shakuRested(g)).toBe(true);
  });

  it('with 4 or fewer cards in the opponent hand nothing happens and Shakuyaku stays active (reading R2)', () => {
    const g = board(4);
    plant(g, 'p1', KO);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p2', 'hand')).toHaveLength(4);
    expect(shakuRested(g)).toBe(false);
  });

  it('a Character of yours removed by your effect counts too ("a Character")', () => {
    const g = board(5);
    plant(g, 'p1', BOUNCE_OWN);
    expect(dec(g)?.player).toBe('p2');
    pick(g, [g.find('p2', 'hand', BLUE)]);
    expect(hand(g, 'p1')).toEqual([M1]);
    expect(shakuRested(g)).toBe(true);
  });

  it('owner (2026-12-21): a Character removed as a cost does not trigger her (a cost is not an effect)', () => {
    const g = board(5);
    payCost(g, 'p1', [{ move: BOUNCE_OWN.move.what, to: BOUNCE_OWN.move.to }]);
    if (dec(g)?.kind === 'choose' && dec(g)?.player === 'p1')
      pick(g, [g.find('p1', 'characters', M1)]);
    expect(hand(g, 'p1')).toContain(M1); // the cost was paid
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p2', 'hand')).toHaveLength(5);
    expect(shakuRested(g)).toBe(false);
  });

  it('owner (2026-12-21): with 4 or fewer cards nothing happens and Once Per Turn is not used; a later removal with 5 still triggers her', () => {
    const g = board(4);
    plant(g, 'p1', KO);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(dec(g)?.kind).toBe('main');
    plant(g, 'p1', { draw: 1, player: 'opponent' });
    expect(g.zone('p2', 'hand')).toHaveLength(5);
    plant(g, 'p1', KO); // the lone candidate is K.O.'d without a prompt
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(dec(g)?.player).toBe('p2');
    pick(g, [g.find('p2', 'hand', BLUE)]);
    expect(g.zone('p2', 'hand')).toHaveLength(4);
    expect(shakuRested(g)).toBe(true);
  });

  it('QA-OP08 Q13: usable when already rested (the hand card is still placed)', () => {
    const g = board(5, rested(ID));
    plant(g, 'p1', KO);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    pick(g, [g.find('p2', 'hand', BLUE)]);
    expect(g.zone('p2', 'hand')).toHaveLength(4);
  });

  it('[Once Per Turn]: a second removal in the same turn does nothing more', () => {
    const g = board(6);
    plant(g, 'p1', KO);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    pick(g, [g.find('p2', 'hand', BLUE)]);
    expect(g.zone('p2', 'hand')).toHaveLength(5);
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'planted' });
    expect(g.zone('p2', 'characters')).toHaveLength(0); // the lone candidate was K.O.'d without a prompt
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p2', 'hand')).toHaveLength(5);
  });
});
