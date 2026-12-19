/**
 * OP04-008 Chaka (Character, Red, cost 3, 5000, {Alabasta}).
 * "[DON!! x1] [When Attacking] If your Leader is [Nefeltari Vivi], give up to 1 of your opponent's
 * Characters -3000 power during this turn. Then, K.O. up to 1 of your opponent's Characters with
 * 0 power or less."
 * Q&A (QA-OP04): -3000 on one Character and K.O. on a different Character with 0 power: Yes.
 * Scenery: OP01-006 Otama (Red, cost 1, 0 power), OP07-006 Sterry (1000), P-015 Sunny-Kun (3000),
 * OP01-012 Sai (4000), OP01-023 Marco (5000). Leader OP04-001 Vivi (Blue/Red, cannot attack).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  act,
  attack,
  board,
  choose,
  chooseNone,
  choices,
  endBattleP1,
  kind,
  myTurn,
  placed,
  SC,
  side,
  trash,
} from './helpers-op04-ind-g1.ts';

const CHAKA = 'OP04-008';
const VIVI = 'OP04-001';

function game(p2chars: PlayerSpec['characters'], opts: { leader?: string; don?: number } = {}) {
  const don = opts.don ?? 1;
  const g = myTurn(
    side(opts.leader ?? VIVI, SC.c1, {
      characters: [don ? placed(CHAKA, { don }) : CHAKA],
      costArea: { active: 3, rested: 0 },
    }),
    side(SC.croc, SC.mohji, { characters: p2chars }),
  );
  attack(g, g.find('p1', 'characters', CHAKA), g.leader('p2'));
  return g;
}
const opp = (g: ReturnType<typeof game>, card: string, nth = 0) =>
  g.find('p2', 'characters', card, nth);

describe('OP04-008 Chaka: [DON!! x1][When Attacking] with Leader Vivi, -3000 to one, then K.O. a 0-power Character', () => {
  it('a 3000-power Character given -3000 reaches 0 and is K.O.’d by the second half', () => {
    const g = game([SC.c1]);
    choose(g, [opp(g, SC.c1)]); // -3000
    if (kind(g) === 'choose') choose(g, [opp(g, SC.c1)]); // K.O.
    expect(board(g, 'p2')).toEqual([]);
    expect(trash(g, 'p2')).toEqual([SC.c1]);
  });

  it('a 4000-power Character given -3000 has 1000 power and is not K.O.’d', () => {
    const g = game([SC.c2]);
    choose(g, [opp(g, SC.c2)]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.power(opp(g, SC.c2))).toBe(1000);
    expect(board(g, 'p2')).toEqual([SC.c2]);
  });

  it('Q&A: -3000 on one Character and K.O. on a different Character that is at 0 power', () => {
    const g = game([SC.c2, SC.p0]);
    choose(g, [opp(g, SC.c2)]);
    expect(kind(g)).toBe('choose');
    expect(choices(g).map((i) => g.card(i).card)).toEqual([SC.p0]); // only the 0-power one qualifies
    choose(g, [opp(g, SC.p0)]);
    expect(board(g, 'p2')).toEqual([SC.c2]);
    expect(g.power(opp(g, SC.c2))).toBe(1000);
  });

  it('"0 power or less": a Character pushed below 0 (1000 - 3000) is K.O.’d', () => {
    const g = game([SC.p1000]);
    choose(g, [opp(g, SC.p1000)]);
    if (kind(g) === 'choose') choose(g, [opp(g, SC.p1000)]);
    expect(board(g, 'p2')).toEqual([]);
  });

  it('"up to 1" for the power part: choosing nobody still K.O.s an already 0-power Character', () => {
    const g = game([SC.p0, SC.c2]);
    chooseNone(g); // no -3000
    choose(g, [opp(g, SC.p0)]);
    expect(board(g, 'p2')).toEqual([SC.c2]);
    expect(g.power(opp(g, SC.c2))).toBe(4000);
  });

  it('"up to 1" for the K.O.: only one of two 0-power Characters is K.O.’d', () => {
    const g = game([SC.p0, SC.p0]);
    chooseNone(g);
    choose(g, [opp(g, SC.p0, 0)]);
    expect(board(g, 'p2')).toEqual([SC.p0]);
    expect(kind(g)).toBe('block');
  });

  it('the Leader must be [Nefeltari Vivi]: with another Leader nothing is asked or changed', () => {
    const g = game([SC.c1, SC.p0], { leader: SC.luffy });
    expect(kind(g)).toBe('block');
    expect(g.power(opp(g, SC.c1))).toBe(3000);
    expect(board(g, 'p2')).toHaveLength(2);
  });

  it('[DON!! x1]: with no DON!! given to Chaka nothing happens', () => {
    const g = game([SC.c1, SC.p0], { don: 0 });
    expect(kind(g)).toBe('block');
    expect(g.power(opp(g, SC.c1))).toBe(3000);
    expect(board(g, 'p2')).toHaveLength(2);
  });

  it('the -3000 lasts only this turn: after the turn passes a 3000 Character is back to 3000', () => {
    const g = game([SC.c2]);
    choose(g, [opp(g, SC.c2)]);
    if (kind(g) === 'choose') chooseNone(g);
    endBattleP1(g);
    act(g, { type: 'endTurn' });
    expect(g.power(opp(g, SC.c2))).toBe(4000);
  });

  it('only the opponent’s Characters are offered', () => {
    const g = game([SC.c2]);
    expect(choices(g).map((i) => g.card(i).owner)).toEqual(['p2']);
    chooseNone(g);
    if (kind(g) === 'choose') chooseNone(g);
  });
});
