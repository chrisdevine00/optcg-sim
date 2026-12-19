/** OP02-090 Hydra. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  dec,
  don,
  expectDecision,
  none,
  payDon,
  pick,
  play,
  V,
} from './helpers.ts';
import { canPick, mk } from './helpers-op06g3.ts';
import { triggerWith } from './helpers-op02g4.ts';

const ID = 'OP02-090';
const start = () => mk({ hand: [ID] }, { characters: [V.c3, V.c2] });

describe('OP02-090 Hydra', () => {
  it('[Main] DON!! -1: gives up to 1 opposing Character -3000 power this turn', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(2000);
    expect(g.power(g.find('p2', 'characters', V.c2))).toBe(4000);
    expect(don(g, 'p1').deck).toBe(1);
  });

  it('"up to 1": may choose nothing (the DON!! is still returned)', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    none(g);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
    expect(don(g, 'p1').deck).toBe(1);
  });

  it('declining the DON!! -1 changes nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
    expect(don(g, 'p1').deck).toBe(0);
  });

  it('[Trigger] with 6 or more opposing DON!!: the opponent returns 1 and chooses which (QA-OP02 Q67, Q68)', () => {
    const g = triggerWith(ID, 5, {}, 0, 1);
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p2');
    payDon(g);
    expect(don(g, 'p2').deck).toBe(5);
  });

  it('[Trigger] a DON!! given to their Leader may be returned (QA-OP02 Q67)', () => {
    const g = triggerWith(ID, 5, {}, 1);
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p2');
    payDon(g);
    expect(don(g, 'p2').active + don(g, 'p2').rested + don(g, 'p2').given).toBe(5);
  });

  it('[Trigger] with 5 or fewer opposing DON!! nothing is returned', () => {
    const g = triggerWith(ID, 5);
    g.act({ type: 'trigger', activate: true });
    expect(don(g, 'p2')).toMatchObject({ active: 5, deck: 5 });
    expect(dec(g)?.kind).not.toBe('choose');
  });
});
