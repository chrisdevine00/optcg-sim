/**
 * OP08-017 I'd Never Shoot You!!!! (Event, Red, cost 2, {Drum Kingdom}).
 *
 * Card text: "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle.
 * Then, give up to 1 of your opponent's Leader or Character cards -1000 power during this turn.
 * [Trigger] Up to 1 of your Leader or Character cards gains +1000 power during this turn."
 *
 * Rules: an Event [Counter] is played in the Counter Step for its printed cost (CR 10-2-2 / 7-1-3-2);
 * "during this battle" ends with the battle; "during this turn" ends in the End Phase; "up to" may pick
 * none (CR 8-4-4-1); [Trigger] is free and happens when the Life card is revealed from damage.
 */
import { describe, expect, it } from 'vitest';
import {
  CH,
  LD,
  F,
  canCounter,
  choiceCards,
  counterEvent,
  finishEmpty,
  choose,
  hitAndTrigger,
  act,
  attack,
  decision,
  kind,
  passBlock,
  passCounter,
  theirs,
  endTurn,
} from './helpers-op08-ind-g2.ts';

const EVENT = 'OP08-017';

function defend(opts: { don?: number; p1Chars?: string[]; p2Chars?: string[] } = {}) {
  const g = theirs(
    LD.luffy,
    {
      hand: [EVENT],
      characters: opts.p1Chars ?? [CH.marco],
      costArea: { active: opts.don ?? 2, rested: 0 },
    },
    { characters: opts.p2Chars ?? [CH.kingdew] },
  );
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  return g;
}

describe("OP08-017 I'd Never Shoot You!!!!: [Counter] +4000 this battle, then -1000 to an opposing Leader/Character", () => {
  it('happy path: our Leader gets +4000 (5000 -> 9000) and the attacking Leader -1000 (5000 -> 4000), so the attack deals no damage', () => {
    const g = defend();
    const ev = g.find('p1', 'hand', EVENT);
    expect(kind(g)).toBe('counter');
    counterEvent(g, ev, { picks: [[g.leader('p1')], [g.leader('p2')]] });
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(g.power(g.leader('p2'))).toBe(4000);
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
  });

  it('control: without the Event the same 5000 attack on the 5000 Leader connects', () => {
    const g = defend();
    passCounter(g);
    expect(g.life('p1')).toBe(3);
  });

  it('own targets: the Leader or a Character; opposing targets: the Leader or a Character', () => {
    const g = defend();
    const ev = g.find('p1', 'hand', EVENT);
    g.act(g.legal().find((a) => (a.type === 'activate' || a.type === 'counter') && a.card === ev)!);
    expect(choiceCards(g)).toEqual(['ST01-001', CH.marco].sort());
    choose(g, [g.leader('p1')]);
    expect(choiceCards(g)).toEqual(['ST01-001', CH.kingdew].sort());
  });

  it('+4000 can go on a Character instead of the Leader', () => {
    const g = defend();
    const marco = g.find('p1', 'characters', CH.marco);
    counterEvent(g, g.find('p1', 'hand', EVENT), { picks: [[marco], []] });
    expect(g.power(marco)).toBe(9000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"during this battle": the +4000 is gone once the battle is over; the -1000 stays until end of turn', () => {
    const g = defend();
    const marco = g.find('p1', 'characters', CH.marco);
    const kingdew = g.find('p2', 'characters', CH.kingdew);
    counterEvent(g, g.find('p1', 'hand', EVENT), { picks: [[marco], [kingdew]] });
    passCounter(g);
    expect(g.power(marco)).toBe(5000);
    expect(g.power(kingdew)).toBe(6000);
    endTurn(g);
    expect(g.power(kingdew)).toBe(7000);
  });

  it('"up to 1" both times: choosing nobody changes nothing', () => {
    const g = defend();
    counterEvent(g, g.find('p1', 'hand', EVENT), { picks: [[], []] });
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  it('the cost is 2: with only 1 active DON!! it cannot be played as a Counter', () => {
    const g = defend({ don: 1 });
    expect(canCounter(g, g.find('p1', 'hand', EVENT))).toBe(false);
  });

  it('it cannot be played during the Main Phase (it is a [Counter] only)', () => {
    const g = theirs(LD.luffy, { hand: [EVENT], costArea: { active: 2, rested: 0 } }, {});
    expect(g.legal().some((a) => a.type === 'playCard')).toBe(false);
  });

  it('[Trigger]: revealed from Life it gives up to 1 Leader/Character +1000 for the turn', () => {
    const g = theirs(LD.luffy, { life: [EVENT, F.red, F.red, F.red], characters: [CH.marco] }, {});
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    expect(choiceCards(g)).toEqual(['ST01-001', CH.marco].sort());
    const marco = g.find('p1', 'characters', CH.marco);
    act(g, { type: 'pick', choice: marco });
    finishEmpty(g, 'p1');
    expect(g.power(marco)).toBe(6000);
    expect(decision(g)?.kind).toBe('main');
  });
});
