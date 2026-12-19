/**
 * OP01-037 Kawamatsu (Green Character, cost 2, 3000, Counter +1000, Slash, {Fish-Man}/{Land of Wano}/{The Akazaya Nine}).
 * No effect text. "[Trigger] Play this card."
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock } from '../helpers.ts';
import {
  at,
  chars,
  choices,
  choose,
  closeCounter,
  counterStep,
  donOf,
  hand,
  kind,
  NF,
  playFromHand,
  pos,
  pw,
  SC1,
  times,
  trash,
  useCounter,
} from './helpers-op01-ind-g2.ts';

const K = 'OP01-037';
const MOHJI = 'OP02-060';

function triggerStep(p1: object = {}) {
  const g = pos({ life: [K, MOHJI, MOHJI], ...p1 }, { characters: [SC1.c4] }, 'p2');
  attack(g, at(g, 'p2', 'characters', SC1.c4), g.leader('p1'));
  passBlock(g);
  act(g, { type: 'endCounter' });
  return g;
}

describe('OP01-037 Kawamatsu', () => {
  it('has no effect: playing it from hand costs 2 DON!! and asks nothing', () => {
    const g = pos({ hand: [K] });
    playFromHand(g, K);
    expect(kind(g)).toBe('main');
    expect(chars(g)).toEqual([K]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 8, rested: 2 });
  });

  it('[Trigger] Play this card: activating it from Life puts it on my field', () => {
    const g = triggerStep();
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(chars(g)).toEqual([K]);
    expect(hand(g)).toEqual([]);
  });

  it('[Trigger] play is free: no DON!! are rested', () => {
    const g = triggerStep();
    act(g, { type: 'trigger', activate: true });
    expect(donOf(g, 'p1')).toMatchObject({ active: 10, rested: 0 });
  });

  it('[Trigger] declined: the card goes to my hand instead', () => {
    const g = triggerStep();
    act(g, { type: 'trigger', activate: false });
    expect(hand(g)).toEqual([K]);
    expect(chars(g)).toEqual([]);
  });

  it('a Kawamatsu played by [Trigger] enters ready (active) and counts as a 3000 Character', () => {
    const g = triggerStep();
    act(g, { type: 'trigger', activate: true });
    const k = at(g, 'p1', 'characters', K);
    expect(g.card(k).rested).toBe(false);
    expect(pw(g, k)).toBe(3000);
  });

  it('[Trigger] with 5 Characters already in play: I must trash one to make room', () => {
    const five = [NF.p3000, NF.p4000, NF.p5000, NF.p6000, NF.p7000];
    const g = triggerStep({ characters: five });
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    const victim = at(g, 'p1', 'characters', NF.p3000);
    expect(choices(g)).toContain(victim);
    choose(g, [victim]);
    expect(chars(g)).toHaveLength(5);
    expect(chars(g)).toContain(K);
    expect(trash(g)).toEqual([NF.p3000]);
  });

  it('Counter +1000: from hand it raises my Leader 5000 to 6000 and stops a 5000 attacker', () => {
    const { g, atk } = counterStep({ hand: [K] }, { characters: [NF.p5000] }, NF.p5000);
    expect(pw(g, atk)).toBe(5000);
    useCounter(g, at(g, 'p1', 'hand', K), g.leader('p1'));
    expect(pw(g, g.leader('p1'))).toBe(6000);
    closeCounter(g);
    expect(g.life('p1')).toBe(3);
    expect(trash(g)).toEqual([K]);
  });

  it('a Kawamatsu on the field cannot be used as a Counter (only from hand): it stays in play', () => {
    const g = pos({ characters: [K], life: times(3, MOHJI) }, { characters: [NF.p5000] }, 'p2');
    attack(g, at(g, 'p2', 'characters', NF.p5000), g.leader('p1'));
    passBlock(g);
    expect(g.legal().some((a) => a.type === 'counter')).toBe(false);
  });
});
