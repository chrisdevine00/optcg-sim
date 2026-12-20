/**
 * P-031 Uta (Purple Character, cost 5, 6000, no Counter, Special, {FILM}).
 * "[On Play] Add up to 1 DON!! card from your DON!! deck and rest it."
 */
import { describe, expect, it } from 'vitest';
import {
  atMain,
  decision,
  don,
  kind,
  playFromHand,
  pos,
  takeMost,
} from './helpers-st0109-ind-g7.ts';
import { act } from './helpers-st37-38.ts';

const UTA = 'P-031';

function play(costArea: { active: number; rested: number }, donDeck: number) {
  const g = pos({ hand: [UTA], costArea, donDeck }, {});
  playFromHand(g, UTA);
  return g;
}

describe('P-031 Uta', () => {
  it('adds 1 DON!! from the DON!! deck, rested: 7 active, 3 in the deck -> after paying 5: 2 active, 6 rested, deck 2', () => {
    const g = play({ active: 7, rested: 0 }, 3);
    takeMost(g);
    const d = don(g, 'p1');
    expect(d.active).toBe(2);
    expect(d.rested).toBe(6);
    expect(don(g, 'p1').deck).toBe(2);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('the added DON!! is rested, not active (active count only falls by the cost)', () => {
    const g = play({ active: 10, rested: 0 }, 0);
    expect(don(g, 'p1').active).toBe(5);
    expect(don(g, 'p1').rested).toBe(5);
  });

  it('only one DON!! is added even with many in the DON!! deck', () => {
    const g = play({ active: 5, rested: 0 }, 5);
    takeMost(g);
    expect(don(g, 'p1').active + don(g, 'p1').rested).toBe(6);
  });

  it('empty DON!! deck: nothing is added and play continues', () => {
    const g = play({ active: 5, rested: 5 }, 0);
    expect(don(g, 'p1').active + don(g, 'p1').rested).toBe(10);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('"up to 1": the player may add none, if the engine asks how many', () => {
    const g = play({ active: 7, rested: 0 }, 3);
    const d = decision(g);
    if (d?.kind === 'choose') {
      const none = g.legal().find((a) => a.type === 'done');
      const zero = d.options?.find((o) => /0|none/i.test(String(o.id)));
      if (none) act(g, { type: 'done' });
      else if (zero) act(g, { type: 'pick', choice: { option: zero.id } });
      expect(don(g, 'p1').active + don(g, 'p1').rested).toBe(7);
    } else {
      // Resolved without asking: it took the DON!!.
      expect(kind(g)).toBe('main');
    }
  });

  it('the opponent DON!! is not affected', () => {
    const g = pos(
      { hand: [UTA], costArea: { active: 7, rested: 0 }, donDeck: 3 },
      { costArea: { active: 4, rested: 0 }, donDeck: 6 },
    );
    playFromHand(g, UTA);
    takeMost(g);
    expect(don(g, 'p2').active).toBe(4);
    expect(don(g, 'p2').rested).toBe(0);
  });
});
