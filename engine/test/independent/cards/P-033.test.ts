/**
 * P-033 Monkey.D.Luffy (Blue Character, cost 4, 5000, Counter +1000, {Straw Hat Crew}).
 * "[Activate: Main] You may place this Character at the bottom of the owner's deck: Draw 1 card."
 * Q&A: with 1 card in the deck, placing this Character at the bottom is a cost paid before the draw,
 * so the deck is never empty and you do not lose.
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  accept,
  act,
  decline,
  restedDon,
  activeDon,
  at,
  atMain,
  canActivate,
  chars,
  hand,
  kind,
  pos,
  result,
  VN,
} from './helpers-st0109-ind-g7.ts';

const L = 'P-033';

/** Activate the ability; returns whether the engine asked "you may ...". Then accept or decline. */
function use(g: ReturnType<typeof pos>, yes: boolean) {
  const card = at(g, 'p1', 'characters', L);
  const [ability] = abilities(g, card);
  act(g, { type: 'activate', card, ability: ability! });
  if (kind(g) === 'optional') (yes ? accept : decline)(g);
}

describe('P-033 Monkey.D.Luffy', () => {
  it('is offered as an [Activate: Main] on your turn', () => {
    const g = pos({ characters: [L] }, {});
    expect(canActivate(g, at(g, 'p1', 'characters', L))).toBe(true);
  });

  it('places itself at the bottom of your deck and draws 1 (the card that was on top)', () => {
    const g = pos({ characters: [L], deck: [VN.c2, VN.c3, VN.c4] }, {});
    use(g, true);
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([VN.c2]);
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual([VN.c3, VN.c4, L]);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('Q&A: with 1 card in the deck, the Character goes under first, the draw leaves 1 card and you do not lose', () => {
    const g = pos({ characters: [L], deck: [VN.c2] }, {});
    use(g, true);
    expect(hand(g, 'p1')).toEqual([VN.c2]);
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual([L]);
    expect(result(g)).toBeFalsy();
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('no [Once Per Turn]: two copies can each be used in the same turn', () => {
    const g = pos({ characters: [L, L], deck: [VN.c2, VN.c3, VN.c4] }, {});
    use(g, true);
    use(g, true);
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([VN.c2, VN.c3]);
  });

  it('a Character played this turn can still be activated (not an attack)', () => {
    const g = pos({ characters: [{ card: L, playedThisTurn: true }], deck: [VN.c2, VN.c3] }, {});
    expect(canActivate(g, at(g, 'p1', 'characters', L))).toBe(true);
    use(g, true);
    expect(hand(g, 'p1')).toEqual([VN.c2]);
  });

  it('it cannot be activated on the opponent turn', () => {
    const g = pos({ characters: [L] }, {}, 'p2');
    expect(abilities(g, at(g, 'p1', 'characters', L))).toEqual([]);
  });

  it('DON!! attached to it return to the cost area rested', () => {
    const g = pos(
      {
        characters: [{ card: L, don: 2 }],
        costArea: { active: 8, rested: 0 },
        deck: [VN.c2, VN.c3],
      },
      {},
    );
    use(g, true);
    expect(chars(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck').map((c) => c.card)).toEqual([VN.c3, L]);
    expect(activeDon(g, 'p1')).toBe(8);
    expect(restedDon(g, 'p1')).toBe(2);
  });
});
