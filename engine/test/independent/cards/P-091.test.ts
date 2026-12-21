/**
 * P-091 Shirahoshi (Green Character, cost 4, 0 power, Counter +1000, {Merfolk}/{Fish-Man Island}).
 * "[On Play] Play up to 1 "Neptunian" or "Fish-Man Island" type Character card with a cost of 5 or
 *  less from your hand.
 *  [Activate: Main] You may rest this Character: Up to 1 of your "Neptunian" type Characters can
 *  attack Characters on the turn in which it is played."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  at,
  canAttack,
  chars,
  choose,
  chooseNone,
  hand,
  kind,
  offered,
  playFromHand,
  pos,
  S,
  VN,
} from './helpers-prest-ind-g2.ts';

const U = 'P-091';

describe('P-091 Shirahoshi [On Play]', () => {
  const HAND = [U, S.nep4, S.fmi5, S.nep6, VN.c3, S.bm2];

  it('offers {Neptunian} and {Fish-Man Island} Characters with cost 5 or less only', () => {
    const g = pos({ hand: HAND });
    playFromHand(g, U);
    expect(kind(g)).toBe('choose');
    // nep4 (Neptunian, cost 4) and fmi5 (Fish-Man Island, cost 5, the boundary); not nep6 (cost 6), not other types.
    expect(offered(g)).toEqual([S.nep4, S.fmi5].sort());
  });

  it('plays the chosen Character for free', () => {
    const g = pos({ hand: HAND });
    playFromHand(g, U);
    choose(g, [at(g, 'p1', 'hand', S.fmi5)]);
    expect(chars(g, 'p1')).toEqual([U, S.fmi5]);
    expect(hand(g)).toEqual([S.nep4, S.nep6, VN.c3, S.bm2]);
  });

  it('"up to 1": may play nothing', () => {
    const g = pos({ hand: HAND });
    playFromHand(g, U);
    chooseNone(g);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('with no eligible Character in hand nothing happens', () => {
    const g = pos({ hand: [U, S.nep6, VN.c3] });
    playFromHand(g, U);
    // The engine may show an empty pick (only "done"); either way nothing is played.
    expect(offered(g)).toEqual([]);
    chooseNone(g);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(hand(g)).toEqual([S.nep6, VN.c3]);
  });
});

describe('P-091 Shirahoshi [Activate: Main]', () => {
  const field = (extra: Record<string, unknown> = {}) =>
    pos(
      {
        characters: [U, { card: S.nep4, playedThisTurn: true }, S.fmi5, S.nep6],
        ...extra,
      },
      { characters: [{ card: VN.c3, rested: true }] },
    );

  it('the chosen {Neptunian} Character can attack a Character on the turn it is played', () => {
    const g = field();
    const nep = at(g, 'p1', 'characters', S.nep4);
    const target = at(g, 'p2', 'characters', VN.c3);
    expect(canAttack(g, nep, target)).toBe(false);
    activate(g, at(g, 'p1', 'characters', U));
    choose(g, [nep]);
    expect(canAttack(g, nep, target)).toBe(true);
  });

  it('it may attack Characters only: the Leader is still not a legal target', () => {
    const g = field();
    const nep = at(g, 'p1', 'characters', S.nep4);
    activate(g, at(g, 'p1', 'characters', U));
    choose(g, [nep]);
    expect(canAttack(g, nep, g.leader('p2'))).toBe(false);
  });

  it('rests Shirahoshi as the cost', () => {
    const g = field();
    activate(g, at(g, 'p1', 'characters', U));
    expect(g.card(at(g, 'p1', 'characters', U)).rested).toBe(true);
  });

  it('only {Neptunian} Characters are offered (not a {Fish-Man Island} one, nor Shirahoshi)', () => {
    const g = field();
    activate(g, at(g, 'p1', 'characters', U));
    expect(offered(g)).toEqual([S.nep4, S.nep6].sort());
  });

  it('"up to 1": may choose nobody, and then nobody gets the attack permission', () => {
    const g = field();
    activate(g, at(g, 'p1', 'characters', U));
    chooseNone(g);
    expect(canAttack(g, at(g, 'p1', 'characters', S.nep4), at(g, 'p2', 'characters', VN.c3))).toBe(
      false,
    );
  });

  it('only one Character gets it: a second {Neptunian} played this turn still cannot attack', () => {
    const g = pos(
      {
        characters: [
          U,
          { card: S.nep4, playedThisTurn: true },
          { card: S.nep6, playedThisTurn: true },
        ],
      },
      { characters: [{ card: VN.c3, rested: true }] },
    );
    activate(g, at(g, 'p1', 'characters', U));
    choose(g, [at(g, 'p1', 'characters', S.nep4)]);
    expect(canAttack(g, at(g, 'p1', 'characters', S.nep6), at(g, 'p2', 'characters', VN.c3))).toBe(
      false,
    );
  });

  it('a rested Shirahoshi cannot activate it', () => {
    const g = pos({ characters: [{ card: U, rested: true }, S.nep4] });
    expect(abilities(g, at(g, 'p1', 'characters', U))).toEqual([]);
  });

  it('combined: Shirahoshi plays a {Neptunian} from hand, then rests to let it attack a Character at once', () => {
    const g = pos({ hand: [U, S.nep4] }, { characters: [{ card: VN.c3, rested: true }] });
    playFromHand(g, U);
    choose(g, [at(g, 'p1', 'hand', S.nep4)]);
    activate(g, at(g, 'p1', 'characters', U));
    choose(g, [at(g, 'p1', 'characters', S.nep4)]);
    expect(canAttack(g, at(g, 'p1', 'characters', S.nep4), at(g, 'p2', 'characters', VN.c3))).toBe(
      true,
    );
  });
});
