/**
 * OP07-087 Baskerville (Character, Black, cost 3, 3000, Counter 2000, type World Government).
 *
 * Card text: "[Your Turn] If your opponent has a Character with a cost of 0, this Character gains +3000
 * power."
 *
 * Rules: a permanent effect re-evaluated continuously (CR 8-1-3-3); active only on its controller's
 * turn. No Character has a printed cost of 0, so the condition is met by a cost reduction (here
 * OP07-086 Spandam, OP07-082 Captain John and OP07-080 Kaku, which last until end of turn). Only
 * the opponent's Characters count; a Leader has no cost.
 */
import { describe, expect, it } from 'vitest';
import { endTurn, play } from '../helpers.ts';
import {
  accept,
  BLUE,
  choose,
  myTurn,
  offered,
  payWith,
  RED,
  side,
  theirTurn,
  VAN,
} from './kit.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(hand: string[], p2: string[], p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(G3.luffy, BLUE, {
      hand,
      characters: [C.baskerville],
      costArea: { active: 4, rested: 0 },
      ...p1,
    }),
    side(G3.luffy, RED, { characters: p2 }),
  );
}

const base = (g: ReturnType<typeof game>) => g.find('p1', 'characters', C.baskerville);

describe('OP07-087 Baskerville: [Your Turn] +3000 while the opponent has a cost-0 Character', () => {
  it('no cost-0 Character: 3000 power', () => {
    const g = game([], [VAN.mohji]);
    expect(g.power(base(g))).toBe(3000);
  });

  it('with an opposing Character at cost 0 (Mohji cost 1 reduced by Captain John): 6000 power', () => {
    const g = game([C.john], [VAN.mohji]);
    play(g, g.find('p1', 'hand', C.john));
    choose(g, [g.find('p2', 'characters', VAN.mohji)]);
    expect(g.power(base(g))).toBe(6000);
  });

  it('cost 1 is not cost 0: Sai (cost 2) reduced by John to 1 gives no bonus', () => {
    const g = game([C.john], [VAN.sai]);
    play(g, g.find('p1', 'hand', C.john));
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    expect(g.power(base(g))).toBe(3000);
  });

  it('Spandam’s −2 takes Sai (cost 2) to 0 and turns the bonus on', () => {
    const g = game([C.spandam], [VAN.sai]);
    play(g, g.find('p1', 'hand', C.spandam));
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    expect(g.power(base(g))).toBe(6000);
  });

  it('Kaku’s −3 takes Marco (cost 3) to 0 and turns the bonus on', () => {
    const g = game([C.kaku], [VAN.marco], { trash: ['OP03-082', 'OP03-087'] });
    play(g, g.find('p1', 'hand', C.kaku));
    if (offered(g, 'p1')) accept(g);
    payWith(g, [g.find('p1', 'trash', 'OP03-082'), g.find('p1', 'trash', 'OP03-087')]);
    for (let i = 0; i < 4 && g.legal().some((a) => a.type === 'order'); i++)
      g.act(g.legal().find((a) => a.type === 'order')!);
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(g.power(base(g))).toBe(6000);
  });

  it('the opposing Leader (no cost) does not count: 3000', () => {
    const g = game([], []);
    expect(g.power(base(g))).toBe(3000);
  });

  it('the bonus lasts only while the condition holds: it ends with the cost reduction at end of turn', () => {
    const g = game([C.john], [VAN.mohji]);
    play(g, g.find('p1', 'hand', C.john));
    choose(g, [g.find('p2', 'characters', VAN.mohji)]);
    expect(g.power(base(g))).toBe(6000);
    endTurn(g);
    expect(g.power(base(g))).toBe(3000);
  });

  it('only on my turn: on the opponent’s turn there is no bonus', () => {
    const g = theirTurn(
      side(G3.luffy, BLUE, { characters: [C.baskerville] }),
      side(G3.luffy, RED, { characters: [VAN.mohji] }),
    );
    expect(g.power(g.find('p1', 'characters', C.baskerville))).toBe(3000);
  });
});
