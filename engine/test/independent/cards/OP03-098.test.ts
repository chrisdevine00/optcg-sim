/**
 * OP03-098 Enies Lobby (Black Stage, cost 2, {World Government}).
 * "[Activate:Main] You may rest this Stage: If your Leader's type includes "CP", give up to 1 of your
 * opponent's Characters −2 cost during this turn."  "[Trigger] Play this card."
 * Leaders: OP07-079 Rob Lucci {CP0} (CP), ST04-001 Kaido (not CP).
 */
import { describe, expect, it } from 'vitest';
import { endTurn, play } from '../helpers.ts';
import {
  activate,
  canActivate,
  drive,
  kind,
  LD3,
  mine,
  triggerHit,
  V,
} from './helpers-op03-ind-g4.ts';
import { act } from '../helpers.ts';

const ENIES = 'OP03-098';

function game(leader: string = LD3.cp0, p1: object = {}) {
  return mine({ stage: ENIES, ...p1 }, { characters: [V.c5, V.c3] }, leader);
}
const costOf = (g: ReturnType<typeof game>, id: string) =>
  g.card(g.find('p2', 'characters', id)).cost;
const stageOf = (g: ReturnType<typeof game>) => g.card(g.find('p1', 'stage', ENIES));

describe('OP03-098 Enies Lobby: [Activate:Main] rest this Stage: CP Leader, −2 cost; [Trigger] play this card', () => {
  it('with a {CP} Leader: the Stage rests and the chosen opposing Character gets −2 cost', () => {
    const g = game();
    activate(g, g.find('p1', 'stage', ENIES));
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c5)] });
    expect(stageOf(g).rested).toBe(true);
    expect(costOf(g, V.c5)).toBe(3);
    expect(costOf(g, V.c3)).toBe(3);
  });

  it('a Leader whose type does not include "CP" (Kaido): the Stage rests but no cost changes', () => {
    const g = game(LD3.kaido);
    activate(g, g.find('p1', 'stage', ENIES));
    drive(g, 'p1');
    expect(stageOf(g).rested).toBe(true);
    expect(costOf(g, V.c5)).toBe(5);
  });

  it('a rested Stage cannot be activated', () => {
    const g = mine({ stage: { card: ENIES, rested: true } }, { characters: [V.c5] }, LD3.cp0);
    expect(canActivate(g, g.find('p1', 'stage', ENIES))).toBe(false);
  });

  it('it cannot be used twice in one turn (resting is the cost)', () => {
    const g = game();
    activate(g, g.find('p1', 'stage', ENIES));
    drive(g, 'p1');
    expect(kind(g)).toBe('main');
    expect(canActivate(g, g.find('p1', 'stage', ENIES))).toBe(false);
  });

  it('"up to 1": may choose no Character', () => {
    const g = game();
    activate(g, g.find('p1', 'stage', ENIES));
    drive(g, 'p1');
    expect(costOf(g, V.c5)).toBe(5);
    expect(costOf(g, V.c3)).toBe(3);
  });

  it('only 1 Character gets −2 cost', () => {
    const g = game();
    activate(g, g.find('p1', 'stage', ENIES));
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c5), g.find('p2', 'characters', V.c3)] });
    expect((costOf(g, V.c5) ?? 0) + (costOf(g, V.c3) ?? 0)).toBe(6);
  });

  it('"during this turn": the cost is back after the turn ends', () => {
    const g = game();
    activate(g, g.find('p1', 'stage', ENIES));
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c5)] });
    endTurn(g);
    expect(costOf(g, V.c5)).toBe(5);
  });

  it('the Stage can be played from hand and activated at once', () => {
    const g = mine({ hand: [ENIES] }, { characters: [V.c5] }, LD3.cp0);
    play(g, g.find('p1', 'hand', ENIES));
    expect(canActivate(g, g.find('p1', 'stage', ENIES))).toBe(true);
  });

  it('[Trigger]: activating it from Life plays the Stage', () => {
    const g = triggerHit({ life: [ENIES, V.gordon, V.gordon, V.gordon] }, {}, LD3.cp0);
    act(g, { type: 'trigger', activate: true });
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([ENIES]);
  });
});
