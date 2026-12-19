/**
 * OP04-065 Miss.Goldenweek(Marianne) (Purple Character, cost 2, 3000, Counter +1000, {Baroque Works}).
 * "[On Play] If your Leader's type includes "Baroque Works", up to 1 of your opponent's Characters with
 * a cost of 5 or less cannot attack until the start of your next turn."
 * "[Trigger] DON!! −1 (...): Play this card."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  attackers,
  charIds,
  choiceCards,
  choose,
  chooseNone,
  decision,
  donOf,
  handIds,
  kind,
  LD,
  mine,
  offered,
  payDon,
  playCard,
  SC,
  theirs,
  toCounterStep,
  toDamage,
} from './helpers-op04-ind-g3.ts';

const ME = 'OP04-065';
const go = (leader: string = LD.baroquePurple, opp: string[] = [SC.c5, SC.c6]) => {
  const g = mine({ hand: [ME] }, { characters: opp }, leader);
  playCard(g, ME);
  return g;
};
const nextOppTurn = (g: ReturnType<typeof go>) => {
  act(g, { type: 'endTurn' });
};

describe('OP04-065 Miss.Goldenweek(Marianne)', () => {
  it('offers opposing Characters with cost 5 or less only (cost 6 is not offered)', () => {
    const g = go();
    expect(choiceCards(g)).toEqual([SC.c5]);
  });

  it('the chosen Character cannot attack during the opponent next turn; the other one can', () => {
    const g = go(LD.baroquePurple, [SC.c5, SC.c3]);
    choose(g, [g.find('p2', 'characters', SC.c5)]);
    const frozen = g.find('p2', 'characters', SC.c5);
    const free = g.find('p2', 'characters', SC.c3);
    nextOppTurn(g);
    expect(decision(g)?.player).toBe('p2');
    expect(attackers(g)).toContain(free);
    expect(attackers(g)).not.toContain(frozen);
  });

  it('without the effect, the same Character can attack (control)', () => {
    const g = go(LD.baroquePurple, [SC.c5, SC.c3]);
    chooseNone(g);
    nextOppTurn(g);
    expect(attackers(g)).toContain(g.find('p2', 'characters', SC.c5));
  });

  it('"up to 1": only one Character is frozen even with two eligible', () => {
    const g = go(LD.baroquePurple, [SC.c5, SC.c3]);
    choose(g, [g.find('p2', 'characters', SC.c5)]);
    nextOppTurn(g);
    expect(attackers(g)).toContain(g.find('p2', 'characters', SC.c3));
  });

  it('it lasts until the start of my next turn: on my following turn the Character is free', () => {
    const g = go(LD.baroquePurple, [SC.c5]);
    choose(g, [g.find('p2', 'characters', SC.c5)]);
    nextOppTurn(g);
    act(g, { type: 'endTurn' });
    expect(decision(g)?.player).toBe('p1');
    act(g, { type: 'endTurn' });
    expect(attackers(g)).toContain(g.find('p2', 'characters', SC.c5));
  });

  it('Leader without "Baroque Works": no target is chosen, nothing is frozen', () => {
    const g = go(LD.akpPurple, [SC.c5]);
    expect(kind(g)).toBe('main');
    nextOppTurn(g);
    expect(attackers(g)).toContain(g.find('p2', 'characters', SC.c5));
  });

  it('only opposing Characters are offered, not my own', () => {
    const g = mine({ hand: [ME], characters: [SC.c1] }, { characters: [SC.c4] }, LD.baroquePurple);
    playCard(g, ME);
    expect(choiceCards(g)).toEqual([SC.c4]);
  });

  const trig = () => {
    const g = theirs(
      { life: [ME, SC.g1, SC.g1], costArea: { active: 3, rested: 0 } },
      { characters: [SC.c4] },
      LD.baroquePurple,
    );
    toCounterStep(g, g.find('p2', 'characters', SC.c4));
    toDamage(g);
    return g;
  };

  it('[Trigger] DON!! −1: she is played from Life', () => {
    const g = trig();
    act(g, { type: 'trigger', activate: true });
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1);
    chooseNone(g);
    expect(charIds(g)).toEqual([ME]);
    expect(donOf(g, 'p1').deck).toBe(8);
  });

  it('[Trigger] not activated: she goes to hand', () => {
    const g = trig();
    act(g, { type: 'trigger', activate: false });
    expect(handIds(g)).toEqual([ME]);
    expect(charIds(g)).toEqual([]);
  });
});
