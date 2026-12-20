/**
 * ST08-004 Koby (Black Character, cost 4, 1000, Counter +1000, {Navy}).
 * "[Activate: Main] You may rest this Character: K.O. up to 1 of your opponent's Characters with a cost of 2 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  accept,
  act,
  at,
  atMain,
  canActivate,
  chars,
  choose,
  chooseNone,
  endTurn,
  kind,
  offered,
  pos,
  trash,
  VN,
} from './helpers-st0109-ind-g5.ts';

const U = 'ST08-004';

function use(g: ReturnType<typeof pos>) {
  const c = at(g, 'p1', 'characters', U);
  act(g, { type: 'activate', card: c, ability: abilities(g, c)[0]! });
  if (kind(g) === 'optional') accept(g);
}
const game = (p1: Parameters<typeof pos>[0] = {}) =>
  pos({ characters: [U], ...p1 }, { characters: [VN.c1, VN.c2, VN.c3, VN.c4] });

describe('ST08-004 Koby', () => {
  it('offers only opponent Characters with cost 2 or less (the boundary cost 2 is included, 3 is not)', () => {
    const g = game();
    use(g);
    expect(offered(g)).toEqual([VN.c1, VN.c2].sort());
  });

  it("K.O.s the chosen Character: it goes to its owner's trash", () => {
    const g = game();
    use(g);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2').sort()).toEqual([VN.c1, VN.c3, VN.c4].sort());
    expect(trash(g, 'p2')).toEqual([VN.c2]);
  });

  it('K.O.s a cost 1 Character too', () => {
    const g = game();
    use(g);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(trash(g, 'p2')).toEqual([VN.c1]);
  });

  it('rests Koby as the cost', () => {
    const g = game();
    use(g);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(g.card(at(g, 'p1', 'characters', U)).rested).toBe(true);
  });

  it('"up to 1": may K.O. nobody; Koby is still rested', () => {
    const g = game();
    use(g);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(4);
    expect(g.card(at(g, 'p1', 'characters', U)).rested).toBe(true);
    expect(atMain(g)).toBe(true);
  });

  it("only 1 Character is K.O.'d per activation", () => {
    const g = game();
    use(g);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(chars(g, 'p2')).toHaveLength(3);
  });

  it('your own Characters are never offered', () => {
    const g = game({ characters: [U, VN.c1] });
    use(g);
    const own = at(g, 'p1', 'characters', VN.c1);
    expect(g.legal().some((a) => a.type === 'pick' && a.choice === own)).toBe(false);
  });

  it('cannot be activated while rested', () => {
    const g = game({ characters: [{ card: U, rested: true }] });
    expect(canActivate(g, at(g, 'p1', 'characters', U))).toBe(false);
  });

  it('can be activated the turn it was played (resting is a cost, not an attack)', () => {
    const g = game({ characters: [{ card: U, playedThisTurn: true }] });
    expect(canActivate(g, at(g, 'p1', 'characters', U))).toBe(true);
  });

  it("with no opponent Character of cost 2 or less nothing can be K.O.'d", () => {
    const g = pos({ characters: [U] }, { characters: [VN.c3, VN.c4] });
    use(g);
    if (kind(g) === 'choose') expect(offered(g)).toEqual([]);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('is usable again on the next own turn after it untaps', () => {
    const g = game();
    use(g);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    endTurn(g);
    endTurn(g);
    expect(kind(g)).toBe('main');
    expect(canActivate(g, at(g, 'p1', 'characters', U))).toBe(true);
  });
});
