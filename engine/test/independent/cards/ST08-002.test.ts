/**
 * ST08-002 Uta (Black Character, cost 2, 3000, {FILM}).
 * "This Character cannot be K.O.'d in battle by Leaders.
 *  [Activate: Main] You may rest this Character: Give up to 1 of your opponent's Characters -2 cost during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  accept,
  act,
  at,
  attack,
  canActivate,
  chars,
  choose,
  chooseNone,
  endTurn,
  kind,
  offered,
  playFromHand,
  pos,
  resolveHits,
  trash,
  VN,
} from './helpers-st0109-ind-g5.ts';

const U = 'ST08-002';
const PISTOL = 'ST08-015';

function use(g: ReturnType<typeof pos>) {
  const c = at(g, 'p1', 'characters', U);
  act(g, { type: 'activate', card: c, ability: abilities(g, c)[0]! });
  if (kind(g) === 'optional') accept(g);
}
const costOf = (g: ReturnType<typeof pos>, id: string) => g.card(id).cost;

describe('ST08-002 Uta', () => {
  it("cannot be K.O.'d in battle by a Leader: the Leader's attack on rested Uta changes nothing", () => {
    const g = pos({ characters: [{ card: U, rested: true }] }, {}, 'p2');
    attack(g, g.leader('p2'), at(g, 'p1', 'characters', U));
    resolveHits(g);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('a Leader with much more power still cannot K.O. her', () => {
    const g = pos({ characters: [{ card: U, rested: true }] }, { leader: 'OP02-001' }, 'p2');
    attack(g, g.leader('p2'), at(g, 'p1', 'characters', U));
    resolveHits(g);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it("control: an opponent's Character with enough power does K.O. her in battle", () => {
    const g = pos({ characters: [{ card: U, rested: true }] }, { characters: [VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), at(g, 'p1', 'characters', U));
    resolveHits(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([U]);
  });

  it('can still be K.O.\'d by an effect (the protection is only "in battle by Leaders")', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c1], hand: [PISTOL] }, 'p2');
    playFromHand(g, PISTOL);
    choose(g, [at(g, 'p1', 'characters', U)]);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('[Activate: Main] rests Uta and gives an opponent Character -2 cost', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c4] });
    use(g);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(costOf(g, at(g, 'p2', 'characters', VN.c4))).toBe(2);
    expect(g.card(at(g, 'p1', 'characters', U)).rested).toBe(true);
  });

  it("only the opponent's Characters are offered", () => {
    const g = pos({ characters: [U, VN.c1] }, { characters: [VN.c4, VN.c3] });
    use(g);
    expect(offered(g)).toEqual([VN.c3, VN.c4].sort());
  });

  it('"up to 1": may choose nobody (Uta is still rested)', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c4] });
    use(g);
    chooseNone(g);
    expect(costOf(g, at(g, 'p2', 'characters', VN.c4))).toBe(4);
    expect(g.card(at(g, 'p1', 'characters', U)).rested).toBe(true);
  });

  it('only 1 Character gets the reduction', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c4, VN.c5] });
    use(g);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(costOf(g, at(g, 'p2', 'characters', VN.c5))).toBe(5);
  });

  it('the reduction ends with the turn', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c4] });
    use(g);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    endTurn(g);
    expect(costOf(g, at(g, 'p2', 'characters', VN.c4))).toBe(4);
  });

  it('a cost cannot go below 0', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c1] });
    use(g);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(costOf(g, at(g, 'p2', 'characters', VN.c1))).toBe(0);
  });

  it('combo: -2 cost brings a cost 4 Character into reach of "K.O. cost 2 or less"', () => {
    const g = pos({ characters: [U], hand: [PISTOL] }, { characters: [VN.c4] });
    use(g);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    playFromHand(g, PISTOL);
    expect(offered(g)).toEqual([VN.c4]);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('cannot be activated while rested, can be on the turn it was played', () => {
    const rested = pos({ characters: [{ card: U, rested: true }] }, { characters: [VN.c4] });
    expect(canActivate(rested, at(rested, 'p1', 'characters', U))).toBe(false);
    const fresh = pos({ characters: [{ card: U, playedThisTurn: true }] }, { characters: [VN.c4] });
    expect(canActivate(fresh, at(fresh, 'p1', 'characters', U))).toBe(true);
  });
});
