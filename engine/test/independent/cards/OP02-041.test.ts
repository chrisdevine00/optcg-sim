/**
 * OP02-041 Monkey.D.Luffy (Green Character, cost 7, 7000, <Blocker>, {FILM}/{Supernovas}/
 * {Straw Hat Crew}).
 * "[Blocker] [On Play] Play up to 1 "FILM" or "Straw Hat Crew" type Character card with a cost of
 * 4 or less from your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  blockers,
  choose,
  chooseNone,
  don,
  finishBattle,
  GR,
  inZone,
  kind,
  MK,
  N,
  offeredIds,
  playFromHand,
  pos,
  rested,
  WB2,
} from './helpers-op02-ind-g2.ts';

const L = 'OP02-041';
const luffy = (hand: string[], extra: object = {}) => {
  const g = pos({ hand: [L, ...hand], ...extra }, {});
  playFromHand(g, L);
  return g;
};

describe('OP02-041 Monkey.D.Luffy', () => {
  it('[On Play]: plays a cost-4 {FILM} Character from hand for free; only the 7 DON!! of Luffy are spent', () => {
    const g = luffy([GR.zoro4]);
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p1', 'hand', GR.zoro4)]);
    expect(inZone(g, 'p1', 'characters', GR.zoro4)).toBe(true);
    expect(don(g, 'p1')).toEqual({ active: 3, rested: 7 });
  });

  it('"cost of 4 or less": 1, 2, 3 and 4 are offered; 5 is not', () => {
    const g = luffy([WB2.sunny1, GR.jinbe2, GR.usopp3, GR.zoro4, GR.franky5]);
    expect(offeredIds(g)).toEqual([WB2.sunny1, GR.jinbe2, GR.usopp3, GR.zoro4].sort());
  });

  it('"FILM" or "Straw Hat Crew": a {Straw Hat Crew}-only and a {FILM}-only Character are offered', () => {
    const g = luffy([GR.shcOnly1, GR.filmOnly2]);
    expect(offeredIds(g)).toEqual([GR.shcOnly1, GR.filmOnly2].sort());
  });

  it('other types are not offered', () => {
    const g = luffy([N.c3, N.c4, MK.pekoms3, GR.zoro4]);
    expect(offeredIds(g)).toEqual([GR.zoro4]);
  });

  it('only Character cards, not a {FILM} Event', () => {
    const g = luffy([GR.filmEvent, GR.zoro4]);
    expect(offeredIds(g)).toEqual([GR.zoro4]);
  });

  it('"up to 1": may play nothing, or only one of two', () => {
    const g = luffy([GR.zoro4]);
    chooseNone(g);
    expect(inZone(g, 'p1', 'characters', GR.zoro4)).toBe(false);
    const g2 = luffy([GR.zoro4, GR.usopp3]);
    choose(g2, [at(g2, 'p1', 'hand', GR.zoro4)]);
    expect(g2.zone('p1', 'hand').map((c) => c.card)).toEqual([GR.usopp3]);
  });

  it('[Blocker]: an active Luffy can block an attack on your Leader', () => {
    const g = pos({ characters: [L] }, { characters: [N.c5] }, 'p2');
    attack(g, at(g, 'p2', 'characters', N.c5), g.leader('p1'));
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', L)]);
  });

  it('[Blocker]: blocking with Luffy (7000) against a 7000 attacker: Luffy is K.O.ed (ties go to the attacker) and the Leader takes nothing', () => {
    const g = pos({ characters: [L] }, { characters: [N.c5] }, 'p2');
    attack(g, at(g, 'p2', 'characters', N.c5), g.leader('p1'));
    g.act({ type: 'block', blocker: at(g, 'p1', 'characters', L), player: 'p1' });
    finishBattle(g);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(inZone(g, 'p1', 'characters', L)).toBe(false);
    expect(inZone(g, 'p2', 'characters', N.c5)).toBe(true);
  });

  it('[Blocker]: a rested Luffy cannot block', () => {
    const g = pos({ characters: [rested(L)] }, { characters: [N.c5] }, 'p2');
    attack(g, at(g, 'p2', 'characters', N.c5), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });

  it('a Luffy played this turn can block on the opponent next turn', () => {
    const g = pos({ hand: [L] }, { characters: [N.c5] });
    playFromHand(g, L);
    if (kind(g) === 'choose') chooseNone(g);
    g.act({ type: 'endTurn', player: 'p1' });
    expect(g.decider).toBe('p2');
    attack(g, at(g, 'p2', 'characters', N.c5), g.leader('p1'));
    expect(blockers(g)).toEqual([at(g, 'p1', 'characters', L)]);
  });
});
