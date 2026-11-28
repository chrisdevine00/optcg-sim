/**
 * OP08-067 Charlotte Pudding (Character, Purple, cost 3, 4000, Counter +1000, Big Mom Pirates).
 *
 * Card text:
 *   "[Your Turn] [Once Per Turn] When a DON!! card on your field is returned to your DON!! deck,
 *    add up to 1 DON!! card from your DON!! deck and rest it."
 *
 * Scenery that returns DON!! (read from card data):
 * - OP09-077 Event, cost 2: [Main] DON!! −2: K.O. up to 1 opposing Character with 6000 power or less.
 * - OP09-064 Character, cost 5: [On Play] DON!! −1: set a "Kid Pirates" Leader active (no-op here).
 * - OP16-074 Character, cost 8, 10000: [On Play] (Impel Down Leader) the opponent returns 1 DON!!;
 *   [On K.O.] the opponent returns 4 DON!!.
 * - OP02-071 Magellan: purple Impel Down Leader, scenery for OP16-074.
 *
 * Rules relied on:
 * - Card text: [Your Turn] is only the owner's turn; [Once Per Turn] is one use per turn.
 * - "up to 1": the player may add 0 or 1 (CR 8-4-4-1).
 * - One instruction returning several DON!! is one trigger (and [Once Per Turn] caps it anyway).
 */
import { describe, expect, it } from 'vitest';
import { type PlayerSpec } from '@optcg/engine';
import { act, attack, decision, noDefence, passBlock, play } from '../helpers.ts';
import {
  donOf,
  donOnField,
  kind,
  LEAD,
  myTurn,
  PURPLE,
  RED,
  settleYes,
  side,
  theirTurn,
  VAN,
} from './kit.ts';
import type { TestGame } from '../../fixtures/index.ts';

const PUDDING = 'OP08-067';
const MINUS2_EVENT = 'OP09-077';
const MINUS1_CHAR = 'OP09-064';
const IMPEL = 'OP16-074';
const MAGELLAN = 'OP02-071';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(LEAD.shanks, PURPLE, {
      characters: [PUDDING],
      hand: [MINUS2_EVENT, MINUS1_CHAR],
      costArea: { active: 6, rested: 0 },
      ...p1,
    }),
    side(LEAD.luffy, RED, { characters: [VAN.mohji], ...p2 }),
  );
}

/** Answer every decision p1 owes until the turn is back at Main, optionally declining Pudding's own. */
function settle(g: TestGame, declinePudding = false) {
  for (let i = 0; i < 30; i++) {
    const d = decision(g);
    if (!d || d.player !== 'p1') return;
    if (d.kind === 'optional') {
      act(g, { type: 'optional', accept: !(declinePudding && d.source?.card === PUDDING) });
    } else if (d.kind === 'choose') {
      // Pudding asks "how many rested DON!! will you add (up to 1)?" as options "1" / "0".
      const zero = g
        .legal()
        .find(
          (a) =>
            a.type === 'pick' &&
            typeof a.choice === 'object' &&
            'option' in a.choice &&
            a.choice.option === '0',
        );
      const pick =
        declinePudding && d.source?.card === PUDDING && zero
          ? zero
          : g.legal().find((a) => a.type === 'pick');
      if (pick) g.act(pick);
      else act(g, { type: 'done' });
    } else if (d.kind === 'order') {
      g.act(g.legal().find((a) => a.type === 'order')!);
    } else return;
  }
}

function cast(g: TestGame, card: string, declinePudding = false) {
  play(g, g.find('p1', 'hand', card));
  settle(g, declinePudding);
}

