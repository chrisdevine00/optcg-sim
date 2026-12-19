/**
 * OP03-058 Iceburg (Leader, Purple, 5000, 5 Life, {Galley-La Company}/{Water Seven}).
 * "This Leader cannot attack. [Activate:Main] DON!! −1 (You may return the specified number of
 * DON!! cards from your field to your DON!! deck.) You may rest this Leader: Play up to 1
 * [Galley-La Company] type Character card with a cost of 5 or less from your hand."
 * Scenery in hand: OP04-059 Iceburg (GLC, cost 1), OP03-059 Kaku (GLC, cost 5), P-015 Sunny-Kun
 * (not GLC, cost 1), OP01-023 Marco (not GLC, cost 3).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  activate,
  board,
  canActivate,
  canAttackAny,
  choose,
  chooseNone,
  choices,
  don,
  hand,
  kind,
  myTurn,
  payDon,
  SC,
  side,
} from './helpers-op03-ind-g1.ts';

const ICE = 'OP03-058';
const ICE1 = 'OP04-059'; // GLC, cost 1
const KAKU = 'OP03-059'; // GLC, cost 5

function game(p1: Partial<PlayerSpec> = {}, leader: object = { card: ICE }) {
  return myTurn(
    side(leader as never, SC.c1, {
      hand: [ICE1, KAKU, SC.c1, SC.c3],
      costArea: { active: 3, rested: 2 },
      ...p1,
    }),
    side(SC.croc, SC.mohji),
  );
}

function run(g: ReturnType<typeof game>, card: string | null) {
  activate(g, g.leader('p1'));
  payDon(g, 1);
  if (kind(g) === 'choose') {
    if (card) choose(g, [g.find('p1', 'hand', card)]);
    else chooseNone(g);
  }
}

describe('OP03-058 Iceburg: cannot attack; DON!! -1, rest Leader: play a Galley-La Company Character cost 5 or less', () => {
  it('this Leader cannot attack', () => {
    const g = game();
    expect(canAttackAny(g, g.leader('p1'))).toBe(false);
  });

  it('happy path: plays a cost-1 [Galley-La Company] Character from hand and rests the Leader', () => {
    const g = game();
    run(g, ICE1);
    expect(board(g, 'p1')).toEqual([ICE1]);
    expect(hand(g, 'p1')).not.toContain(ICE1);
    expect(g.card(g.leader('p1')).rested).toBe(true);
  });

  it('DON!! -1 returns one DON!! to the DON!! deck (4 left on the field of 5)', () => {
    const g = game();
    run(g, ICE1);
    const d = don(g, 'p1');
    expect(d.active + d.rested + d.given).toBe(4);
  });

  it('"cost of 5 or less" is inclusive: a cost-5 [Galley-La Company] Character can be played', () => {
    const g = game();
    run(g, KAKU);
    expect(board(g, 'p1')).toEqual([KAKU]);
  });

  it('only [Galley-La Company] Characters are offered', () => {
    const g = game();
    activate(g, g.leader('p1'));
    payDon(g, 1);
    expect(
      choices(g)
        .map((i) => g.card(i).card)
        .sort(),
    ).toEqual([ICE1, KAKU].sort());
    chooseNone(g);
  });

  it('"up to 1": nothing chosen plays nothing, but the cost is still paid (Leader rested)', () => {
    const g = game();
    run(g, null);
    expect(board(g, 'p1')).toEqual([]);
    expect(g.card(g.leader('p1')).rested).toBe(true);
  });

  it('only one Character is played', () => {
    const g = game();
    run(g, KAKU);
    expect(hand(g, 'p1')).toContain(ICE1);
    expect(board(g, 'p1')).toHaveLength(1);
  });

  it('a rested Leader cannot pay "rest this Leader": not activatable', () => {
    const g = game({}, { card: ICE, rested: true });
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('with no DON!! on the field DON!! -1 cannot be paid: not activatable', () => {
    const g = game({ costArea: { active: 0, rested: 0 } });
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('rested DON!! can be returned for DON!! -1 (only 1 rested DON!! on the field is enough)', () => {
    const g = game({ costArea: { active: 0, rested: 1 } });
    expect(canActivate(g, g.leader('p1'))).toBe(true);
  });

  it('it can be used only once per turn in practice: the Leader is rested afterwards', () => {
    const g = game();
    run(g, ICE1);
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });
});
