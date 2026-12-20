/**
 * ST07-009 Charlotte Mont-d'or (Yellow Character, cost 3, 4000, Counter +1000, {Big Mom Pirates}).
 * "[Activate: Main] You may rest this Character and add 1 card from the top or bottom of your Life cards to
 * your hand: K.O. up to 1 of your opponent's Characters with a cost of 3 or less.
 * [Trigger] You may trash 1 card from your hand: Play this card."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  accept,
  act,
  at,
  atMain,
  attack,
  canActivate,
  chars,
  choose,
  chooseNone,
  hand,
  kind,
  LIFE,
  offered,
  option,
  passBlock,
  pos,
  trash,
  VN,
} from './helpers-st0109-ind-g5.ts';

const U = 'ST07-009';
const lifeIds = (g: ReturnType<typeof pos>) => g.zone('p1', 'life').map((c) => c.card);

/** p1 has Mont-d'or and 3 Life; p2 has Characters of cost 1, 3, 4 (2 is added where noted). */
function game(extra: Parameters<typeof pos>[0] = {}) {
  return pos({ characters: [U], life: [...LIFE], ...extra }, { characters: [VN.c1, VN.c3, VN.c4] });
}

/** Start the activation and pick the top or bottom Life card. */
function start(g: ReturnType<typeof pos>, which: 'top' | 'bottom' = 'top') {
  const c = at(g, 'p1', 'characters', U);
  act(g, { type: 'activate', card: c, ability: abilities(g, c)[0]! });
  if (kind(g) === 'optional') accept(g);
  option(g, which);
}

describe("ST07-009 Charlotte Mont-d'or", () => {
  it('[Activate: Main] rests it, takes the TOP Life card to hand, K.O.s a cost 3 Character', () => {
    const g = game();
    start(g, 'top');
    expect(g.card(at(g, 'p1', 'characters', U)).rested).toBe(true);
    expect(lifeIds(g)).toEqual([LIFE[1], LIFE[2]]);
    expect(hand(g)).toEqual([LIFE[0]]);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(chars(g, 'p2').sort()).toEqual([VN.c1, VN.c4].sort());
    expect(trash(g, 'p2')).toEqual([VN.c3]);
  });

  it('may take the BOTTOM Life card instead', () => {
    const g = game();
    start(g, 'bottom');
    expect(lifeIds(g)).toEqual([LIFE[0], LIFE[1]]);
    expect(hand(g)).toEqual([LIFE[2]]);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(chars(g, 'p2').sort()).toEqual([VN.c3, VN.c4].sort());
  });

  it('offers only opponent Characters with cost 3 or less (the 4 cost one is not offered)', () => {
    const g = game();
    start(g);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c1, VN.c3].sort());
  });

  it('does not offer your own Characters as targets', () => {
    const g = game({ characters: [U, VN.c1] });
    start(g);
    expect(offered(g)).toEqual([VN.c1, VN.c3].sort());
    const own = at(g, 'p1', 'characters', VN.c1);
    expect(g.legal().some((a) => a.type === 'pick' && a.choice === own)).toBe(false);
  });

  it('"up to 1": may K.O. nothing, but the cost is already paid', () => {
    const g = game();
    start(g);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(3);
    expect(g.card(at(g, 'p1', 'characters', U)).rested).toBe(true);
    expect(g.life('p1')).toBe(2);
    expect(hand(g)).toHaveLength(1);
  });

  it('can be activated the turn it was played (resting is a cost, not an attack)', () => {
    const g = pos(
      { characters: [{ card: U, playedThisTurn: true }], life: [...LIFE] },
      { characters: [VN.c1] },
    );
    expect(canActivate(g, at(g, 'p1', 'characters', U))).toBe(true);
  });

  it('cannot be activated while rested', () => {
    const g = pos(
      { characters: [{ card: U, rested: true }], life: [...LIFE] },
      { characters: [VN.c1] },
    );
    expect(canActivate(g, at(g, 'p1', 'characters', U))).toBe(false);
  });

  it('cannot be activated with 0 Life cards (the cost cannot be paid)', () => {
    const g = pos({ characters: [U], life: [] }, { characters: [VN.c1] });
    expect(canActivate(g, at(g, 'p1', 'characters', U))).toBe(false);
    expect(chars(g, 'p2')).toEqual([VN.c1]);
  });

  it('is once-per-rest only: after use it cannot be activated again that turn', () => {
    const g = game();
    start(g);
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(atMain(g)).toBe(true);
    expect(canActivate(g, at(g, 'p1', 'characters', U))).toBe(false);
  });

  it('[Trigger] You may trash 1 card from your hand: Play this card', () => {
    const g = pos({ life: [U, ...LIFE], hand: [VN.c1, VN.c2] }, { characters: [VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    choose(g, [at(g, 'p1', 'hand', VN.c2)]);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(trash(g, 'p1')).toEqual([VN.c2]);
    expect(hand(g)).toEqual([VN.c1]);
    expect(g.life('p1')).toBe(3);
  });

  it('[Trigger] declined: the card goes to hand and nothing is trashed', () => {
    const g = pos({ life: [U, ...LIFE], hand: [VN.c1] }, { characters: [VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: false });
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g).sort()).toEqual([U, VN.c1].sort());
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('[Trigger] with an empty hand the trash cost cannot be paid: it cannot be activated', () => {
    const g = pos({ life: [U, ...LIFE], hand: [] }, { characters: [VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    expect(g.legal().some((a) => a.type === 'trigger' && a.activate)).toBe(false);
    act(g, { type: 'trigger', activate: false });
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g)).toEqual([U]);
  });
});
