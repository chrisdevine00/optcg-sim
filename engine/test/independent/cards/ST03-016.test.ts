/**
 * ST03-016 Thrust Pad Cannon (Event, Blue, cost 2, {Revolutionary Army}/{The Seven Warlords of the Sea}).
 * "[Counter] Return up to 1 Character with a cost of 3 or less to the owner's hand.
 * [Trigger] Activate this card's [Counter] effect."
 * Official Q&A (ledger Q51-Q53): returning the attacker or the attacked Character ends the battle;
 * my own Character may be returned; a Character I return may still be used as a Counter that battle.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  attack,
  atMain,
  canCounterWith,
  chars,
  choose,
  chooseIfAsked,
  chooseNone,
  finishCounter,
  hand,
  kind,
  offered,
  passBlock,
  pos,
  restedDon,
  toCounterStep,
  useCounter,
  VN,
} from './helpers-st0109-ind-g2.ts';

const U = 'ST03-016';

/** p2 attacks p1's Leader with `attacker`; p1 holds Thrust Pad Cannon and `p1chars`. */
function counterStep(attacker: string, p1chars: string[] = [], p2extra: string[] = []) {
  const g = pos(
    { hand: [U], characters: p1chars, life: [VN.c1, VN.c1, VN.c1] },
    { characters: [attacker, ...p2extra] },
    'p2',
  );
  toCounterStep(g, attacker, g.leader('p1'));
  return g;
}

describe('ST03-016 Thrust Pad Cannon', () => {
  it('[Counter] offers Characters with cost 3 or less (3 is the boundary), not cost 4', () => {
    const g = counterStep(VN.c3, [], [VN.c4, VN.c1]);
    useCounter(g, g.find('p1', 'hand', U), g.leader('p1'));
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c1, VN.c3].sort());
  });

  it('(Q51) returning the attacker: after the Counter Step the Leader has taken no damage', () => {
    const g = counterStep(VN.c3);
    useCounter(g, g.find('p1', 'hand', U), g.leader('p1'));
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(hand(g, 'p2')).toEqual([VN.c3]);
    expect(chars(g, 'p2')).toEqual([]);
    if (kind(g) === 'counter') finishCounter(g);
    expect(g.life('p1')).toBe(3);
    expect(atMain(g, 'p2')).toBe(true);
  });

  // CR 7-1-3-1-3: the moved-card check runs at the end of the Counter Step, so the step stays
  // open; ending it ends the battle with nothing happening (Q51).
  it('(Q51, CR 7-1-3-1-3) returning the attacker: the Counter Step stays open, then the battle ends with no damage', () => {
    const g = counterStep(VN.c3);
    const life = g.life('p1');
    useCounter(g, g.find('p1', 'hand', U), g.leader('p1'));
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(kind(g)).toBe('counter');
    finishCounter(g);
    expect(atMain(g, 'p2')).toBe(true);
    expect(g.life('p1')).toBe(life);
  });

  it('(Q51) returning the attacked Character: nothing else happens to it or to the attacker', () => {
    const g = pos(
      { hand: [U], characters: [{ card: VN.c3, rested: true }] },
      { characters: [VN.c4] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c4), at(g, 'p1', 'characters', VN.c3));
    passBlock(g);
    useCounter(g, g.find('p1', 'hand', U), at(g, 'p1', 'characters', VN.c3));
    choose(g, [at(g, 'p1', 'characters', VN.c3)]);
    expect(hand(g, 'p1')).toEqual([VN.c3]);
    if (kind(g) === 'counter') finishCounter(g);
    expect(chars(g, 'p2')).toEqual([VN.c4]);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('(Q51, CR 7-1-3-1-3) returning the attacked Character: the Counter Step stays open, then the battle ends', () => {
    const g = pos(
      { hand: [U], characters: [{ card: VN.c3, rested: true }] },
      { characters: [VN.c4] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c4), at(g, 'p1', 'characters', VN.c3));
    passBlock(g);
    useCounter(g, g.find('p1', 'hand', U), at(g, 'p1', 'characters', VN.c3));
    choose(g, [at(g, 'p1', 'characters', VN.c3)]);
    expect(kind(g)).toBe('counter');
    finishCounter(g);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('(Q52) my own Character may be returned to my hand', () => {
    const g = counterStep(VN.c4, [VN.c2]);
    useCounter(g, g.find('p1', 'hand', U), g.leader('p1'));
    expect(offered(g)).toEqual([VN.c2]);
    choose(g, [at(g, 'p1', 'characters', VN.c2)]);
    expect(hand(g, 'p1')).toEqual([VN.c2]);
  });

  it('(Q53) a Character returned to my hand can be used as a Character Counter in the same battle', () => {
    const g = counterStep(VN.c4, [VN.c2]);
    useCounter(g, g.find('p1', 'hand', U), g.leader('p1'));
    choose(g, [at(g, 'p1', 'characters', VN.c2)]);
    expect(kind(g)).toBe('counter');
    expect(canCounterWith(g, g.find('p1', 'hand', VN.c2))).toBe(true);
  });

  it('"up to 1": may return nothing; cost 2 is paid and the attack goes on', () => {
    const g = counterStep(VN.c4);
    useCounter(g, g.find('p1', 'hand', U), g.leader('p1'));
    chooseIfAsked(g, []);
    if (kind(g) === 'choose') chooseNone(g);
    expect(restedDon(g, 'p1')).toBe(2);
    finishCounter(g);
    expect(g.life('p1')).toBe(2);
  });

  it('returns only 1 Character even if several qualify', () => {
    const g = counterStep(VN.c3, [], [VN.c1, VN.c2]);
    useCounter(g, g.find('p1', 'hand', U), g.leader('p1'));
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(chars(g, 'p2')).toHaveLength(2);
  });

  it('[Trigger]: revealed from Life it activates the [Counter] effect and returns a Character', () => {
    const g = pos({ life: [U, VN.c1, VN.c1] }, { characters: [VN.c4, VN.c2] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c2]);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(hand(g, 'p2')).toEqual([VN.c2]);
    expect(restedDon(g, 'p1')).toBe(0);
  });

  it('[Counter] is not an effect for my Main Phase', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c3] });
    expect(g.legal().some((a) => a.type === 'activate' && a.card === g.find('p1', 'hand', U))).toBe(
      false,
    );
  });
});
