/**
 * OP03-096 Tempest Kick Sky Slicer (Black Event, cost 2, {CP9}).
 * "[Main] K.O. up to 1 of your opponent's Characters with a cost of 0 or your opponent's Stages with a
 * cost of 3 or less."  "[Trigger] Draw 2 cards."
 * Scenery: Stages: Striker OP03-020 (cost 1), Thousand Sunny EB02-009 (cost 2), Galley-La OP03-075
 * (cost 3), Birdcage OP05-040 (cost 5). No Character has a printed cost of 0, so a cost-0 Character
 * is made with OP03-095 Soap Sheep (−2 cost) on a cost-2 Character.
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import {
  chars,
  drive,
  hand,
  mine,
  offeredCards,
  STG,
  trash,
  triggerHit,
  V,
} from './helpers-op03-ind-g4.ts';

const KICK = 'OP03-096';
const SOAP = 'OP03-095';
const GALLEY = 'OP03-075';

function game(p2: object, p1: object = {}) {
  const g = mine({ hand: [KICK], ...p1 }, p2);
  play(g, g.find('p1', 'hand', KICK));
  return g;
}

describe('OP03-096 Tempest Kick Sky Slicer: [Main] K.O. a cost-0 Character or a Stage with cost 3 or less', () => {
  it('K.O.s an opposing Stage with cost 1', () => {
    const g = game({ stage: STG.striker1 });
    drive(g, 'p1', { want: [g.find('p2', 'stage', STG.striker1)] });
    expect(g.zone('p2', 'stage')).toHaveLength(0);
    expect(trash(g, 'p2')).toEqual([STG.striker1]);
  });

  it('K.O.s a Stage with cost 3 (the boundary)', () => {
    const g = game({ stage: GALLEY });
    drive(g, 'p1', { want: [g.find('p2', 'stage', GALLEY)] });
    expect(g.zone('p2', 'stage')).toHaveLength(0);
  });

  it('a Stage with cost 5 is not a legal target', () => {
    const g = game({ stage: STG.birdcage5 });
    expect(offeredCards(g)).toEqual([]);
    drive(g, 'p1');
    expect(g.zone('p2', 'stage')).toHaveLength(1);
  });

  it('a Character with cost 1 is not a legal target (only cost 0)', () => {
    const g = game({ characters: [V.c1] });
    expect(offeredCards(g)).toEqual([]);
    drive(g, 'p1');
    expect(chars(g, 'p2')).toEqual([V.c1]);
  });

  it('a Character with a cost of 0 (cost 2 after Soap Sheep −2) is K.O.d', () => {
    const g = mine({ hand: [SOAP, KICK] }, { characters: [V.c2] });
    play(g, g.find('p1', 'hand', SOAP));
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c2)] });
    expect(g.card(g.find('p2', 'characters', V.c2)).cost).toBe(0);
    play(g, g.find('p1', 'hand', KICK));
    expect(offeredCards(g)).toEqual([V.c2]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c2)] });
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('only 1 target in total: a Stage and a cost-0 Character cannot both be K.O.d', () => {
    const g = mine({ hand: [SOAP, KICK] }, { characters: [V.c2], stage: STG.striker1 });
    play(g, g.find('p1', 'hand', SOAP));
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c2)] });
    play(g, g.find('p1', 'hand', KICK));
    drive(g, 'p1', {
      want: [g.find('p2', 'characters', V.c2), g.find('p2', 'stage', STG.striker1)],
    });
    expect(chars(g, 'p2').length + g.zone('p2', 'stage').length).toBe(1);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = game({ stage: STG.striker1 });
    drive(g, 'p1');
    expect(g.zone('p2', 'stage')).toHaveLength(1);
  });

  it('my own Stage is not a legal target', () => {
    const g = game({}, { stage: STG.sunny2 });
    expect(offeredCards(g)).toEqual([]);
    drive(g, 'p1');
    expect(g.zone('p1', 'stage')).toHaveLength(1);
  });

  it('[Trigger]: activating it from Life draws 2 cards', () => {
    const g = triggerHit({ life: [KICK, V.gordon, V.gordon, V.gordon] }, {});
    const before = hand(g).length;
    act(g, { type: 'trigger', activate: true });
    drive(g, 'p1');
    expect(hand(g).length).toBe(before + 2 + 0);
  });
});
