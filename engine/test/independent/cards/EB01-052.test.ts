/**
 * EB01-052 Viola (Character, Yellow, cost 2, 0 power, Counter +1000, {Dressrosa}, Special).
 * "[Blocker] [On Play] Choose one:
 *  - Look at all of your opponent's Life cards and place them back in their Life area in any order.
 *  - Turn all of your Life cards face-down."
 * Q&A Q20: placing the opponent's Life back: face-down cards go back face-down, face-up cards
 *   face-up (they are not turned face-down).
 * Q&A Q21: when turning my own Life face-down I cannot change the order of my Life cards.
 *
 * The two modes are told apart by their effect, not by option position: mode "order" yields an
 * `order` decision, mode "turn" changes my Life faces.
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  act,
  attack,
  blockers,
  branch,
  game,
  gameTheirs,
  kind,
  LD,
  optionChoices,
  play,
  VN,
} from './helpers-eb01-ind-g3.ts';

const ME = 'EB01-052';
const up = (card: string) => ({ card, faceUp: true });

const OPP_LIFE = [up(VN.c1), VN.c2, up(VN.c3), VN.c4];
const MY_LIFE: (string | { card: string; faceUp: boolean })[] = [
  VN.mohji,
  up(VN.gordon),
  up(VN.c5),
  VN.c6,
];

function viola(
  p1Life: (string | { card: string; faceUp: boolean })[] = MY_LIFE,
  p2Life: (string | { card: string; faceUp: boolean })[] = OPP_LIFE,
): TestGame {
  const g = game(LD.luffy, { hand: [ME], life: p1Life }, { life: p2Life });
  play(g, g.find('p1', 'hand', ME));
  return g;
}

/** Pick mode `n` ("0" or "1") of the pending `choose one`. */
function mode(g: TestGame, n: string): void {
  act(g, { type: 'pick', choice: { option: n } });
}

/** Pick the mode that yields an `order` decision; returns the game at that decision. */
function orderMode(g: TestGame): TestGame {
  for (const o of optionChoices(g)) {
    const b = branch(g);
    mode(b, o);
    if (kind(b) === 'order') return b;
  }
  throw new Error('no mode led to an order decision');
}

/** Pick the mode that does not lead to an `order` decision (the "turn face-down" mode). */
function turnMode(g: TestGame): TestGame {
  for (const o of optionChoices(g)) {
    const b = branch(g);
    mode(b, o);
    if (kind(b) !== 'order') return b;
  }
  throw new Error('every mode led to an order decision');
}

const faces = (g: TestGame, p: 'p1' | 'p2') => g.zone(p, 'life').map((c) => c.faceUp);
const lifeIds = (g: TestGame, p: 'p1' | 'p2') => g.zone(p, 'life').map((c) => c.instance);

/** Answer `order` decisions, always taking the option at `index` (0 = first listed), until another decision. */
function orderAll(g: TestGame, pick: (n: number) => number = () => 0): void {
  for (let i = 0; i < 8 && kind(g) === 'order'; i++) {
    const opts = g.legal().filter((a) => a.type === 'order');
    act(g, opts[Math.min(pick(opts.length), opts.length - 1)]!);
  }
}

describe('EB01-052 Viola', () => {
  it('[On Play]: asks to choose one of two modes', () => {
    const g = viola();
    expect(kind(g)).toBe('choose');
    expect(optionChoices(g)).toHaveLength(2);
  });

  it('[Blocker]: Viola can block an attack on my Leader', () => {
    const g = gameTheirs(LD.luffy, { characters: [ME], life: MY_LIFE }, { characters: [VN.c3] });
    attack(g, g.find('p2', 'characters', VN.c3), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
    act(g, { type: 'block', blocker: g.find('p1', 'characters', ME) });
    expect(g.zone('p1', 'life')).toHaveLength(4);
  });

  it('mode "look at the opponent Life": all 4 Life cards are offered to be placed back in the order I choose', () => {
    const g = orderMode(viola());
    expect(g.legal().filter((a) => a.type === 'order')).toHaveLength(4);
  });

  it('mode "look": I can reverse the order (the first card I name ends on top, the last at the bottom)', () => {
    const g0 = viola();
    const before = lifeIds(g0, 'p2'); // top first
    const g = orderMode(g0);
    // Always name the LAST remaining option: the original bottom goes on top, and so on.
    orderAll(g, (n) => n - 1);
    const after = lifeIds(g, 'p2');
    expect(after).toHaveLength(4);
    expect([...after].sort()).toEqual([...before].sort());
    // The options are listed top first, so naming the last one first reverses the pile.
    expect(after).toEqual([...before].reverse());
  });

  it('Q20: face-up opponent Life cards go back face-up and face-down ones face-down', () => {
    const g0 = viola();
    const byInstance = new Map(g0.zone('p2', 'life').map((c) => [c.instance, c.faceUp]));
    const g = orderMode(g0);
    orderAll(g, (n) => n - 1);
    for (const c of g.zone('p2', 'life')) expect(c.faceUp).toBe(byInstance.get(c.instance));
    expect(faces(g, 'p2').filter(Boolean)).toHaveLength(2);
  });

  it('mode "look": my own Life is not changed', () => {
    const g0 = viola();
    const mine = g0.zone('p1', 'life').map((c) => [c.instance, c.faceUp]);
    const g = orderMode(g0);
    orderAll(g);
    expect(g.zone('p1', 'life').map((c) => [c.instance, c.faceUp])).toEqual(mine);
  });

  it('mode "turn": all my Life cards become face-down', () => {
    const g = turnMode(viola());
    expect(faces(g, 'p1')).toEqual([false, false, false, false]);
  });

  it('Q21: mode "turn" keeps my Life order (no ordering decision, same cards in the same places)', () => {
    const g0 = viola();
    const before = lifeIds(g0, 'p1');
    const g = turnMode(g0);
    expect(kind(g)).not.toBe('order');
    expect(lifeIds(g, 'p1')).toEqual(before);
  });

  it('mode "turn": the opponent\'s Life is not touched', () => {
    const g0 = viola();
    const theirs = g0.zone('p2', 'life').map((c) => [c.instance, c.faceUp]);
    const g = turnMode(g0);
    expect(g.zone('p2', 'life').map((c) => [c.instance, c.faceUp])).toEqual(theirs);
  });

  it('mode "turn" with all my Life already face-down changes nothing and does not fail', () => {
    const g0 = viola([VN.mohji, VN.gordon, VN.c5, VN.c6]);
    const before = lifeIds(g0, 'p1');
    const g = turnMode(g0);
    expect(faces(g, 'p1')).toEqual([false, false, false, false]);
    expect(lifeIds(g, 'p1')).toEqual(before);
  });

  it('mode "look" with an opponent that has no Life cards: nothing to order, the effect ends', () => {
    const g0 = viola(MY_LIFE, []);
    for (const o of optionChoices(g0)) {
      const b = branch(g0);
      mode(b, o);
      orderAll(b);
      expect(kind(b)).toBe('main');
    }
  });

  it('after the On Play Viola stands on my field and the cost 2 was paid', () => {
    const g = turnMode(viola());
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ME]);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });
});
