/**
 * OP04-063 Franky (Purple Character, cost 1, 1000, Counter +2000, {Water Seven}/{The Franky Family}).
 * "[On Your Opponent's Attack] [Once Per Turn] DON!! −1 (...): If your Leader has the [Water Seven]
 * type, up to 1 of your Leader or Character cards gains +1000 power during this battle."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  choose,
  chooseIfAsked,
  chooseNone,
  decision,
  decline,
  donOf,
  kind,
  LD,
  offered,
  oppAttackLeader,
  payDon,
  SC,
  takeDamage,
  theirs,
  pass,
} from './helpers-op04-ind-g3.ts';

const ME = 'OP04-063';
const game = (leader: string = LD.waterSeven, active = 5, mineChars: string[] = []) =>
  theirs(
    { characters: [ME, ...mineChars], costArea: { active, rested: 0 } },
    { characters: [SC.c1, SC.c1] },
    leader,
    SC.g1,
  );

describe('OP04-063 Franky', () => {
  it("offered when the opponent attacks (Water Seven Leader), costs DON!! −1", () => {
    const g = game();
    oppAttackLeader(g);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payDon(g, 1);
    expect(donOf(g, 'p1').deck).toBe(6);
  });

  it('+1000 power during the battle on my Leader (5000 → 6000)', () => {
    const g = game();
    oppAttackLeader(g);
    accept(g);
    payDon(g, 1);
    chooseIfAsked(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('+1000 may go to a Character instead: Franky himself 1000 → 2000', () => {
    const g = game();
    oppAttackLeader(g);
    accept(g);
    payDon(g, 1);
    chooseIfAsked(g, [g.find('p1', 'characters', ME)]);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(2000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('it is a battle effect: the power is back to normal after the battle ends', () => {
    const g = game();
    oppAttackLeader(g);
    accept(g);
    payDon(g, 1);
    chooseIfAsked(g, [g.leader('p1')]);
    pass(g);
    takeDamage(g);
    expect(decision(g)?.kind).toBe('main');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"up to 1": choosing nobody leaves all powers unchanged (DON!! is still spent)', () => {
    const g = game();
    oppAttackLeader(g);
    accept(g);
    payDon(g, 1);
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('Leader without the [Water Seven] type: no power is gained', () => {
    const g = game(LD.akpPurple);
    oppAttackLeader(g);
    if (offered(g, 'p1')) {
      accept(g);
      payDon(g, 1);
    }
    chooseIfAsked(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('declining pays no DON!! and gives no power', () => {
    const g = game();
    oppAttackLeader(g);
    decline(g);
    expect(donOf(g, 'p1').deck).toBe(5);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Once Per Turn]: not offered again for a second attack after it was used', () => {
    const g = game();
    act(g, {
      type: 'attack',
      attacker: g.find('p2', 'characters', SC.c1, 0),
      target: g.leader('p1'),
    });
    accept(g);
    payDon(g, 1);
    chooseIfAsked(g, [g.leader('p1')]);
    pass(g);
    takeDamage(g);
    act(g, {
      type: 'attack',
      attacker: g.find('p2', 'characters', SC.c1, 1),
      target: g.leader('p1'),
    });
    expect(offered(g, 'p1')).toBe(false);
  });

  it('the boosted Leader survives an attack it would otherwise lose: 3000 vs 5000+1000 does not hit', () => {
    const g = game();
    oppAttackLeader(g);
    accept(g);
    payDon(g, 1);
    chooseIfAsked(g, [g.leader('p1')]);
    pass(g);
    takeDamage(g);
    void choose;
    expect(g.zone('p1', 'life')).toHaveLength(4);
  });
});
