/**
 * OP06-020 Hody Jones (Leader, Green, 5000, 5 Life, {Fish-Man}/{New Fish-Man Pirates}).
 * "[Activate: Main] You may rest this Leader: Rest up to 1 of your opponent's DON!! cards or
 * Characters with a cost of 3 or less. Then, you cannot add Life cards to your hand using your own
 * effects during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  at,
  canActivate,
  choices,
  choose,
  chooseNone,
  costOf,
  donChoices,
  donOf,
  endTurn,
  hand,
  kind,
  LEADER,
  lifeCount,
  NF,
  offered,
  playFromHand,
  pos,
  restedOf,
  run,
  act,
} from './helpers-op06-ind-g1.ts';

const IKAROS = 'OP06-024';

function game(p2chars: string[] = [NF.p3000, NF.p5000, NF.p6000]) {
  return pos(
    { leader: LEADER.hody },
    { characters: p2chars, costArea: { active: 3, rested: 0 } },
  );
}

describe('OP06-020 Hody Jones', () => {
  it('rests this Leader as the cost and rests the chosen Character with cost 3 (the boundary)', () => {
    const g = game();
    activate(g, g.leader('p1'));
    choose(g, [at(g, 'p2', 'characters', NF.p5000)]);
    expect(restedOf(g, g.leader('p1'))).toBe(true);
    expect(costOf(g, at(g, 'p2', 'characters', NF.p5000))).toBe(3);
    expect(restedOf(g, at(g, 'p2', 'characters', NF.p5000))).toBe(true);
    expect(restedOf(g, at(g, 'p2', 'characters', NF.p3000))).toBe(false);
  });

  it('Characters with cost 4 or more are not offered', () => {
    const g = game();
    activate(g, g.leader('p1'));
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([NF.p3000, NF.p5000].sort());
  });

  it('an opposing DON!! card is offered as well and can be rested instead', () => {
    const g = game();
    activate(g, g.leader('p1'));
    expect(donChoices(g).length).toBeGreaterThan(0);
    act(g, { type: 'pick', choice: donChoices(g)[0]! });
    run(g);
    expect(donOf(g, 'p2')).toMatchObject({ active: 2, rested: 1 });
    expect(restedOf(g, at(g, 'p2', 'characters', NF.p5000))).toBe(false);
  });

  it('"up to 1": exactly one target is affected even when several qualify', () => {
    const g = game([NF.p3000, NF.p5000]);
    activate(g, g.leader('p1'));
    choose(g, [at(g, 'p2', 'characters', NF.p3000)]);
    expect(restedOf(g, at(g, 'p2', 'characters', NF.p5000))).toBe(false);
    expect(donOf(g, 'p2').rested).toBe(0);
  });

  it('"up to 1": choosing nothing still rests the Leader (the cost) and rests nothing else', () => {
    const g = game();
    activate(g, g.leader('p1'));
    chooseNone(g);
    expect(restedOf(g, g.leader('p1'))).toBe(true);
    expect(donOf(g, 'p2').rested).toBe(0);
    expect(g.zone('p2', 'characters').some((c) => c.rested)).toBe(false);
  });

  it('the Leader must be active to pay: after use (rested) it cannot be activated again', () => {
    const g = game();
    activate(g, g.leader('p1'));
    run(g, { prefer: [at(g, 'p2', 'characters', NF.p3000)] });
    expect(kind(g)).toBe('main');
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('"Then, you cannot add Life cards to your hand using your own effects this turn": Ikaros Much\'s Life-to-hand does nothing', () => {
    const g = pos(
      { leader: LEADER.hody, hand: [IKAROS] },
      { characters: [NF.p3000], costArea: { active: 3, rested: 0 } },
    );
    activate(g, g.leader('p1'));
    run(g, { prefer: [at(g, 'p2', 'characters', NF.p3000)] });
    const life = lifeCount(g);
    playFromHand(g, IKAROS);
    run(g);
    expect(lifeCount(g)).toBe(life);
    expect(hand(g)).toEqual([]);
  });

  it('control: without activating Hody Jones, Ikaros Much does add a Life card to hand', () => {
    const g = pos({ leader: LEADER.hody, hand: [IKAROS] });
    const life = lifeCount(g);
    playFromHand(g, IKAROS);
    run(g);
    expect(lifeCount(g)).toBe(life - 1);
    expect(hand(g)).toHaveLength(1);
  });

  it('the restriction lasts this turn only: on my next turn Life cards can be added to hand again', () => {
    const g = pos(
      { leader: LEADER.hody, hand: [IKAROS], deck: Array(10).fill(NF.mohji) },
      { characters: [NF.p3000], costArea: { active: 3, rested: 0 } },
    );
    activate(g, g.leader('p1'));
    run(g, { prefer: [at(g, 'p2', 'characters', NF.p3000)] });
    endTurn(g);
    endTurn(g);
    expect(g.decider).toBe('p1');
    const life = lifeCount(g);
    const handBefore = hand(g).length;
    playFromHand(g, IKAROS);
    run(g);
    expect(lifeCount(g)).toBe(life - 1);
    expect(hand(g)).toHaveLength(handBefore - 1 + 1);
    void choices;
    void chooseNone;
  });
});
