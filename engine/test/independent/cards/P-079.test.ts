/**
 * P-079 Lim (Green Character, cost 2, 0 power, Counter +1000, {ODYSSEY}).
 * "[Blocker] [End of Your Turn] If you have 2 or more rested "ODYSSEY" type Characters, set this
 * Character as active."
 */
import { describe, expect, it } from 'vitest';
import { act, at, blockWith, endTurn, pos, SC2, VN } from './helpers-prest-ind-g1.ts';

const L = 'P-079';
const O = SC2.odyssey;
const rested = (card: string) => ({ card, rested: true });

/** p1 ends the turn; returns whether Lim is rested afterwards. */
function limRestedAfterEndOfTurn(p1chars: (string | { card: string; rested: boolean })[]) {
  const g = pos({ characters: p1chars });
  endTurn(g);
  return g.card(at(g, 'p1', 'characters', L)).rested;
}

describe('P-079 Lim', () => {
  it('[Blocker]: can block an attack on the Leader', () => {
    const g = pos({ characters: [L] }, { characters: [VN.c1] }, 'p2');
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c1), target: g.leader('p1') });
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === at(g, 'p1', 'characters', L)),
    ).toBe(true);
    blockWith(g, at(g, 'p1', 'characters', L));
    expect(g.life('p1')).toBe(3);
  });

  it('[End of Your Turn]: rested Lim + 1 other rested ODYSSEY (2 rested) is set active', () => {
    expect(limRestedAfterEndOfTurn([rested(L), rested(O)])).toBe(false);
  });

  it('rested Lim + 2 other rested ODYSSEY is set active too', () => {
    expect(limRestedAfterEndOfTurn([rested(L), rested(O), rested(O)])).toBe(false);
  });

  it('only Lim rested (1 rested ODYSSEY): stays rested', () => {
    expect(limRestedAfterEndOfTurn([rested(L)])).toBe(true);
  });

  it('Lim rested and the other ODYSSEY Character active: stays rested', () => {
    expect(limRestedAfterEndOfTurn([rested(L), O])).toBe(true);
  });

  it('rested Characters that are not ODYSSEY do not count', () => {
    expect(limRestedAfterEndOfTurn([rested(L), rested(VN.c1)])).toBe(true);
  });

  it("the opponent's rested ODYSSEY Characters do not count", () => {
    const g = pos({ characters: [rested(L)] }, { characters: [rested(O), rested(O)] });
    endTurn(g);
    expect(g.card(at(g, 'p1', 'characters', L)).rested).toBe(true);
  });
});
