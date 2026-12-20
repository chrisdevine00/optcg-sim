/**
 * ST01-017 Thousand Sunny (Red Stage, cost 2, {Straw Hat Crew}).
 * "[Activate: Main] You may rest this Stage: Up to 1 {Straw Hat Crew} type Leader or Character card
 * on your field gains +1000 power during this turn."
 * Official Q&A: it can be activated the turn it is played.
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  at,
  atMain,
  canActivate,
  choices,
  choose,
  chooseNone,
  endBattle,
  endTurn,
  hitLeader,
  playFromHand,
  pos,
  SH,
  VN,
} from './helpers-st0109-ind-g1.ts';

const S = 'ST01-017';
const stageOf = (g: ReturnType<typeof pos>) => g.zone('p1', 'stage')[0]!.instance;

describe('ST01-017 Thousand Sunny', () => {
  it('rests the Stage and gives my {Straw Hat Crew} Leader +1000', () => {
    const g = pos({ stage: S }, {});
    activate(g, stageOf(g));
    choose(g, [g.leader('p1')]);
    expect(g.card(stageOf(g)).rested).toBe(true);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('gives a {Straw Hat Crew} Character +1000', () => {
    const g = pos({ stage: S, characters: [SH.robin] }, {});
    const robin = at(g, 'p1', 'characters', SH.robin);
    activate(g, stageOf(g));
    choose(g, [robin]);
    expect(g.power(robin)).toBe(6000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('offers only {Straw Hat Crew} cards: a Marco ({Former Whitebeard Pirates}) is not a target', () => {
    const g = pos({ stage: S, characters: [SH.robin, VN.c3] }, { characters: [SH.franky] });
    activate(g, stageOf(g));
    expect(choices(g).sort()).toEqual([g.leader('p1'), at(g, 'p1', 'characters', SH.robin)].sort());
  });

  it('Q&A: can be activated on the turn it is played', () => {
    const g = pos({ hand: [S] }, {});
    playFromHand(g, S);
    expect(atMain(g, 'p1')).toBe(true);
    expect(canActivate(g, stageOf(g))).toBe(true);
    activate(g, stageOf(g));
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('a rested Stage cannot be activated', () => {
    const g = pos({ stage: { card: S, rested: true } }, {});
    expect(abilities(g, stageOf(g))).toEqual([]);
  });

  it('after use the Stage is rested, so it cannot be used again that turn', () => {
    const g = pos({ stage: S }, {});
    activate(g, stageOf(g));
    choose(g, [g.leader('p1')]);
    expect(abilities(g, stageOf(g))).toEqual([]);
  });

  it('"during this turn": the bonus is still there after a battle and gone next turn', () => {
    const g = pos({ stage: S }, {});
    activate(g, stageOf(g));
    choose(g, [g.leader('p1')]);
    hitLeader(g, g.leader('p1'));
    endBattle(g);
    expect(g.power(g.leader('p1'))).toBe(6000);
    endTurn(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"up to 1": may choose nobody (the cost is still paid)', () => {
    const g = pos({ stage: S }, {});
    activate(g, stageOf(g));
    chooseNone(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.card(stageOf(g)).rested).toBe(true);
  });

  it('the Stage can be used again on my next turn', () => {
    const g = pos({ stage: S }, {});
    activate(g, stageOf(g));
    choose(g, [g.leader('p1')]);
    endTurn(g);
    endTurn(g);
    expect(canActivate(g, stageOf(g))).toBe(true);
  });
});
