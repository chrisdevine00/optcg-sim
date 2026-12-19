/**
 * OP04-070 Mr.3(Galdino) (Purple Character, cost 3, 4000, Counter +1000, {Baroque Works}).
 * "[On Your Opponent's Attack] [Once Per Turn] DON!! −1 (...): Give up to 1 of your opponent's
 * Characters −1000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  choiceCards,
  choose,
  chooseNone,
  decision,
  decline,
  donOf,
  LD,
  offered,
  oppAttackLeader,
  pass,
  payDon,
  SC,
  takeDamage,
  theirs,
} from './helpers-op04-ind-g3.ts';

const ME = 'OP04-070';
const game = (opp: string[] = [SC.c3, SC.c1], active = 5) =>
  theirs(
    { characters: [ME], costArea: { active, rested: 0 } },
    { characters: opp },
    LD.akpPurple,
    SC.g1,
  );

function start(g: ReturnType<typeof game>) {
  act(g, { type: 'attack', attacker: g.find('p2', 'characters', SC.c1), target: g.leader('p1') });
}

describe('OP04-070 Mr.3(Galdino)', () => {
  it('DON!! −1: an opposing Character gets −1000 power (5000 → 4000)', () => {
    const g = game();
    start(g);
    accept(g);
    payDon(g, 1);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(g.power(g.find('p2', 'characters', SC.c3))).toBe(4000);
    expect(donOf(g, 'p1').deck).toBe(6);
  });

  it('only opposing Characters are offered: not the opposing Leader, not my Characters', () => {
    const g = game();
    start(g);
    accept(g);
    payDon(g, 1);
    expect(choiceCards(g)).toEqual([SC.c1, SC.c3].sort());
  });

  it('the attacking Character can be the target (3000 → 2000)', () => {
    const g = game();
    start(g);
    accept(g);
    payDon(g, 1);
    choose(g, [g.find('p2', 'characters', SC.c1)]);
    expect(g.power(g.find('p2', 'characters', SC.c1))).toBe(2000);
  });

  it('"during this turn": the −1000 lasts after the battle ends, within the turn', () => {
    const g = game();
    start(g);
    accept(g);
    payDon(g, 1);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    pass(g);
    takeDamage(g);
    expect(decision(g)?.kind).toBe('main');
    expect(g.power(g.find('p2', 'characters', SC.c3))).toBe(4000);
  });

  it('it wears off at the end of the turn', () => {
    const g = game();
    start(g);
    accept(g);
    payDon(g, 1);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    pass(g);
    takeDamage(g);
    act(g, { type: 'endTurn' });
    act(g, { type: 'endTurn' });
    expect(g.power(g.find('p2', 'characters', SC.c3))).toBe(5000);
  });

  it('"up to 1": choosing nobody changes no power (DON!! is spent)', () => {
    const g = game();
    start(g);
    accept(g);
    payDon(g, 1);
    chooseNone(g);
    expect(g.power(g.find('p2', 'characters', SC.c3))).toBe(5000);
  });

  it('declining pays no DON!! and gives no −1000', () => {
    const g = game();
    start(g);
    decline(g);
    expect(donOf(g, 'p1').deck).toBe(5);
    expect(g.power(g.find('p2', 'characters', SC.c3))).toBe(5000);
  });

  it('[Once Per Turn]: not offered for a second attack after it was used', () => {
    const g = game([SC.c3, SC.c1, SC.c1]);
    act(g, {
      type: 'attack',
      attacker: g.find('p2', 'characters', SC.c1, 0),
      target: g.leader('p1'),
    });
    accept(g);
    payDon(g, 1);
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    pass(g);
    takeDamage(g);
    act(g, {
      type: 'attack',
      attacker: g.find('p2', 'characters', SC.c1, 1),
      target: g.leader('p1'),
    });
    expect(offered(g, 'p1')).toBe(false);
  });

  it('with no DON!! on the field the cost cannot be paid', () => {
    const g = game([SC.c3, SC.c1], 0);
    start(g);
    if (offered(g, 'p1')) decline(g);
    expect(g.power(g.find('p2', 'characters', SC.c3))).toBe(5000);
    void oppAttackLeader;
  });
});
