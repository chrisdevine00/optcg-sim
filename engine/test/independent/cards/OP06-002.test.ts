/**
 * OP06-002 Inazuma (Red Character, cost 4, 5000, Counter +1000, {Revolutionary Army}).
 * "If this Character has 7000 power or more, this Character gains [Banish]."
 * QA-OP06: attacks with 7000 power and an opposing Event [Counter] cuts it to 6000 or less: the
 * battle is processed without [Banish].
 */
import { describe, expect, it } from 'vitest';
import { TRIGGER_SPEED } from '../helpers.ts';
import {
  act,
  at,
  attack,
  canCounterWith,
  chooseIfAsked,
  decision,
  EV,
  kind,
  kw,
  LEADER,
  NF,
  passBlock,
  pos,
  pw,
  trash,
  useCounter,
} from './helpers-op06-ind-g1.ts';

const INAZUMA = 'OP06-002';

const withDon = (n: number) => ({ card: INAZUMA, don: n });

describe('OP06-002 Inazuma', () => {
  it('at 7000 power (5000 + 2 DON!!) it has [Banish]', () => {
    const g = pos({ characters: [withDon(2)] });
    const i = at(g, 'p1', 'characters', INAZUMA);
    expect(pw(g, i)).toBe(7000);
    expect(kw(g, i)).toContain('Banish');
  });

  it('boundary: at 6000 power (1 DON!!) it has no [Banish]', () => {
    const g = pos({ characters: [withDon(1)] });
    const i = at(g, 'p1', 'characters', INAZUMA);
    expect(pw(g, i)).toBe(6000);
    expect(kw(g, i)).not.toContain('Banish');
  });

  it('at its printed 5000 power (no DON!!) it has no [Banish]', () => {
    const g = pos({ characters: [INAZUMA] });
    expect(kw(g, at(g, 'p1', 'characters', INAZUMA))).not.toContain('Banish');
  });

  it('"or more": at 8000 power (3 DON!!) it still has [Banish]', () => {
    const g = pos({ characters: [withDon(3)] });
    const i = at(g, 'p1', 'characters', INAZUMA);
    expect(pw(g, i)).toBe(8000);
    expect(kw(g, i)).toContain('Banish');
  });

  it('with [Banish] the damaged Life card is trashed and its [Trigger] cannot be activated', () => {
    const g = pos({ characters: [withDon(2)] }, { life: [TRIGGER_SPEED, NF.mohji, NF.mohji] });
    attack(g, at(g, 'p1', 'characters', INAZUMA), g.leader('p2'));
    passBlock(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(kind(g)).not.toBe('trigger');
    expect(g.zone('p2', 'life')).toHaveLength(2);
    expect(trash(g, 'p2')).toEqual([TRIGGER_SPEED]);
  });

  it('without [Banish] (6000 power) the same Life card is offered its [Trigger]', () => {
    const g = pos({ characters: [withDon(1)] }, { life: [TRIGGER_SPEED, NF.mohji, NF.mohji] });
    attack(g, at(g, 'p1', 'characters', INAZUMA), g.leader('p2'));
    passBlock(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    expect(decision(g)?.player).toBe('p2');
  });

  it('QA-OP06 Q1: an attack at 8000 power cut to 5000 (below the 7000 line) by an opposing Event [Counter] is processed without [Banish]', () => {
    const g = pos(
      { characters: [withDon(3)] },
      { leader: LEADER.luffy, hand: [EV.munch], life: [TRIGGER_SPEED, NF.mohji, NF.mohji] },
    );
    const inazuma = at(g, 'p1', 'characters', INAZUMA);
    attack(g, inazuma, g.leader('p2'));
    passBlock(g);
    expect(kind(g)).toBe('counter');
    expect(canCounterWith(g, at(g, 'p2', 'hand', EV.munch))).toBe(true);
    useCounter(g, at(g, 'p2', 'hand', EV.munch), inazuma);
    chooseIfAsked(g, [inazuma]);
    expect(pw(g, inazuma)).toBe(5000);
    expect(kw(g, inazuma)).not.toContain('Banish');
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
  });

  it('[Banish] is lost the moment power drops below 7000 and kept at exactly 7000', () => {
    const g = pos({ characters: [withDon(2)] });
    const i = at(g, 'p1', 'characters', INAZUMA);
    expect(kw(g, i)).toContain('Banish');
    const g2 = pos({ characters: [withDon(1)] });
    expect(kw(g2, at(g2, 'p1', 'characters', INAZUMA))).not.toContain('Banish');
  });

  it('only its own power counts: a 7000 power ally next to a 5000 Inazuma does not give it [Banish]', () => {
    const g = pos({ characters: [INAZUMA, NF.p7000] });
    expect(kw(g, at(g, 'p1', 'characters', INAZUMA))).not.toContain('Banish');
  });
});
