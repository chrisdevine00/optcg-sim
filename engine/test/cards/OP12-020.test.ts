/** OP12-020 Roronoa Zoro (Leader). Held wave G1 (`battledThisTurn`) and G47 (`cannotAttackTarget`). */
import { describe, expect, it } from 'vitest';
import { applyOp, withKeywords } from '../../src/testing.ts';
import { endCounter, game, passBlock, PLAIN_BLUE, takeDamage, V } from './helpers.ts';

const ID = 'OP12-020'; // Leader, 5000
const BLOCKER = 'OP03-031'; // Pearl, 2000, [Blocker]
const COST8 = 'OP12-082'; // Issho, cost 8, 10000

type G = ReturnType<typeof game>;
const mk = (don: number, theirs: unknown[], spare = 0): G =>
  game(
    { leader: { card: ID, don }, costArea: { active: spare, rested: 0 } },
    { leader: PLAIN_BLUE, characters: theirs as never },
  );
const canUse = (g: G): boolean =>
  g.legal().some((a) => a.type === 'activate' && a.card === g.leader('p1'));
const use = (g: G) => g.act({ type: 'activate', card: g.leader('p1'), ability: 'reset' });
const rested = (g: G): boolean => g.zone('p1', 'leader')[0]!.rested;
const canAttack = (g: G, target: string): boolean =>
  g
    .legal()
    .some((a) => a.type === 'attack' && a.attacker === g.leader('p1') && a.target === target);

describe('OP12-020 Roronoa Zoro', () => {
  it('QA-OP12 Q22: attacks the Leader, a [Blocker] Character blocks: set active after the battle, then barred from cost 7 or less', () => {
    const g = mk(3, [BLOCKER, { card: V.c1, rested: true }, { card: COST8, rested: true }]);
    g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    g.act({ type: 'block', blocker: g.find('p2', 'characters', BLOCKER) });
    endCounter(g);
    expect(rested(g)).toBe(true);
    use(g);
    expect(rested(g)).toBe(false);
    expect(canAttack(g, g.find('p2', 'characters', V.c1))).toBe(false);
    expect(canAttack(g, g.find('p2', 'characters', COST8))).toBe(true);
    expect(canAttack(g, g.leader('p2'))).toBe(true);
    expect(canUse(g)).toBe(false); // [Once Per Turn]
  });

  it('QA-OP12 Q23: a [Blocker] Leader blocks an attack on a Character: stays rested, and no "cannot attack" (the "Then" follows the failed "If")', () => {
    const g = mk(3, [{ card: V.c1, rested: true }]);
    g.state = withKeywords(g.state, PLAIN_BLUE, ['Blocker']);
    g.act({ type: 'attack', attacker: g.leader('p1'), target: g.find('p2', 'characters', V.c1) });
    g.act({ type: 'block', blocker: g.leader('p2') });
    endCounter(g);
    takeDamage(g);
    use(g);
    expect(rested(g)).toBe(true);
    // A "Then" after a failed "If" does not resolve (M4b-5): no restriction.
    expect(
      g.events.some((e) => e.type === 'ModifierAdded' && e.kind === 'cannotAttackTarget'),
    ).toBe(false);
  });

  it('QA-OP12 Q24: 2 DON!! when attacking, a third given after the battle: it can be used', () => {
    const g = mk(2, [{ card: V.c1, rested: true }], 1);
    g.act({ type: 'attack', attacker: g.leader('p1'), target: g.find('p2', 'characters', V.c1) });
    passBlock(g);
    endCounter(g);
    expect(canUse(g)).toBe(false); // [DON!! x3] not met
    g.act({ type: 'giveDon', target: g.leader('p1') });
    expect(canUse(g)).toBe(true);
    use(g);
    expect(rested(g)).toBe(false);
  });

  it('QA-OP12 Q25: the Character is removed before the Damage Step: no battle, it stays rested', () => {
    const g = mk(3, [{ card: V.c1, rested: true }]);
    const t = g.find('p2', 'characters', V.c1);
    g.act({ type: 'attack', attacker: g.leader('p1'), target: t });
    passBlock(g);
    g.state = applyOp(g.state, { op: 'bounce', card: t, by: 'p2' }).state;
    endCounter(g);
    use(g);
    expect(rested(g)).toBe(true);
  });

  it('a battle the Leader lost still counts; the Character was K.O.d or not', () => {
    const g = mk(3, [{ card: 'OP01-092', rested: true }]); // 9000: Zoro 8000 loses
    g.act({
      type: 'attack',
      attacker: g.leader('p1'),
      target: g.find('p2', 'characters', 'OP01-092'),
    });
    passBlock(g);
    endCounter(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    use(g);
    expect(rested(g)).toBe(false);
  });
});