describe('OP08-067 Charlotte Pudding: [Your Turn] [Once Per Turn] DON!! returned → add 1 rested DON!!', () => {
  it('fires on your turn when your own DON!! −2 returns DON!!: +1 rested DON!!', () => {
    const g = game();
    cast(g, MINUS2_EVENT);
    // 6 active; 2 rested for the cost, 2 returned (deck 4 → 6), Pudding adds 1 rested (deck 5).
    expect(donOnField(g, 'p1')).toBe(5);
    expect(donOf(g, 'p1').deck).toBe(5);
    expect(kind(g)).toBe('main');
  });

  it('fires for a single DON!! returned by a DON!! −1 cost', () => {
    const g = game();
    cast(g, MINUS1_CHAR);
    // 5 rested for the cost, 1 returned (deck 4 → 5), Pudding adds 1 (deck 4).
    expect(donOnField(g, 'p1')).toBe(6);
    expect(donOf(g, 'p1').deck).toBe(4);
  });

  it('the added DON!! is rested, not active', () => {
    const g = game({ costArea: { active: 2, rested: 0 } });
    cast(g, MINUS2_EVENT);
    // Both DON!! paid the cost and were returned: the only DON!! left is the added one.
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 1, deck: 9 });
  });

  it('"up to 1": the owner may add nothing', () => {
    const g = game({ costArea: { active: 2, rested: 0 } });
    cast(g, MINUS2_EVENT, true);
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 0, deck: 10 });
  });

  it('one instruction returning 2 DON!! adds only 1', () => {
    const g = game({ costArea: { active: 8, rested: 0 } });
    cast(g, MINUS2_EVENT);
    expect(donOnField(g, 'p1')).toBe(7);
    expect(donOf(g, 'p1').deck).toBe(3);
  });

  it('[Once Per Turn]: a second return in the same turn adds nothing', () => {
    const g = game({ costArea: { active: 10, rested: 0 } });
    cast(g, MINUS2_EVENT);
    expect(donOnField(g, 'p1')).toBe(9);
    expect(donOf(g, 'p1').deck).toBe(1);
    cast(g, MINUS1_CHAR);
    // 1 more DON!! returned, nothing added.
    expect(donOnField(g, 'p1')).toBe(8);
    expect(donOf(g, 'p1').deck).toBe(2);
  });

  it('fires when the opponent’s effect returns your DON!! during your turn', () => {
    // p2's Impel Down Character is rested; p1's Shiki (10000) K.O.s it, so p1 returns 4 DON!!.
    const g = game(
      { characters: [PUDDING, VAN.shiki8], hand: [], costArea: { active: 6, rested: 0 } },
      { characters: [{ card: IMPEL, rested: true }] },
    );
    attack(g, g.find('p1', 'characters', VAN.shiki8), g.find('p2', 'characters', IMPEL));
    passBlock(g);
    noDefence(g);
    settle(g);
    // Returned 4 (deck 4 → 8), Pudding added 1 rested (deck 7).
    expect(donOnField(g, 'p1')).toBe(3);
    expect(donOf(g, 'p1').deck).toBe(7);
  });

  it('[Your Turn]: DON!! of yours returned on the opponent’s turn adds nothing', () => {
    const g = theirTurn(
      side(LEAD.shanks, PURPLE, { characters: [PUDDING], costArea: { active: 4, rested: 0 } }),
      side(MAGELLAN, RED, { hand: [IMPEL], costArea: { active: 8, rested: 0 } }),
    );
    play(g, g.find('p2', 'hand', IMPEL));
    settleYes(g, 'p2');
    settleYes(g, 'p1');
    expect(donOnField(g, 'p1')).toBe(3);
    expect(donOf(g, 'p1').deck).toBe(7);
  });

  it('does not fire for the opponent’s DON!! returned during your turn', () => {
    const g = game(
      { leader: MAGELLAN, hand: [IMPEL], costArea: { active: 9, rested: 0 } },
      { costArea: { active: 4, rested: 0 } },
    );
    cast(g, IMPEL);
    // p2 returned 1 DON!!; p1 paid 8 and has 1 active: nothing was added.
    expect(donOf(g, 'p2')).toMatchObject({ active: 3, deck: 7 });
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, rested: 8, deck: 1 });
  });

  it('does nothing when Pudding is not on your field', () => {
    const g = game({ characters: [], costArea: { active: 2, rested: 0 } });
    cast(g, MINUS2_EVENT);
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 0, deck: 10 });
  });

  it('with an empty DON!! deck before the return, the returned DON!! can be added back, rested', () => {
    const g = game({ costArea: { active: 10, rested: 0 } });
    expect(donOf(g, 'p1').deck).toBe(0);
    cast(g, MINUS2_EVENT);
    expect(donOnField(g, 'p1')).toBe(9);
    expect(donOf(g, 'p1').deck).toBe(1);
  });
});
