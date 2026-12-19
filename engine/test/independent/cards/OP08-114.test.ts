/**
 * OP08-114 S-Hawk (Yellow Character, cost 4, 5000, Counter +1000, <Slash>, {Egghead}/{Seraphim}).
 * "[DON!! x1] If you have less Life cards than your opponent, this Character cannot be K.O.'d in
 *  battle by <Slash> attribute cards and gains +2000 power."
 * "[Trigger] You may trash 1 card from your hand: If you have 2 or less Life cards, play this card."
 * Official Q&A (QA-OP08 Q24): the +2000 power applies in battles against any attribute, not only <Slash>.
 * Scenery: OP04-087 Trafalgar Law (<Slash>, 7000) and OP02-006 Kingdew (<Strike>, 7000) as attackers.
 * Hawk is placed rested (Characters can only be attacked when rested) with 1 DON!! given.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, passBlock, takeDamage } from '../helpers.ts';
import {
  chars,
  drive,
  fill,
  hand,
  kind,
  theirs,
  trash,
  triggerHit,
  V,
} from './helpers-op08-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

const HAWK = 'OP08-114';

/** p1: Hawk (rested, `don` given), `p1life` Life; p2: `attacker`, `p2life` Life. */
function pos(opts: { don?: number; p1life?: number; p2life?: number; attacker?: string }) {
  const p1: Partial<PlayerSpec> = {
    characters: [{ card: HAWK, don: opts.don ?? 1, rested: true }],
    life: fill(V.gordon, opts.p1life ?? 3),
  };
  const p2: Partial<PlayerSpec> = {
    characters: [opts.attacker ?? V.slash7],
    life: fill(V.sunny, opts.p2life ?? 4),
  };
  return theirs(p1, p2);
}
const hawk = (g: ReturnType<typeof pos>) => g.find('p1', 'characters', HAWK);

function hit(g: ReturnType<typeof pos>, attacker: string) {
  attack(g, g.find('p2', 'characters', attacker), hawk(g));
  passBlock(g);
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
  takeDamage(g);
}

describe('OP08-114 S-Hawk: [DON!! x1] with fewer Life than the opponent, +2000 power and not K.O.’d in battle by <Slash>', () => {
  it('fewer Life (3 vs 4) with 1 DON!!: power 7000 on the opponent’s turn (5000 + 2000)', () => {
    const g = pos({});
    expect(g.power(hawk(g))).toBe(7000);
  });

  it('equal Life (4 vs 4): no bonus, power 5000', () => {
    const g = pos({ p1life: 4 });
    expect(g.power(hawk(g))).toBe(5000);
  });

  it('more Life than the opponent: no bonus', () => {
    const g = pos({ p1life: 5 });
    expect(g.power(hawk(g))).toBe(5000);
  });

  it('no DON!! given: no bonus even with fewer Life', () => {
    const g = pos({ don: 0 });
    expect(g.power(hawk(g))).toBe(5000);
  });

  it('a <Slash> attacker with 7000 (ties 7000, which would K.O.) does not K.O. S-Hawk', () => {
    const g = pos({});
    hit(g, V.slash7);
    expect(chars(g)).toEqual([HAWK]);
  });

  it('a non-<Slash> attacker with 7000 does K.O. S-Hawk (the immunity is only against <Slash>)', () => {
    const g = pos({ attacker: V.c5 });
    hit(g, V.c5);
    expect(chars(g)).toEqual([]);
  });

  it('QA-OP08 Q24: the +2000 power counts against other attributes: a 6000 <Strike> attacker loses', () => {
    const g = pos({ attacker: V.c4 });
    hit(g, V.c4);
    expect(chars(g)).toEqual([HAWK]);
  });

  it('without the condition (equal Life) a <Slash> attacker K.O.s it normally', () => {
    const g = pos({ p1life: 4 });
    hit(g, V.slash7);
    expect(chars(g)).toEqual([]);
  });

  it('[Trigger]: with 2 or less Life left after the hit, pays 1 hand card and plays S-Hawk', () => {
    const g = triggerHit({ life: [HAWK, V.gordon, V.gordon], hand: [V.c3] });
    act(g, { type: 'trigger', activate: true });
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c3)] });
    expect(chars(g)).toEqual([HAWK]);
    expect(trash(g)).toEqual([V.c3]);
  });

  it('[Trigger]: with 3 Life left after the hit, it is not played', () => {
    const g = triggerHit({ life: [HAWK, V.gordon, V.gordon, V.gordon], hand: [V.c3] });
    act(g, { type: 'trigger', activate: true });
    drive(g, 'p1', { want: [g.find('p1', 'hand', V.c3)] });
    expect(chars(g)).toEqual([]);
  });

  it('[Trigger] declined: S-Hawk goes to the hand', () => {
    const g = triggerHit({ life: [HAWK, V.gordon, V.gordon], hand: [V.c3] });
    act(g, { type: 'trigger', activate: false });
    expect(hand(g)).toContain(HAWK);
  });
});
