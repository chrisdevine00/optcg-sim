/**
 * OP04-067 Miss.MerryChristmas(Drophy) (Purple Character, cost 4, 4000, no Counter, {Baroque Works}).
 * "[Blocker]"   "[Trigger] DON!! −1 (...): Play this card."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  blockers,
  charIds,
  decision,
  donOf,
  handIds,
  LD,
  lifeIds,
  offered,
  oppAttackLeader,
  payDon,
  SC,
  takeDamage,
  theirs,
  toCounterStep,
  toDamage,
  trashIds,
} from './helpers-op04-ind-g3.ts';

const ME = 'OP04-067';

describe('OP04-067 Miss.MerryChristmas(Drophy)', () => {
  it('[Blocker]: she can be declared as the blocker against an attack on my Leader', () => {
    const g = theirs({ characters: [ME] }, {}, LD.akpPurple);
    oppAttackLeader(g);
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });

  it('blocking redirects the attack: no Life is lost', () => {
    const g = theirs({ characters: [ME] }, { characters: [SC.c1] }, LD.akpPurple);
    act(g, { type: 'attack', attacker: g.find('p2', 'characters', SC.c1), target: g.leader('p1') });
    act(g, { type: 'block', blocker: g.find('p1', 'characters', ME) });
    act(g, { type: 'endCounter' });
    takeDamage(g);
    expect(lifeIds(g)).toHaveLength(4);
    expect(charIds(g)).toEqual([ME]);
  });

  it('a 6000 power attacker K.O.s her (4000) when she blocks', () => {
    const g = theirs({ characters: [ME] }, { characters: [SC.c4] }, LD.akpPurple);
    act(g, { type: 'attack', attacker: g.find('p2', 'characters', SC.c4), target: g.leader('p1') });
    act(g, { type: 'block', blocker: g.find('p1', 'characters', ME) });
    act(g, { type: 'endCounter' });
    expect(trashIds(g)).toEqual([ME]);
  });

  it('a rested Drophy cannot block', () => {
    const g = theirs({ characters: [{ card: ME, rested: true } as never] }, {}, LD.akpPurple);
    oppAttackLeader(g);
    expect(blockers(g)).toEqual([]);
  });

  it('she has no Counter value: she cannot be used as a Counter from hand', () => {
    const g = theirs({ hand: [ME] }, {}, LD.akpPurple);
    oppAttackLeader(g);
    act(g, { type: 'block', blocker: null });
    expect(g.legal().some((a) => a.type === 'counter' && a.card === g.find('p1', 'hand', ME))).toBe(
      false,
    );
  });

  const trig = () => {
    const g = theirs(
      { life: [ME, SC.g1, SC.g1], costArea: { active: 3, rested: 0 } },
      {},
      LD.akpPurple,
    );
    toCounterStep(g);
    toDamage(g);
    return g;
  };

  it('[Trigger] DON!! −1: she is played from Life and DON!! is returned', () => {
    const g = trig();
    act(g, { type: 'trigger', activate: true });
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1);
    expect(charIds(g)).toEqual([ME]);
    expect(donOf(g, 'p1').deck).toBe(8);
    expect(decision(g)?.kind).toBe('main');
  });

  it('[Trigger] not activated: she goes to hand', () => {
    const g = trig();
    act(g, { type: 'trigger', activate: false });
    expect(handIds(g)).toEqual([ME]);
    expect(donOf(g, 'p1').deck).toBe(7);
  });

  it('a Drophy played by [Trigger] can block the later attacks the same turn', () => {
    const g = theirs(
      { life: [ME, SC.g1, SC.g1], costArea: { active: 3, rested: 0 } },
      { characters: [SC.c1] },
      LD.akpPurple,
    );
    toCounterStep(g);
    toDamage(g);
    act(g, { type: 'trigger', activate: true });
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1);
    act(g, { type: 'attack', attacker: g.find('p2', 'characters', SC.c1), target: g.leader('p1') });
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });
});
