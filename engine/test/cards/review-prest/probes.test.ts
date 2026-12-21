/**
 * Review m6b-P-rest probes (docs/reviews/m6b-P-rest.md). Findings only: no script or engine change.
 */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, game, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';
import { mk } from '../helpers-st1011g1.ts';
import { internals } from '../../../src/testing.ts';

const NAMI2 = 'EB02-017'; // 2000 power, cost 1
const B2 = 'EB01-017'; // [Blocker] 2000
const canBlock = (g: ReturnType<typeof game>, blocker: string) =>
  g.legal().some((a) => a.type === 'block' && a.blocker === blocker);

describe('review P-rest probes', () => {
  // R1, fixed: the DON!! -3 picker keeps the second cost payable (E-D6 lookahead).
  it('P-086 (R1): DON!! -3 may return the DON!! that makes the only 3000-power Character qualify, then the second cost cannot be paid', () => {
    // The random-game failure (review seed 1502623581): P-136 Usopp 2000 + 1 given DON!! = 3000.
    const g = mk({
      leader: 'P-086',
      hand: ['OP01-045'],
      characters: [{ card: NAMI2, don: 1 }],
      costArea: { active: 4, rested: 1 },
    });
    const c = g.find('p1', 'characters', NAMI2);
    expect(g.power(c)).toBe(3000);
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'activate' });
    const offersGiven = () =>
      g.legal().some((a) => a.type === 'pick' && JSON.stringify(a.choice).includes('given'));
    // The given DON!! is never offered, and the review's picks cannot be made.
    expect(offersGiven()).toBe(false);
    g.act({ type: 'pick', choice: { from: 'costActive' } } as never);
    expect(offersGiven()).toBe(false);
    // costRested now would leave only the given DON!! for the third (canonical order).
    expect(
      g.legal().some((a) => a.type === 'pick' && JSON.stringify(a.choice).includes('costRested')),
    ).toBe(false);
    for (let i = 0; i < 2; i++) {
      expect(offersGiven()).toBe(false);
      g.act(g.legal().find((a) => a.type === 'pick')!);
    }
    // The second cost is paid with the 3000-power Character (the only candidate).
    expect(internals(g.state).players.p1.characters).not.toContain(c);
    expect(internals(g.state).cards[c]).toBeUndefined();
    expect(g.events.some((e) => e.type === 'Anomaly')).toBe(false);
  });

  it('ST01-012: the battle lock ends with the battle; a second attack the same turn may be blocked', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        characters: [{ card: 'ST01-012', don: 2 }, { card: V.c5 }],
        costArea: { active: 5, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [{ card: B2 }] },
    );
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', 'ST01-012'),
      target: g.leader('p2'),
    });
    expectDecision(g, 'block', 'p2');
    expect(canBlock(g, g.find('p2', 'characters', B2))).toBe(false);
    g.act({ type: 'block', blocker: null });
    while (dec(g)?.kind !== 'main') {
      const d = dec(g)!;
      if (d.kind === 'counter') g.act({ type: 'endCounter' });
      else g.act(g.legal()[0]!);
    }
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c5), target: g.leader('p2') });
    expectDecision(g, 'block', 'p2');
    expect(canBlock(g, g.find('p2', 'characters', B2))).toBe(true);
  });
});
