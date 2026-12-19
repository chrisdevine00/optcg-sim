/** OP05-002 Belo Betty (Leader). */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { dec, none, pick, V } from './helpers.ts';
import { activate, boost, canPick, mk, offeredAb } from './helpers-a09g1.ts';
import { negate } from './helpers-sabo.ts';

const ID = 'OP05-002';
const RA5 = 'OP05-012'; // {Revolutionary Army}, 5000, no [Trigger]
const RA4 = 'EB05-041'; // {Revolutionary Army}, 4000
const TRIG = 'OP01-009'; // a [Trigger] Character, not {Revolutionary Army}

const start = (hand: string[], chars: PlayerSpec['characters'] = []) =>
  mk({ leader: ID, hand, characters: chars });
const go = (g: ReturnType<typeof start>) => {
  activate(g, g.leader('p1'), 'activate');
};

describe('OP05-002 Belo Betty', () => {
  it('[Activate: Main] [Once Per Turn]: trash a {Revolutionary Army} card; up to 3 qualifying Characters get +3000', () => {
    const g = start([RA5], [RA5, RA4, TRIG, V.c1]);
    go(g);
    pick(g, [g.find('p1', 'hand', RA5)]);
    pick(g, [
      g.find('p1', 'characters', RA5),
      g.find('p1', 'characters', RA4),
      g.find('p1', 'characters', TRIG),
    ]);
    expect(g.power(g.find('p1', 'characters', RA5))).toBe(8000);
    expect(g.power(g.find('p1', 'characters', RA4))).toBe(7000);
    expect(g.power(g.find('p1', 'characters', TRIG))).toBe(6000);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(3000);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([RA5]);
  });

  it('a Character with a [Trigger] qualifies without the type; a plain non-{Revolutionary Army} one does not; the Leader never does (Q3)', () => {
    const g = start([RA5], [TRIG, V.c1]);
    go(g);
    pick(g, [g.find('p1', 'hand', RA5)]);
    expect(canPick(g, g.find('p1', 'characters', TRIG))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    expect(canPick(g, g.leader('p1'))).toBe(false);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('needs a {Revolutionary Army} card in hand to trash: a hand of other cards, or none, cannot pay', () => {
    expect(offeredAb(start([V.c1], [RA5]), start([V.c1], [RA5]).leader('p1'), 'activate')).toBe(
      false,
    );
    const g = start([], [RA5]);
    expect(offeredAb(g, g.leader('p1'), 'activate')).toBe(false);
  });

  it('"up to 3": may choose fewer, or none', () => {
    const g = start([RA5], [RA5, RA4]);
    go(g);
    pick(g, [g.find('p1', 'hand', RA5)]);
    pick(g, [g.find('p1', 'characters', RA4)]);
    expect(g.power(g.find('p1', 'characters', RA4))).toBe(7000);
    expect(g.power(g.find('p1', 'characters', RA5))).toBe(5000);
  });

  it('is Once Per Turn', () => {
    const g = start([RA5, RA5], [RA4]);
    go(g);
    pick(g, [g.find('p1', 'hand', RA5, 0)]);
    pick(g, [g.find('p1', 'characters', RA4)]);
    expect(offeredAb(g, g.leader('p1'), 'activate')).toBe(false);
    expect(dec(g)?.kind).toBe('main');
  });

  it('Q48: a Character whose [Trigger] is negated is no longer a Character with a [Trigger]', () => {
    const g = start([RA5], [TRIG]);
    negate(g, g.find('p1', 'characters', TRIG), 'p2');
    go(g);
    pick(g, [g.find('p1', 'hand', RA5)]);
    expect(canPick(g, g.find('p1', 'characters', TRIG))).toBe(false);
  });

  it('the buff lasts this turn only and stacks with others (a boosted target keeps both)', () => {
    const g = start([RA5], [RA4]);
    boost(g, g.find('p1', 'characters', RA4), 1000);
    go(g);
    pick(g, [g.find('p1', 'hand', RA5)]);
    pick(g, [g.find('p1', 'characters', RA4)]);
    expect(g.power(g.find('p1', 'characters', RA4))).toBe(8000);
  });
});
