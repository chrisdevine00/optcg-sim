/**
 * OP01-086 Overheat (Blue Event, cost 2, {Donquixote Pirates}/{The Seven Warlords of the Sea}).
 * Card text: "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle.
 * Then, return up to 1 active Character with a cost of 3 or less to the owner's hand."
 */
import { describe, expect, it } from 'vitest';
import { isLegal } from '../helpers.ts';
import {
  act,
  at,
  C4,
  chars,
  choices,
  choose,
  chooseNone,
  chooseIfAsked,
  hand,
  kind,
  L4,
  offered,
  pos,
  restedDon,
  toCounterStep,
  trash,
  useCounter,
  VN,
} from './helpers-op01-ind-g4.ts';

const E = C4.overheat;

/** p2's attacker `atk` (default Marco, 5000) hits p1's Leader; p1 is in the Counter Step holding Overheat. */
function step(p1chars: string[] = [], p2chars: string[] = [], atk: string = VN.c3) {
  const g = pos({ hand: [E], characters: p1chars }, { characters: [atk, ...p2chars] }, 'p2');
  toCounterStep(g, atk);
  return g;
}
const use = (g: ReturnType<typeof step>) => useCounter(g, at(g, 'p1', 'hand', E), g.leader('p1'));
const close = (g: ReturnType<typeof step>) => {
  act(g, { type: 'endCounter' });
  for (let i = 0; i < 4 && kind(g) === 'trigger'; i++) act(g, { type: 'trigger', activate: false });
};

describe('OP01-086 Overheat', () => {
  it('+4000 on my Leader: 9000 beats a 5000 attacker, so no damage is taken', () => {
    const g = step();
    use(g);
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    close(g);
    expect(g.life('p1')).toBe(3);
  });

  it('the +4000 lasts only for the battle', () => {
    const g = step();
    use(g);
    choose(g, [g.leader('p1')]);
    close(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('can boost a Character instead of the Leader, which then takes the hit at 5000', () => {
    const g = step([VN.c2]);
    const mine = at(g, 'p1', 'characters', VN.c2);
    use(g);
    expect(choices(g).sort()).toEqual([g.leader('p1'), mine].sort());
    choose(g, [mine]);
    chooseNone(g);
    expect(g.power(mine)).toBe(8000);
    expect(g.power(g.leader('p1'))).toBe(5000);
    close(g);
    expect(g.life('p1')).toBe(2);
  });

  it('then returns an active Character with cost 3 or less to its owner’s hand', () => {
    const g = step([], [VN.c2]);
    use(g);
    choose(g, [g.leader('p1')]);
    const target = at(g, 'p2', 'characters', VN.c2);
    choose(g, [target]);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
    expect(hand(g, 'p2')).toEqual([VN.c2]);
  });

  it('only active Characters of cost 3 or less are offered: not cost 4, not a rested one, not the rested attacker', () => {
    const g = pos(
      { hand: [E], characters: [VN.c4, { card: VN.c1, rested: true }] },
      { characters: [VN.c3, VN.c2, VN.c4, { card: VN.c1, rested: true }] },
      'p2',
    );
    toCounterStep(g, VN.c3);
    use(g);
    choose(g, [g.leader('p1')]);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c2]);
  });

  it('my own active Characters of cost 3 or less may be returned too', () => {
    const g = step([VN.c2]);
    use(g);
    choose(g, [g.leader('p1')]);
    expect(offered(g)).toEqual([VN.c2]);
    choose(g, [at(g, 'p1', 'characters', VN.c2)]);
    expect(hand(g, 'p1')).toEqual([VN.c2]);
    expect(chars(g, 'p1')).toEqual([]);
  });

  it('"up to 1": nothing is returned if I choose none, and two candidates return only one', () => {
    const g = step([], [VN.c2, VN.c1]);
    use(g);
    choose(g, [g.leader('p1')]);
    chooseIfAsked(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(hand(g, 'p2')).toEqual([VN.c1]);
  });

  it('the two parts are independent: with no power target chosen the return still happens', () => {
    const g = step([], [VN.c2]);
    use(g);
    chooseNone(g);
    chooseIfAsked(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(hand(g, 'p2')).toEqual([VN.c2]);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('costs 2 DON!! and the Event goes to the trash', () => {
    const g = step();
    use(g);
    expect(restedDon(g, 'p1')).toBe(2);
    expect(trash(g, 'p1')).toEqual([E]);
  });

  it('cannot be played from the hand in my own Main Phase', () => {
    const g = pos({ hand: [E], leader: L4.croc }, { characters: [VN.c2] });
    expect(isLegal(g, { type: 'playCard', card: at(g, 'p1', 'hand', E) })).toBe(false);
  });
});
