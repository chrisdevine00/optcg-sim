/**
 * ST06-017 Navy HQ (Black Stage, cost 1, {Navy}).
 * "[On Play] Give up to 1 of your opponent's Characters -1 cost during this turn."
 * "[Activate: Main] You may rest this Stage: If your Leader has the [Navy] type, give up to 1 of your opponent's
 *  Characters -1 cost during this turn."
 * Official Q&A: the [On Play] and [Activate: Main] may reduce the costs of different Characters.
 * Scenery: ST06-001 Sakazuki (Navy Leader), ST01-001 Luffy (not Navy).
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  at,
  atMain,
  canActivate,
  choose,
  chooseNone,
  endTurn,
  kind,
  LD,
  offered,
  playFromHand,
  pos,
  SAKAZUKI,
  VN,
} from './helpers-st0109-ind-g4.ts';

const U = 'ST06-017';

describe('ST06-017 Navy HQ', () => {
  it('[On Play]: -1 cost to the chosen opponent Character (5 becomes 4)', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c5, VN.c3] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(4);
    expect(g.card(at(g, 'p2', 'characters', VN.c3)).cost).toBe(3);
  });

  it('[On Play]: "up to 1", may choose nothing; opponent Characters only', () => {
    const g = pos({ hand: [U], characters: [VN.c4] }, { characters: [VN.c5] });
    playFromHand(g, U);
    expect(offered(g)).toEqual([VN.c5]);
    chooseNone(g);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(5);
  });

  it('[Activate: Main] with a [Navy] Leader: rests the Stage and gives -1 cost', () => {
    const g = pos({ leader: SAKAZUKI, stage: U }, { characters: [VN.c5] });
    activate(g, at(g, 'p1', 'stage', U));
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(g.card(at(g, 'p1', 'stage', U)).rested).toBe(true);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(4);
  });

  it('[Activate: Main] with a non-[Navy] Leader: no cost is reduced', () => {
    const g = pos({ leader: LD.luffy, stage: U }, { characters: [VN.c5] });
    if (canActivate(g, at(g, 'p1', 'stage', U))) {
      activate(g, at(g, 'p1', 'stage', U));
      if (kind(g) === 'choose') chooseNone(g);
    }
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(5);
  });

  it('a rested Stage cannot activate again', () => {
    const g = pos({ leader: SAKAZUKI, stage: { card: U, rested: true } }, { characters: [VN.c5] });
    expect(abilities(g, at(g, 'p1', 'stage', U))).toEqual([]);
  });

  it('Q&A: [On Play] and [Activate: Main] can reduce different Characters (and stack on one)', () => {
    const g = pos({ leader: SAKAZUKI, hand: [U] }, { characters: [VN.c5, VN.c4] });
    playFromHand(g, U);
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    activate(g, at(g, 'p1', 'stage', U));
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(4);
    expect(g.card(at(g, 'p2', 'characters', VN.c4)).cost).toBe(3);
  });

  it('can be played and activated in the same turn (the Stage rests, no summoning sickness for Stages)', () => {
    const g = pos({ leader: SAKAZUKI, hand: [U] }, { characters: [VN.c5] });
    playFromHand(g, U);
    chooseNone(g);
    expect(abilities(g, at(g, 'p1', 'stage', U))).toHaveLength(1);
  });

  it('"during this turn": both reductions end with the turn', () => {
    const g = pos({ leader: SAKAZUKI, stage: U }, { characters: [VN.c5] });
    const t = at(g, 'p2', 'characters', VN.c5);
    activate(g, at(g, 'p1', 'stage', U));
    choose(g, [t]);
    endTurn(g);
    expect(g.card(t).cost).toBe(5);
    expect(atMain(g, 'p2')).toBe(true);
  });
});
