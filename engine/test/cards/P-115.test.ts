/** P-115 Boa Hancock. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-prestg2.ts';

const ID = 'P-115';
const TRIG3 = 'OP03-100'; // Yellow, cost 3, 5000 power, [Trigger]

describe('P-115 Boa Hancock', () => {
  it('[On Play]: gives 1 rested DON!! to your Leader or 1 of your Characters (Hancock herself included)', () => {
    const g = mk({ hand: [ID], characters: [V.c1], costArea: { active: 6, rested: 0 } });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.leader('p1'))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.card(g.find('p1', 'characters', V.c1)).don).toBe(1);
  });

  it('[Trigger]: plays a Yellow Character with 5000 power or less and a [Trigger] from hand', () => {
    const g = mk(
      { life: [ID, V.c1], hand: [TRIG3, V.c3, 'OP02-084'] },
      { characters: [V.c4] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
    if (dec(g)?.kind === 'block') g.act({ type: 'block', blocker: null });
    if (dec(g)?.kind === 'counter') g.act({ type: 'endCounter' });
    expectDecision(g, 'trigger', 'p1');
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p1', 'hand', TRIG3))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c3))).toBe(false); // no [Trigger], not Yellow
    pick(g, [g.find('p1', 'hand', TRIG3)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([TRIG3]);
  });

  it('[Trigger] "up to 1": may play nothing', () => {
    const g = mk(
      { life: [ID, V.c1], hand: [TRIG3] },
      { characters: [V.c4] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
    if (dec(g)?.kind === 'block') g.act({ type: 'block', blocker: null });
    if (dec(g)?.kind === 'counter') g.act({ type: 'endCounter' });
    g.act({ type: 'trigger', activate: true });
    none(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });
});
