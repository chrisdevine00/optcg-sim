/**
 * OP02-089 Judgment of Hell (Purple Event, cost 2, type Impel Down).
 *
 * Card text: "[Counter] DON!! −1 (You may return the specified number of DON!! cards from your field
 * to your DON!! deck.): Give up to a total of 2 of your opponent's Leader or Character cards −3000
 * power during this turn. [Trigger] If your opponent has 6 or more DON!! cards on their field, your
 * opponent returns 1 DON!! card from their field to their DON!! deck."
 *
 * Official Q&A (OP02-089): "up to a total of 2" allows 1 Leader and 1 Character, or 2 Characters, but
 * not 1 Character twice (−6000); the opponent may return a DON!! given to their Leader or Character
 * with the [Trigger]; the opponent, not you, chooses which DON!! to return.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock } from '../helpers.ts';
import {
  C,
  choices,
  choose,
  chooseNone,
  decider,
  donOf,
  endTurnOf,
  kind,
  LD,
  OP,
  payDon,
  pickAll,
  sorted,
  theirs,
  useCounter,
} from './helpers-op02-ind-g4.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = OP.judgment;

/** p2's 6000 Character attacks p1's Leader; p1 holds Judgment of Hell in the Counter Step. */
function counterStep(p2 = {}) {
  const g = theirs({ hand: [ME] }, { characters: [C.c4, C.c2], ...p2 });
  attack(g, g.find('p2', 'characters', C.c4), g.leader('p1'));
  passBlock(g);
  return g;
}

/** Use the Counter and pay DON!! −1; the target question is pending. */
function useIt(g: TestGame) {
  useCounter(g, g.find('p1', 'hand', ME), g.leader('p1'));
  payDon(g, 1);
}

describe('OP02-089 Judgment of Hell: [Counter] DON!! −1, −3000 power to up to a total of 2', () => {
  it('−3000 on the attacker makes it 3000 power: it loses to the 5000 Leader and no damage is dealt', () => {
    const g = counterStep();
    const atk = g.find('p2', 'characters', C.c4);
    useIt(g);
    choose(g, [atk]);
    expect(g.power(atk)).toBe(3000);
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
  });

  it('without the Counter the same attack succeeds (baseline)', () => {
    const g = counterStep();
    act(g, { type: 'endCounter' });
    if (kind(g) === 'trigger') act(g, { type: 'trigger', activate: false });
    expect(g.life('p1')).toBe(3);
  });

  it('Q&A: may choose 1 Leader and 1 Character, each gets −3000', () => {
    const g = counterStep();
    useIt(g);
    const atk = g.find('p2', 'characters', C.c4);
    pickAll(g, [g.leader('p2'), atk]);
    expect(g.power(g.leader('p2'))).toBe(2000);
    expect(g.power(atk)).toBe(3000);
    expect(g.power(g.find('p2', 'characters', C.c2))).toBe(4000);
  });

  it('Q&A: may choose 2 Characters, each gets −3000', () => {
    const g = counterStep();
    useIt(g);
    const [a, b] = [g.find('p2', 'characters', C.c4), g.find('p2', 'characters', C.c2)];
    pickAll(g, [a, b]);
    expect(g.power(a)).toBe(3000);
    expect(g.power(b)).toBe(1000);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  it('Q&A: not 1 Character twice: after choosing a Character it is not offered again, total −3000', () => {
    const g = counterStep();
    useIt(g);
    const atk = g.find('p2', 'characters', C.c4);
    act(g, { type: 'pick', choice: atk });
    expect(choices(g)).not.toContain(atk);
    act(g, { type: 'done' });
    expect(g.power(atk)).toBe(3000);
  });

  it('"up to": may choose nobody, but the DON!! −1 cost has been paid', () => {
    const g = counterStep();
    useIt(g);
    chooseNone(g);
    expect(g.power(g.find('p2', 'characters', C.c4))).toBe(6000);
    expect(donOf(g, 'p1').deck).toBe(6);
  });

  it('only opposing Leader and Characters are offered, not my own Leader', () => {
    const g = counterStep();
    useIt(g);
    expect(choices(g)).not.toContain(g.leader('p1'));
    expect(choices(g).sort()).toEqual(
      [g.leader('p2'), g.find('p2', 'characters', C.c4), g.find('p2', 'characters', C.c2)].sort(),
    );
  });

  it('costs 2 DON!! to play plus DON!! −1: 2 rested, 1 returned, Event goes to the trash', () => {
    const g = counterStep();
    useIt(g);
    chooseNone(g);
    expect(donOf(g, 'p1')).toMatchObject({ deck: 6, active: 2, rested: 2 });
    expect(sorted(g, 'p1', 'trash')).toEqual([ME]);
    expect(sorted(g, 'p1', 'hand')).toEqual([]);
  });

  it('the −3000 lasts for this turn only: the target is back to its power after the turn ends', () => {
    const g = counterStep();
    useIt(g);
    const atk = g.find('p2', 'characters', C.c4);
    choose(g, [atk]);
    act(g, { type: 'endCounter' });
    expect(g.power(atk)).toBe(3000);
    endTurnOf(g, 'p2');
    expect(g.power(atk)).toBe(6000);
  });
});

describe('OP02-089 Judgment of Hell: [Trigger] if the opponent has 6 or more DON!!, they return 1', () => {
  function trigger(p2Don: { active: number; rested: number }, p2 = {}) {
    const g = theirs(
      { life: [ME, C.fill, C.fill, C.fill] },
      { costArea: p2Don, characters: [C.c3], ...p2 },
    );
    attack(g, g.find('p2', 'characters', C.c3), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    return g;
  }

  it('with 6 DON!! on the field the opponent returns 1 (they choose which)', () => {
    const g = trigger({ active: 4, rested: 2 });
    expect(decider(g)).toBe('p2');
    payDon(g, 1, 'costRested');
    expect(donOf(g, 'p2')).toMatchObject({ deck: 5, active: 4, rested: 1 });
  });

  it('with 5 DON!! on the field nothing is returned (the boundary)', () => {
    const g = trigger({ active: 3, rested: 2 });
    expect(kind(g)).not.toBe('choose');
    expect(donOf(g, 'p2')).toMatchObject({ deck: 5, active: 3, rested: 2 });
  });

  it('with 10 DON!! on the field exactly 1 is returned', () => {
    const g = trigger({ active: 10, rested: 0 });
    if (kind(g) === 'choose') payDon(g, 1);
    expect(donOf(g, 'p2')).toMatchObject({ deck: 1, active: 9 });
  });

  it('Q&A: a DON!! given to their Leader counts and can be returned', () => {
    const g = trigger({ active: 0, rested: 0 }, { leader: { card: LD.luffy, don: 6 } });
    if (kind(g) === 'choose') payDon(g, 1, 'given', g.leader('p2'));
    expect(donOf(g, 'p2')).toMatchObject({ given: 5, deck: 5 });
  });

  it('not using the [Trigger]: the Event goes to the hand and the opponent keeps all DON!!', () => {
    const g = theirs(
      { life: [ME, C.fill, C.fill, C.fill] },
      { costArea: { active: 6, rested: 0 }, characters: [C.c3] },
    );
    attack(g, g.find('p2', 'characters', C.c3), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: false });
    expect(sorted(g, 'p1', 'hand')).toEqual([ME]);
    expect(donOf(g, 'p2')).toMatchObject({ deck: 4, active: 6 });
  });
});
