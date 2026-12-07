/** Bandai Q&A audit: ST-30. */
import { describe, expect, it } from 'vitest';
import { applyOp, internals, withKeywords } from '../../src/testing.ts';
import { BLUE, expectDecision, game, PLAIN_BLUE, PURPLE } from '../cards/helpers.ts';
import { SHC_LEADER } from '../cards/helpers-luffyace.ts';

describe('ST30-012 Monkey.D.Luffy: a negated [Blocker]', () => {
  /** Luffy attacks; the opponent's BLUE has [Blocker] and has been negated; PURPLE is a plain Character. */
  const attack = (granted: boolean) => {
    const g = game(
      { leader: SHC_LEADER, characters: ['ST30-012'] },
      { leader: PLAIN_BLUE, characters: [BLUE, PURPLE] },
    );
    const target = g.find('p2', 'characters', BLUE);
    if (granted) {
      // Another card's effect gave it [Blocker] ("gains [Blocker] during this turn").
      g.state = applyOp(g.state, {
        op: 'modifier',
        mod: {
          kind: 'grant',
          target,
          keyword: 'Blocker',
          duration: { kind: 'thisTurn', turn: internals(g.state).turn },
          controller: 'p2',
        },
      }).state;
    } else {
      g.state = withKeywords(g.state, BLUE, ['Blocker']);
    }
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'negate',
        target,
        duration: { kind: 'thisTurn', turn: internals(g.state).turn },
        controller: 'p1',
      },
    }).state;
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', 'ST30-012'),
      target: g.leader('p2'),
    });
    return { g, target };
  };

  it('Q16: a Character whose printed [Blocker] is negated is no longer treated as having [Blocker]', () => {
    const { g, target } = attack(false);
    expect(g.card(target).keywords).not.toContain('Blocker');
    // [When Attacking] "rest up to 1 of your opponent's [Blocker] Characters": nothing to choose.
    expectDecision(g, 'block', 'p2');
    expect(g.card(target).rested).toBe(false);
  });

  it('Q17: a [Blocker] gained from another card stays while the Character is negated', () => {
    const { g, target } = attack(true);
    expect(g.card(target).keywords).toContain('Blocker');
    expectDecision(g, 'choose', 'p1');
    expect(g.legal().filter((a) => a.type === 'pick')).toHaveLength(1);
    g.act({ type: 'pick', choice: target });
    expect(g.card(target).rested).toBe(true);
  });
});
