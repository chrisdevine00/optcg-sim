/** OP04-074 Colors Trap. */
import { describe, expect, it } from 'vitest';
import { accept, addMost, payDon, don, expectDecision, none, pick, V } from './helpers.ts';
import { BW_LEADER, ca, canActivate, canPick, counterStep, useCounter } from './helpers-op04g4.ts';
import { damageWith } from './helpers-op04g3.ts';

const ID = 'OP04-074';
const under = (active = 3) =>
  counterStep(
    { leader: BW_LEADER, hand: [ID], characters: [V.c3], costArea: ca(active) },
    { characters: [V.c3, V.c5] },
  );

describe('OP04-074 Colors Trap', () => {
  it('[Counter] DON!! −1: +1000 this battle, then rest an opposing Character with cost 4 or less', () => {
    const g = under();
    useCounter(g, ID);
    accept(g);
    payDon(g);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(5000 + 1000);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(true);
    expect(don(g, 'p1').deck).toBe(8); // 7 + the DON!! -1 (the Event's own cost rests DON!!)
  });

  it('the +1000 can go to a Character', () => {
    const g = under();
    useCounter(g, ID);
    accept(g);
    payDon(g);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000 + 1000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"up to 1": both picks may be left empty', () => {
    const g = under();
    useCounter(g, ID);
    accept(g);
    payDon(g);
    none(g);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(false);
    expectDecision(g, 'counter', 'p1');
  });

  it('must not be playable with no DON!! on the field (DON!! −1 and the cost 1)', () => {
    const g = under(0);
    expect(canActivate(g, g.find('p1', 'hand', ID), 'counter')).toBe(false);
  });

  it('[Trigger] add up to 1 DON!! card from the DON!! deck and set it as active', () => {
    const g = damageWith(ID);
    g.act({ type: 'trigger', activate: true });
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 0 });
  });
});
