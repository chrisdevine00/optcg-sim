/**
 * OP06-018 Gum-Gum King Kong Gatling (Red Event, cost 2, {FILM}/{Straw Hat Crew}).
 * "[Main] Up to 1 of your Leader or Character cards gains +3000 power during this turn. Then, if your
 * opponent has a Character with 7000 power or more, up to 1 of your Leader or Character cards gains
 * +1000 power during this turn."
 * "[Trigger] K.O. up to 1 of your opponent's Characters with 5000 power or less."
 * QA-OP06: the +3000 and the +1000 can go to different cards.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  activeDon,
  at,
  attack,
  chars,
  choose,
  chooseNone,
  endTurn,
  kind,
  NF,
  offered,
  passBlock,
  playFromHand,
  pos,
  pw,
  run,
  trash,
} from './helpers-op06-ind-g1.ts';

const GATLING = 'OP06-018';

function game(p2chars: string[]) {
  return pos({ hand: [GATLING], characters: [NF.p4000] }, { characters: p2chars });
}

describe('OP06-018 Gum-Gum King Kong Gatling', () => {
  it('[Main]: +3000 to my Leader', () => {
    const g = game([NF.p5000]);
    playFromHand(g, GATLING);
    choose(g, [g.leader('p1')]);
    expect(pw(g, g.leader('p1'))).toBe(8000);
    expect(kind(g)).toBe('main');
  });

  it('[Main]: +3000 to one of my Characters', () => {
    const g = game([NF.p5000]);
    playFromHand(g, GATLING);
    choose(g, [at(g, 'p1', 'characters', NF.p4000)]);
    expect(pw(g, at(g, 'p1', 'characters', NF.p4000))).toBe(7000);
    expect(pw(g, g.leader('p1'))).toBe(5000);
  });

  it('the event costs 2 and goes to the trash', () => {
    const g = game([NF.p5000]);
    playFromHand(g, GATLING);
    choose(g, [g.leader('p1')]);
    expect(activeDon(g, 'p1')).toBe(8);
    expect(trash(g)).toEqual([GATLING]);
  });

  it('no opposing Character with 7000 or more: no second +1000', () => {
    const g = game([NF.p5000, NF.p6000]);
    playFromHand(g, GATLING);
    choose(g, [g.leader('p1')]);
    expect(kind(g)).toBe('main');
    expect(pw(g, g.leader('p1'))).toBe(8000);
    expect(pw(g, at(g, 'p1', 'characters', NF.p4000))).toBe(4000);
  });

  it('boundary: an opposing Character with exactly 7000 power adds a second, +1000 pick', () => {
    const g = game([NF.p7000]);
    playFromHand(g, GATLING);
    choose(g, [g.leader('p1')]);
    expect(kind(g)).toBe('choose');
    choose(g, [g.leader('p1')]);
    expect(pw(g, g.leader('p1'))).toBe(9000);
  });

  it('QA-OP06: the +3000 and +1000 can go to different cards (Leader +3000, Character +1000)', () => {
    const g = game([NF.p8000]);
    playFromHand(g, GATLING);
    choose(g, [g.leader('p1')]);
    choose(g, [at(g, 'p1', 'characters', NF.p4000)]);
    expect(pw(g, g.leader('p1'))).toBe(8000);
    expect(pw(g, at(g, 'p1', 'characters', NF.p4000))).toBe(5000);
  });

  it('"up to 1": the second pick can be skipped', () => {
    const g = game([NF.p8000]);
    playFromHand(g, GATLING);
    choose(g, [g.leader('p1')]);
    chooseNone(g);
    expect(pw(g, g.leader('p1'))).toBe(8000);
    expect(pw(g, at(g, 'p1', 'characters', NF.p4000))).toBe(4000);
  });

  it('both boosts last this turn only', () => {
    const g = game([NF.p8000]);
    playFromHand(g, GATLING);
    choose(g, [g.leader('p1')]);
    choose(g, [g.leader('p1')]);
    expect(pw(g, g.leader('p1'))).toBe(9000);
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(pw(g, g.leader('p1'))).toBe(5000);
  });

  it('[Trigger]: K.O.s an opposing Character with 5000 power or less (6000 is not offered)', () => {
    const g = pos(
      { life: [GATLING, NF.mohji, NF.mohji] },
      { characters: [NF.p5000, NF.p6000] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', NF.p6000), g.leader('p1'));
    passBlock(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(offered(g)).toEqual([NF.p5000]);
    run(g, { who: 'p1', prefer: [NF.p5000] });
    expect(chars(g, 'p2')).toEqual([NF.p6000]);
    expect(trash(g, 'p2')).toEqual([NF.p5000]);
    expect(trash(g)).toEqual([GATLING]);
  });
});
