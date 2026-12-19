/**
 * OP03-010 Fossa (Character, Red, cost 2, 2000, Counter +1000, {Whitebeard Pirates}, [Blocker]).
 * "[Blocker] (After your opponent declares an attack, you may rest this card to make it the new
 * target of the attack.)"
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  act,
  blockers,
  hand,
  kind,
  rested,
  SC,
  side,
  theirTurn,
  useCounter,
  canCounterWith,
} from './helpers-op03-ind-g1.ts';

const FOSSA = 'OP03-010';

function game(p1: Partial<PlayerSpec> = {}) {
  return theirTurn(
    side(SC.luffy, SC.c1, { characters: [FOSSA, SC.c3], ...p1 }),
    side(SC.croc, SC.mohji, { characters: [SC.c4] }),
  );
}

const hit = (g: ReturnType<typeof game>, target: string) =>
  act(g, { type: 'attack', attacker: g.find('p2', 'characters', SC.c4), target });

describe('OP03-010 Fossa: [Blocker]', () => {
  it('Fossa can be chosen as a blocker when my Leader is attacked', () => {
    const g = game();
    hit(g, g.leader('p1'));
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toEqual([g.find('p1', 'characters', FOSSA)]);
  });

  it('blocking rests Fossa and makes it the new target: Fossa (2000) is K.O.’d by a 6000 attacker, my Life is untouched', () => {
    const g = game();
    hit(g, g.leader('p1'));
    act(g, { type: 'block', blocker: g.find('p1', 'characters', FOSSA) });
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([SC.c3]);
    expect(g.life('p1')).toBe(4);
  });

  it('it can also block an attack aimed at another of my Characters', () => {
    const g = game({ characters: [FOSSA, { card: SC.c3, rested: true }] });
    hit(g, g.find('p1', 'characters', SC.c3));
    expect(blockers(g)).toContain(g.find('p1', 'characters', FOSSA));
  });

  it('a rested Fossa cannot block', () => {
    const g = game({ characters: [rested(FOSSA)] });
    hit(g, g.leader('p1'));
    expect(kind(g) === 'block' ? blockers(g) : []).toEqual([]);
  });

  it('not blocking: the attack goes through to my Leader', () => {
    const g = game();
    hit(g, g.leader('p1'));
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    if (kind(g) === 'trigger') act(g, { type: 'trigger', activate: false });
    expect(g.life('p1')).toBe(3);
    expect(g.zone('p1', 'characters')).toHaveLength(2);
  });

  it('Fossa is not forced to block: when it declines, it stays active', () => {
    const g = game();
    hit(g, g.leader('p1'));
    act(g, { type: 'block', blocker: null });
    expect(g.card(g.find('p1', 'characters', FOSSA)).rested).toBe(false);
  });

  it('it only blocks once per attack: after blocking it cannot be named as blocker again', () => {
    const g = game({ characters: [FOSSA] });
    hit(g, g.leader('p1'));
    act(g, { type: 'block', blocker: g.find('p1', 'characters', FOSSA) });
    expect(g.card(g.find('p1', 'characters', FOSSA)).rested).toBe(true);
    expect(kind(g)).toBe('counter');
  });

  it('as a card in hand Fossa can be used as a Counter for +1000 (printed Counter value)', () => {
    const g = game({ hand: [FOSSA] });
    hit(g, g.leader('p1'));
    act(g, { type: 'block', blocker: null });
    expect(canCounterWith(g, g.find('p1', 'hand', FOSSA))).toBe(true);
    useCounter(g, g.find('p1', 'hand', FOSSA), g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
