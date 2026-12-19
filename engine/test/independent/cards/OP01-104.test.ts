/**
 * OP01-104 Speed (Purple Character, cost 2, 3000, Counter +1000, {Animal Kingdom Pirates}/{SMILE}).
 * No effect text. "[Trigger] Play this card."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  chars,
  donOf,
  finishBattle,
  hand,
  kind,
  mine,
  play,
  SC,
  theirs,
  theyAttack,
  trash,
} from './helpers-op01-ind-g5.ts';

const U = 'OP01-104';

/** p2 swings a 5000 Marco at p1's Leader; p1's top Life card is Speed. Stops at the [Trigger] decision. */
function hitWithSpeedOnTop(extra: Parameters<typeof theirs>[0] = {}) {
  const g = theirs(
    { life: [U, SC.gordon, SC.gordon, SC.gordon], ...extra },
    { characters: [SC.marco] },
  );
  theyAttack(g, SC.marco);
  act(g, { type: 'block', blocker: null });
  act(g, { type: 'endCounter' });
  return g;
}

describe('OP01-104 Speed', () => {
  it('[Trigger]: activating plays Speed onto the field instead of adding it to hand', () => {
    const g = hitWithSpeedOnTop();
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(chars(g, 'p1')).toEqual([U]);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.life('p1')).toBe(3);
  });

  it('[Trigger]: declining adds Speed to hand and plays nothing', () => {
    const g = hitWithSpeedOnTop();
    act(g, { type: 'trigger', activate: false });
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([U]);
  });

  it('playing it by [Trigger] costs no DON!!', () => {
    const g = hitWithSpeedOnTop({ costArea: { active: 0, rested: 0 } });
    act(g, { type: 'trigger', activate: true });
    expect(chars(g, 'p1')).toEqual([U]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 0 });
  });

  it('a Character played by [Trigger] enters active (not rested)', () => {
    const g = hitWithSpeedOnTop();
    act(g, { type: 'trigger', activate: true });
    expect(g.card(g.find('p1', 'characters', U)).rested).toBe(false);
  });

  it('with 5 Characters in play the [Trigger] play asks which one to trash first', () => {
    const five = [SC.gordon, SC.sai, SC.marco, SC.sunny, SC.hajrudin];
    const g = hitWithSpeedOnTop({ characters: five });
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    act(g, { type: 'pick', choice: g.find('p1', 'characters', SC.sai) });
    if (kind(g) === 'choose') act(g, { type: 'done' });
    expect(chars(g, 'p1')).toContain(U);
    expect(chars(g, 'p1')).toHaveLength(5);
    expect(trash(g, 'p1')).toEqual([SC.sai]);
  });

  it('played from hand on its owner’s turn: costs 2 DON!! and no decision follows', () => {
    const g = mine({ hand: [U], costArea: { active: 5, rested: 0 } });
    play(g, g.find('p1', 'hand', U));
    expect(chars(g, 'p1')).toEqual([U]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 2 });
    expect(kind(g)).toBe('main');
  });

  it('it is a 3000 power Character with Counter +1000', () => {
    const g = hitWithSpeedOnTop();
    act(g, { type: 'trigger', activate: true });
    expect(g.power(g.find('p1', 'characters', U))).toBe(3000);
    finishBattle(g);
  });

  it('as a Counter from hand it adds +1000 to the defender', () => {
    const g = theirs({ hand: [U] }, { characters: [SC.marco] });
    theyAttack(g, SC.marco);
    act(g, { type: 'block', blocker: null });
    const speed = g.find('p1', 'hand', U);
    const counter = g.legal().find((a) => a.type === 'counter' && a.card === speed);
    expect(counter).toBeDefined();
    g.act(counter!);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });
});
