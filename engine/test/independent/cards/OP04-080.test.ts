/**
 * OP04-080 Gyats (Black Character, cost 1, 1000, Counter +2000, {Dressrosa}).
 * "[On Play] Up to 1 of your [Dressrosa] type Characters can also attack active Characters during this turn."
 * Scenery: OP01-076 Bellamy (Dressrosa, cost 2), OP10-054 Blue Gilly (Dressrosa, cost 3),
 * OP01-023 Marco (not Dressrosa), vanilla opponent Characters.
 */
import { describe, expect, it } from 'vitest';
import { attackTargets, endTurn, play } from '../helpers.ts';
import { choiceCards, choose, chooseNone, drive, kind, mine, V, X } from './helpers-op04-ind-g4.ts';

const ME = 'OP04-080';

function start(mineChars: string[], oppChars: string[] = [V.c3], oppRested: string[] = []) {
  const g = mine(
    { hand: [ME], characters: mineChars },
    { characters: [...oppChars, ...oppRested.map((c) => ({ card: c, rested: true }))] },
  );
  play(g, g.find('p1', 'hand', ME));
  return g;
}

describe('OP04-080 Gyats: [On Play] up to 1 {Dressrosa} Character can also attack active Characters this turn', () => {
  it('the chosen {Dressrosa} Character can attack an active opposing Character', () => {
    const g = start([X.bellamy]);
    const b = g.find('p1', 'characters', X.bellamy);
    choose(g, [b]);
    expect(attackTargets(g, b)).toContain(g.find('p2', 'characters', V.c3));
  });

  it('baseline: without the effect the Character can only attack the Leader (active Character is not a target)', () => {
    const g = start([X.bellamy]);
    const b = g.find('p1', 'characters', X.bellamy);
    chooseNone(g);
    expect(attackTargets(g, b)).toEqual([g.leader('p2')]);
  });

  it('offers only {Dressrosa} Characters: Marco is not offered; Bellamy and Gyats itself are', () => {
    const g = start([X.bellamy, V.c3]);
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g)).toEqual([ME, X.bellamy].sort());
  });

  it('"up to 1": only the chosen one gets the permission', () => {
    const g = start([X.bellamy, X.gilly]);
    const b = g.find('p1', 'characters', X.bellamy);
    const gil = g.find('p1', 'characters', X.gilly);
    choose(g, [b]);
    const opp = g.find('p2', 'characters', V.c3);
    expect(attackTargets(g, b)).toContain(opp);
    expect(attackTargets(g, gil)).not.toContain(opp);
  });

  it('"up to 1": choosing nobody gives nobody the permission', () => {
    const g = start([X.bellamy]);
    chooseNone(g);
    const b = g.find('p1', 'characters', X.bellamy);
    expect(attackTargets(g, b)).not.toContain(g.find('p2', 'characters', V.c3));
  });

  it('the permission is "also": the Leader and rested Characters stay valid targets', () => {
    const g = start([X.bellamy], [V.c3], [V.c2]);
    const b = g.find('p1', 'characters', X.bellamy);
    choose(g, [b]);
    expect(attackTargets(g, b).sort()).toEqual(
      [g.leader('p2'), g.find('p2', 'characters', V.c3), g.find('p2', 'characters', V.c2)].sort(),
    );
  });

  it('only this turn: next turn the Character can no longer attack an active Character', () => {
    const g = start([X.bellamy]);
    const b = g.find('p1', 'characters', X.bellamy);
    choose(g, [b]);
    endTurn(g);
    endTurn(g);
    expect(kind(g)).toBe('main');
    expect(attackTargets(g, b)).not.toContain(g.find('p2', 'characters', V.c3));
  });

  it('Gyats itself can be chosen but was played this turn, so it cannot attack at all', () => {
    const g = start([]);
    const gy = g.find('p1', 'characters', ME);
    choose(g, [gy]);
    expect(attackTargets(g, gy)).toEqual([]);
  });

  it('with no other {Dressrosa} Character the only choice is Gyats itself; nothing else gains the permission', () => {
    const g = start([V.c3]);
    expect(choiceCards(g)).toEqual([ME]);
    drive(g, 'p1');
    expect(attackTargets(g, g.find('p1', 'characters', V.c3))).toEqual([g.leader('p2')]);
  });
});
