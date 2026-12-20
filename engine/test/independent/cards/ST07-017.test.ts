/**
 * ST07-017 Queen Mama Chanter (Yellow Stage, cost 2, {Big Mom Pirates}/{Homies}).
 * "[Activate: Main] You may rest this Stage and add 1 card from the top or bottom of your Life cards to your
 *  hand: Add up to 1 of your Characters with a cost of 3 to the top of the owner's Life cards face-up."
 * Official Q&A: the Character may be declined ("up to"); only cost exactly 3 (not 2 or less); "Character" means
 * Characters on the field, never a hand card.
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
  hand,
  kind,
  LIFE,
  offered,
  option,
  pos,
  VN,
} from './helpers-st0109-ind-g5.ts';

const U = 'ST07-017';
const lifeOf = (g: ReturnType<typeof pos>) => g.zone('p1', 'life').map((c) => c.card);

/** p1: Stage + Characters of cost 2, 3, 3, 4; p2: a cost 3 Character. */
function game(p1: Parameters<typeof pos>[0] = {}) {
  return pos(
    { stage: U, life: [...LIFE], characters: [VN.c2, VN.c3, VN.c4], hand: [VN.c5], ...p1 },
    { characters: [VN.c3] },
  );
}

function start(g: ReturnType<typeof pos>, which: 'top' | 'bottom' = 'top') {
  const s = at(g, 'p1', 'stage', U);
  act(g, { type: 'activate', card: s, ability: abilities(g, s)[0]! });
  if (kind(g) === 'optional') accept(g);
  option(g, which);
}

describe('ST07-017 Queen Mama Chanter', () => {
  it('Q&A: offers only your Characters with a cost of exactly 3 (not 2, not 4)', () => {
    const g = game();
    start(g);
    expect(offered(g)).toEqual([VN.c3]);
  });

  it('does not offer the opponent\'s cost 3 Character ("your Characters")', () => {
    const g = game();
    start(g);
    const theirs = at(g, 'p2', 'characters', VN.c3);
    expect(g.legal().some((a) => a.type === 'pick' && a.choice === theirs)).toBe(false);
  });

  it('Q&A: a Character card in hand is not a target', () => {
    const g = game({ hand: [VN.c3] });
    start(g);
    const inHand = at(g, 'p1', 'hand', VN.c3);
    expect(g.legal().some((a) => a.type === 'pick' && a.choice === inHand)).toBe(false);
  });

  it('top: Life top goes to hand, the cost 3 Character goes on top of Life face-up', () => {
    const g = game();
    start(g, 'top');
    choose(g, [at(g, 'p1', 'characters', VN.c3)]);
    const life = g.zone('p1', 'life');
    expect(life.map((c) => c.card)).toEqual([VN.c3, LIFE[1], LIFE[2]]);
    expect(life[0]!.faceUp).toBe(true);
    expect(hand(g)).toContain(LIFE[0]);
    expect(chars(g).sort()).toEqual([VN.c2, VN.c4].sort());
  });

  it('bottom: the bottom Life card goes to hand', () => {
    const g = game();
    start(g, 'bottom');
    choose(g, [at(g, 'p1', 'characters', VN.c3)]);
    expect(lifeOf(g)).toEqual([VN.c3, LIFE[0], LIFE[1]]);
    expect(hand(g).sort()).toEqual([VN.c5, LIFE[2]].sort());
  });

  it('the Life count is back to 3 afterwards (one out, one in)', () => {
    const g = game();
    start(g);
    choose(g, [at(g, 'p1', 'characters', VN.c3)]);
    expect(g.life('p1')).toBe(3);
  });

  it('Q&A: may choose not to add a Character (the Life card still goes to hand, Stage still rested)', () => {
    const g = game();
    start(g);
    chooseNone(g);
    expect(g.life('p1')).toBe(2);
    expect(hand(g)).toContain(LIFE[0]);
    expect(chars(g)).toHaveLength(3);
    expect(g.card(at(g, 'p1', 'stage', U)).rested).toBe(true);
    expect(atMain(g)).toBe(true);
  });

  it('with no cost 3 Character nothing can be added', () => {
    const g = game({ characters: [VN.c2, VN.c4] });
    start(g);
    if (kind(g) === 'choose') expect(offered(g)).toEqual([]);
    expect(chars(g)).toHaveLength(2);
  });

  it('cannot be activated while the Stage is rested', () => {
    const g = pos({ stage: { card: U, rested: true }, life: [...LIFE], characters: [VN.c3] }, {});
    expect(canActivate(g, at(g, 'p1', 'stage', U))).toBe(false);
  });

  it('cannot be activated with 0 Life cards', () => {
    const g = pos({ stage: U, life: [], characters: [VN.c3] }, {});
    expect(canActivate(g, at(g, 'p1', 'stage', U))).toBe(false);
  });

  it('can be activated the turn it was played', () => {
    const g = pos(
      { stage: { card: U, playedThisTurn: true }, life: [...LIFE], characters: [VN.c3] },
      {},
    );
    expect(canActivate(g, at(g, 'p1', 'stage', U))).toBe(true);
  });
});
