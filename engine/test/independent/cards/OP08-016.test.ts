/**
 * OP08-016 Dr.Hiriluk (Character, Red, cost 3, 0, Counter +2000, {Drum Kingdom}, Wisdom).
 *
 * Card text: "[Activate: Main] You may rest this Character: If your Leader is [Tony Tony.Chopper], all of
 * your [Tony Tony.Chopper] Characters gain +2000 power during this turn."
 *
 * Rules: resting is the cost (CR 8-3-1), paid whether or not the "If" holds; "your Leader is [Tony
 * Tony.Chopper]" is by exact name (CR 2-1-2); "all" is no choice; "during this turn" ends at the End Phase.
 * [Tony Tony.Chopper] Characters are matched by name, so Hiriluk himself and other Characters are not.
 */
import { describe, expect, it } from 'vitest';
import {
  LD,
  V,
  activate,
  canActivate,
  endTurn,
  kind,
  mine,
  restedChar,
  skipUnusable,
} from './helpers-op08-ind-g2.ts';

const HIRILUK = 'OP08-016';
const CHOPPER_LEADER = LD.chopper; // OP08-001
const FILLER_CHOPPER = V.chopper; // ST21-008, 6000

function game(
  leader: string = CHOPPER_LEADER,
  chars: (string | { card: string; rested?: boolean })[] = [HIRILUK, V.chopper, V.chopper, V.maria],
) {
  const g = mine(leader, { characters: chars });
  return g;
}

describe('OP08-016 Dr.Hiriluk: [Activate: Main] rest this: Leader [Tony Tony.Chopper]: all [Tony Tony.Chopper] Characters +2000', () => {
  it('happy path: both [Tony Tony.Chopper] Characters go 6000 -> 8000 and Hiriluk is rested', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', HIRILUK));
    expect(g.power(g.find('p1', 'characters', FILLER_CHOPPER, 0))).toBe(8000);
    expect(g.power(g.find('p1', 'characters', FILLER_CHOPPER, 1))).toBe(8000);
    expect(restedChar(g, 'p1', HIRILUK)).toBe(true);
    expect(kind(g)).toBe('main');
  });

  it('only Characters named [Tony Tony.Chopper]: Hiriluk (0) and a Drum Kingdom Character (5000) are unchanged; so is the Leader (5000)', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', HIRILUK));
    expect(g.power(g.find('p1', 'characters', HIRILUK))).toBe(0);
    expect(g.power(g.find('p1', 'characters', V.maria))).toBe(5000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('Leader that is not [Tony Tony.Chopper]: the rest cost is paid but nothing gets +2000', () => {
    const g = game(LD.minks);
    activate(g, g.find('p1', 'characters', HIRILUK));
    skipUnusable(g, 'p1');
    expect(g.power(g.find('p1', 'characters', FILLER_CHOPPER, 0))).toBe(6000);
    expect(restedChar(g, 'p1', HIRILUK)).toBe(true);
  });

  it('printed values: cost 3, power 0, Counter +2000 in hand', () => {
    const g = mine(CHOPPER_LEADER, { hand: [HIRILUK] });
    const c = g.card(g.find('p1', 'hand', HIRILUK));
    expect(c.cost).toBe(3);
    expect(c.counter).toBe(2000);
  });

  it('"during this turn": the +2000 is gone on the opponent\'s turn', () => {
    const g = game();
    const c = g.find('p1', 'characters', FILLER_CHOPPER, 0);
    activate(g, g.find('p1', 'characters', HIRILUK));
    expect(g.power(c)).toBe(8000);
    endTurn(g);
    expect(g.power(c)).toBe(6000);
  });

  it('a rested Hiriluk cannot pay the cost: the ability is not offered', () => {
    const g = game(CHOPPER_LEADER, [{ card: HIRILUK, rested: true }, V.chopper]);
    expect(canActivate(g, g.find('p1', 'characters', HIRILUK))).toBe(false);
  });

  it('works with a single [Tony Tony.Chopper] Character and with none (the cost is still paid)', () => {
    const g = game(CHOPPER_LEADER, [HIRILUK, V.chopper]);
    activate(g, g.find('p1', 'characters', HIRILUK));
    expect(g.power(g.find('p1', 'characters', FILLER_CHOPPER))).toBe(8000);
    const h = game(CHOPPER_LEADER, [HIRILUK]);
    activate(h, h.find('p1', 'characters', HIRILUK));
    expect(restedChar(h, 'p1', HIRILUK)).toBe(true);
  });

  it('once rested it cannot be activated again in the same turn', () => {
    const g = game();
    const hiriluk = g.find('p1', 'characters', HIRILUK);
    activate(g, hiriluk);
    expect(canActivate(g, hiriluk)).toBe(false);
  });

  it('it works on the turn Hiriluk is played (resting is not an attack)', () => {
    const g = mine(CHOPPER_LEADER, {
      characters: [{ card: HIRILUK, playedThisTurn: true }, V.chopper],
    });
    expect(canActivate(g, g.find('p1', 'characters', HIRILUK))).toBe(true);
  });
});
