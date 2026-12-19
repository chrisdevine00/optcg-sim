/** OP04-002 Igaram. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, pick, V } from './helpers.ts';
import { activate, canPick, mk, offeredAb, rested, shrinkLeader } from './helpers-a09g1.ts';

const ID = 'OP04-002';
const AB = 'activate';
const ALA = 'OP04-007';
const DECK = [V.c1, ALA, V.c2, V.c3, V.c4, V.c5];
const start = (p1: object = {}) => mk({ characters: [ID], deck: DECK, hand: [], ...p1 });
const finish = (g: ReturnType<typeof mk>) => {
  while (dec(g)?.kind === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
};

describe('OP04-002 Igaram', () => {
  it('[Activate: Main]: rests Igaram and gives your active Leader -5000, looks at 5, adds up to 1 {Alabasta} card, rest to the bottom', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), AB);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'deck', ALA))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'deck', ALA)]);
    finish(g);
    expect(hand(g, 'p1')).toEqual([ALA]);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(g.power(g.leader('p1'))).toBe(0);
    const deck = g.zone('p1', 'deck').map((c) => c.card);
    expect(deck[0]).toBe(V.c5); // the 6th card was not looked at and is now on top
    expect(deck.slice(1).sort()).toEqual([V.c1, V.c2, V.c3, V.c4].sort());
  });

  it('"up to 1": may add nothing; the cost is still paid', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), AB);
    none(g);
    finish(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.power(g.leader('p1'))).toBe(0);
    expect(g.zone('p1', 'deck')).toHaveLength(6);
  });

  it('QA-OP04 Q1: payable when the active Leader is already at 0 power (it goes to -5000)', () => {
    const g = start();
    shrinkLeader(g, 'p1', 5000);
    expect(g.power(g.leader('p1'))).toBe(0);
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(true);
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(g.power(g.leader('p1'))).toBe(-5000);
  });

  it('cannot be activated with a rested Leader or a rested Igaram', () => {
    const a = start({ leader: { card: 'ST01-001', rested: true } });
    expect(offeredAb(a, a.find('p1', 'characters', ID), AB)).toBe(false);
    const b = start({ characters: [rested(ID)] });
    expect(offeredAb(b, b.find('p1', 'characters', ID), AB)).toBe(false);
    expect(dec(b)?.kind).toBe('main');
  });

  it('the Leader power lasts the turn', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), AB);
    none(g);
    finish(g);
    g.act({ type: 'endTurn' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
