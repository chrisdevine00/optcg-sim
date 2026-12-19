/**
 * OP04-059 Iceburg (Purple Character, cost 1, 0 power, Counter +1000, {Galley-La Company}/{Water Seven}).
 * "[On Your Opponent's Attack] DON!! −1 (You may return the specified number of DON!! cards from your
 * field to your DON!! deck.): If your Leader has the [Water Seven] type, this Character gains
 * [Blocker] during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  blockers,
  charIds,
  decline,
  decision,
  donOf,
  LD,
  offered,
  oppAttackLeader,
  payDon,
  SC,
  theirs,
  trashIds,
  kind,
  lifeIds,
  takeDamage,
} from './helpers-op04-ind-g3.ts';

const ME = 'OP04-059';
const game = (leader: string = LD.waterSeven, active = 5, opp: string[] = []) =>
  theirs({ characters: [ME], costArea: { active, rested: 0 } }, { characters: opp }, leader, SC.g1);

function use(g: ReturnType<typeof game>) {
  oppAttackLeader(g);
  accept(g);
  payDon(g, 1);
}

describe('OP04-059 Iceburg', () => {
  it("[On Your Opponent's Attack]: the effect is offered when the opponent attacks", () => {
    const g = game();
    oppAttackLeader(g);
    expect(offered(g, 'p1')).toBe(true);
  });

  it('Water Seven Leader: pays DON!! −1 and Iceburg can then be declared as a blocker', () => {
    const g = game();
    use(g);
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
    expect(donOf(g, 'p1').deck).toBe(6);
  });

  it('without the effect Iceburg is no blocker', () => {
    const g = game();
    oppAttackLeader(g);
    decline(g);
    expect(blockers(g)).toEqual([]);
    expect(donOf(g, 'p1').deck).toBe(5);
  });

  it('Leader without the [Water Seven] type: no [Blocker] is gained', () => {
    const g = game(LD.akpPurple);
    oppAttackLeader(g);
    if (offered(g, 'p1')) {
      accept(g);
      payDon(g, 1);
    }
    expect(blockers(g)).toEqual([]);
  });

  it('with no DON!! on the field the cost cannot be paid: no blocker', () => {
    const g = game(LD.waterSeven, 0);
    oppAttackLeader(g);
    if (offered(g, 'p1')) decline(g);
    expect(blockers(g)).toEqual([]);
  });

  it('blocking with the 0 power Iceburg: the attack is redirected, no Life is lost, Iceburg is K.O.d', () => {
    const g = game(LD.waterSeven, 5, [SC.c1]);
    act(g, {
      type: 'attack',
      attacker: g.find('p2', 'characters', SC.c1),
      target: g.leader('p1'),
    });
    accept(g);
    payDon(g, 1);
    act(g, { type: 'block', blocker: g.find('p1', 'characters', ME) });
    act(g, { type: 'endCounter' });
    takeDamage(g);
    expect(lifeIds(g)).toHaveLength(4);
    expect(charIds(g)).toEqual([]);
    expect(trashIds(g)).toEqual([ME]);
  });

  it('"during this turn": Iceburg can block a second attack in the same turn', () => {
    const g = game(LD.waterSeven, 5, [SC.c1, SC.c2]);
    act(g, {
      type: 'attack',
      attacker: g.find('p2', 'characters', SC.c1),
      target: g.leader('p1'),
    });
    accept(g);
    payDon(g, 1);
    // do not block this time
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    takeDamage(g);
    expect(decision(g)?.kind).toBe('main');
    act(g, {
      type: 'attack',
      attacker: g.find('p2', 'characters', SC.c2),
      target: g.leader('p1'),
    });
    if (offered(g, 'p1')) decline(g);
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });

  it('DON!! −1 returns exactly 1 DON!! card to the DON!! deck', () => {
    const g = game();
    use(g);
    const d = donOf(g, 'p1');
    expect(d.active + d.rested).toBe(4);
    expect(d.deck).toBe(6);
  });

  it('no other Character gains [Blocker]: only Iceburg is offered with a second Character in play', () => {
    const g = theirs(
      { characters: [ME, SC.c3], costArea: { active: 5, rested: 0 } },
      {},
      LD.waterSeven,
      SC.g1,
    );
    use(g);
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });
});
