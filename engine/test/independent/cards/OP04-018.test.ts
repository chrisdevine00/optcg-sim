/**
 * OP04-018 Enchanting Vertigo Dance (Event, Red, cost 3, {Alabasta}).
 * "[Main] If your Leader has the [Alabasta] type, give up to 2 of your opponent's Characters
 * -2000 power during this turn. [Trigger] Activate this card's [Main] effect."
 * Q&A (QA-OP04): one Character cannot be given -4000 with the two "up to 2" picks (No).
 * Leader OP04-001 Vivi has {Alabasta}; ST01-001 Luffy does not.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  act,
  attack,
  choose,
  choices,
  chooseNone,
  endBattleP1,
  kind,
  myTurn,
  passBlock,
  play,
  SC,
  side,
  theirTurn,
  trash,
  don,
} from './helpers-op04-ind-g1.ts';

const VERTIGO = 'OP04-018';
const VIVI = 'OP04-001';

function game(leader = VIVI, p2chars: PlayerSpec['characters'] = [SC.c3, SC.c4, SC.c5]) {
  const g = myTurn(
    side(leader, SC.c1, { hand: [VERTIGO], costArea: { active: 3, rested: 0 } }),
    side(SC.croc, SC.mohji, { characters: p2chars }),
  );
  play(g, g.find('p1', 'hand', VERTIGO));
  return g;
}
const opp = (g: ReturnType<typeof game>, card: string) => g.find('p2', 'characters', card);

describe('OP04-018 Enchanting Vertigo Dance: [Main] with an {Alabasta} Leader, up to 2 Characters get -2000', () => {
  it('happy path: two different opposing Characters each get -2000', () => {
    const g = game();
    choose(g, [opp(g, SC.c3), opp(g, SC.c4)]);
    expect(g.power(opp(g, SC.c3))).toBe(3000);
    expect(g.power(opp(g, SC.c4))).toBe(4000);
    expect(g.power(opp(g, SC.c5))).toBe(7000);
    expect(trash(g, 'p1')).toEqual([VERTIGO]);
    expect(don(g, 'p1').rested).toBe(3);
  });

  it('Q&A: the same Character cannot be chosen twice (no -4000 on one Character)', () => {
    const g = game();
    act(g, { type: 'pick', choice: opp(g, SC.c3) });
    if (kind(g) === 'choose') {
      expect(choices(g)).not.toContain(opp(g, SC.c3));
      act(g, { type: 'done' });
    }
    expect(g.power(opp(g, SC.c3))).toBe(3000);
  });

  it('"up to 2": choosing only 1 works', () => {
    const g = game();
    choose(g, [opp(g, SC.c5)]);
    expect(g.power(opp(g, SC.c5))).toBe(5000);
    expect(g.power(opp(g, SC.c3))).toBe(5000);
  });

  it('"up to 2": choosing none changes nothing', () => {
    const g = game();
    chooseNone(g);
    expect(g.power(opp(g, SC.c3))).toBe(5000);
  });

  it('no more than 2 are given -2000 when 3 Characters are there', () => {
    const g = game();
    choose(g, [opp(g, SC.c3), opp(g, SC.c4)]);
    const reduced = [SC.c3, SC.c4, SC.c5].filter(
      (c) => g.power(opp(g, c)) !== { [SC.c3]: 5000, [SC.c4]: 6000, [SC.c5]: 7000 }[c],
    );
    expect(reduced).toHaveLength(2);
  });

  it('the Leader must have {Alabasta}: with ST01-001 Luffy nothing is offered or changed', () => {
    const g = game(SC.luffy);
    expect(choices(g)).toEqual([]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.power(opp(g, SC.c3))).toBe(5000);
    expect(g.power(opp(g, SC.c4))).toBe(6000);
  });

  it('only opposing Characters are offered (not the opposing Leader, not mine)', () => {
    const g = myTurn(
      side(VIVI, SC.c1, {
        hand: [VERTIGO],
        characters: [SC.c2],
        costArea: { active: 3, rested: 0 },
      }),
      side(SC.croc, SC.mohji, { characters: [SC.c3] }),
    );
    play(g, g.find('p1', 'hand', VERTIGO));
    expect(choices(g)).toEqual([g.find('p2', 'characters', SC.c3)]);
    chooseNone(g);
  });

  it('the -2000 lasts this turn only', () => {
    const g = game();
    choose(g, [opp(g, SC.c3)]);
    act(g, { type: 'endTurn' });
    expect(g.power(opp(g, SC.c3))).toBe(5000);
  });

  it('[Trigger]: as a Life card it can be activated and its [Main] effect runs for its owner', () => {
    const g = theirTurn(
      side(VIVI, SC.c1, { life: [VERTIGO, SC.c1, SC.c1] }),
      side(SC.luffy, SC.mohji, { characters: [SC.c3, SC.c2] }),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p2', 'characters', SC.c3), g.find('p2', 'characters', SC.c2)]);
    expect(g.power(g.find('p2', 'characters', SC.c3))).toBe(3000);
    expect(g.power(g.find('p2', 'characters', SC.c2))).toBe(2000);
    expect(trash(g, 'p1')).toEqual([VERTIGO]);
    void endBattleP1;
  });
});
