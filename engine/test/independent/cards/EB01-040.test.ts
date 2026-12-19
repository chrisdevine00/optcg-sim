/**
 * EB01-040 Kyros (Leader, Black/Yellow, 5000, 4 Life, {Slash}, {Dressrosa}).
 * "[Activate: Main] [Once Per Turn] You may turn 1 card from the top of your Life cards face-up:
 *  K.O. up to 1 of your opponent's Characters with a cost of 0."
 * Q&A (EB01-040): if the card on the top of your Life cards is face-up, you cannot use this effect.
 *
 * Nothing in the card pool has a printed cost of 0, so the opponent's cost 0 Character is made by
 * playing Hina (ST06-008: [On Play] give an opponent Character -4 cost during this turn) first.
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  canActivate,
  chars,
  choose,
  chooseNone,
  game,
  kind,
  makeCostZero,
  offeredCards,
  trash,
  VN,
} from './helpers-eb01-ind-g2.ts';

const KY = 'EB01-040';

const LIFE = [VN.mohji, VN.mohji, VN.mohji, VN.mohji];

function kyros(p1: Record<string, unknown> = {}, p2: string[] = [VN.c1, VN.c2]) {
  return game(KY, { life: LIFE, ...p1 }, { characters: p2 });
}

/** Kyros with Hina in hand: p2's Sai (cost 2) becomes cost 0 for the turn. */
function withCostZero(p1: Record<string, unknown> = {}) {
  const g = kyros({ hand: [VN.hina], ...p1 }, [VN.c1, VN.c2, VN.c3]);
  makeCostZero(g, g.find('p2', 'characters', VN.c2));
  return g;
}

describe('EB01-040 Kyros', () => {
  it('the scenery works: Hina makes the Sai cost 0 (Kyros can then pick it)', () => {
    const g = withCostZero();
    expect(canActivate(g, g.leader('p1'))).toBe(true);
  });

  it('[Activate: Main]: turns the top Life card face-up and K.O.s a cost 0 Character', () => {
    const g = withCostZero();
    activate(g, g.leader('p1'));
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toEqual([VN.c1, VN.c3].sort());
    expect(trash(g, 'p2')).toEqual([VN.c2]);
    const life = g.zone('p1', 'life');
    expect(life).toHaveLength(4);
    expect(life[0]!.faceUp).toBe(true);
  });

  it('only the top Life card is turned: the others stay face-down', () => {
    const g = withCostZero();
    activate(g, g.leader('p1'));
    choose(g, [g.find('p2', 'characters', VN.c2)]);
    const life = g.zone('p1', 'life');
    expect(life.slice(1).every((c) => !c.faceUp)).toBe(true);
  });

  it('only cost 0 Characters are offered (cost 1 and cost 3 are not)', () => {
    const g = withCostZero();
    activate(g, g.leader('p1'));
    expect(offeredCards(g)).toEqual([VN.c2]);
  });

  it('"up to 1": may choose nothing, the cost (turning the Life card) is still paid', () => {
    const g = withCostZero();
    activate(g, g.leader('p1'));
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(3);
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(true);
  });

  it('Q&A: if the top Life card is already face-up the effect cannot be used', () => {
    const g = kyros({ life: [{ card: VN.mohji, faceUp: true }, VN.mohji, VN.mohji, VN.mohji] });
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('the top card being face-down but a lower one face-up does not stop it', () => {
    const g = kyros({ life: [VN.mohji, { card: VN.mohji, faceUp: true }, VN.mohji, VN.mohji] });
    expect(canActivate(g, g.leader('p1'))).toBe(true);
  });

  it('[Once Per Turn]: after one activation it cannot be activated again this turn', () => {
    const g = withCostZero();
    activate(g, g.leader('p1'));
    chooseNone(g);
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('with no Life cards there is nothing to turn face-up: cannot be activated', () => {
    const g = kyros({ life: [] });
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });
});
