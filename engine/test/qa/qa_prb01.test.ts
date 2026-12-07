/**
 * Bandai's official PRB01 Q&A (qa_prb01.pdf), checked against the engine. One `it` per ruling,
 * named `Q<n>` after the row in docs/research/qa-audit/qa_prb01.json.
 */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { game, PLAIN_BLUE, pick, V } from '../cards/helpers.ts';
import {
  activate,
  atMain,
  COST8,
  offeredPicks,
  TRIGGER_ONLY,
  WITH_ON_PLAY,
} from '../cards/helpers-w6c2.ts';
import type { PlayerSpec } from '@optcg/engine';

const SANJI = 'PRB01-001';
const mk = (chars: PlayerSpec['characters'], extra: Parameters<typeof game>[2] = {}) =>
  game({ leader: SANJI, characters: chars }, { leader: PLAIN_BLUE, characters: [V.c2] }, extra);
const use = (g: ReturnType<typeof mk>) => activate(g, g.leader('p1'), 'rush');
const offered = (g: ReturnType<typeof mk>, card: string) =>
  offeredPicks(g).includes(g.find('p1', 'characters', card));

describe('PRB01-001 Sanji', () => {
  it('Q1: a Character with a combined [On Play]/[When Attacking] effect cannot gain [Rush]', () => {
    // OP08-023 Carrot: cost 5, "[On Play]/[When Attacking] ...".
    const g = mk(['OP08-023', COST8]);
    use(g);
    expect(offered(g, 'OP08-023')).toBe(false);
    expect(offered(g, COST8)).toBe(true);
  });

  it('Q2: on the first turn of the game a Character given [Rush] still cannot attack', () => {
    const g = mk([{ card: COST8, playedThisTurn: true }], {
      turn: 1,
      activePlayer: 'p1',
      firstPlayer: 'p1',
    });
    use(g);
    pick(g, [g.find('p1', 'characters', COST8)]);
    expect(g.card(g.find('p1', 'characters', COST8)).keywords).toContain('Rush');
    expect(atMain(g)).toBe(true);
    const hits = (target: string) =>
      g.isLegal({
        type: 'attack',
        attacker: g.find('p1', 'characters', COST8),
        target,
        player: 'p1',
      });
    expect(hits(g.leader('p2'))).toBe(false);
    expect(hits(g.find('p2', 'characters', V.c2))).toBe(false);
  });

  it('Q3: [On Play] with a condition the Leader does not meet (OP05-005 Karasu) still counts as an [On Play] effect', () => {
    // Sanji is not {Revolutionary Army}: Karasu's [On Play] would do nothing, but it is printed.
    const g = mk(['OP05-005', COST8]);
    use(g);
    expect(offered(g, 'OP05-005')).toBe(false);
    expect(offered(g, COST8)).toBe(true);
  });

  it('Q4: an [On Play] whose cost was not paid (so it did not trigger) still counts as an [On Play] effect', () => {
    // The filter reads the printed text, not whether the effect resolved: WITH_ON_PLAY is never offered.
    const g = mk([WITH_ON_PLAY, TRIGGER_ONLY]);
    use(g);
    expect(offered(g, WITH_ON_PLAY)).toBe(false);
    expect(offered(g, TRIGGER_ONLY)).toBe(true);
  });

  // ENGINE GAP: the script filters on `{ not: { hasTiming: 'onPlay' } }`, which reads the printed text
  // (engine/src/effects/eval.ts printsTiming) and never the Character's negated state. The DSL has no
  // filter for "is negated", and the ruling needs one: a Character whose effect is negated by a
  // "negate the effect" effect is treated as having no [On Play] effect, so it can be given [Rush].
  it.fails(
    'Q5: a Character with an [On Play] whose effect is negated by "negate the effect" counts as without an [On Play]',
    () => {
      const g = mk([WITH_ON_PLAY, COST8]);
      g.state = applyOp(g.state, {
        op: 'modifier',
        mod: {
          kind: 'negate',
          target: g.find('p1', 'characters', WITH_ON_PLAY),
          duration: { kind: 'thisTurn', turn: 3 },
          controller: 'p2',
        },
      }).state;
      use(g);
      expect(offered(g, WITH_ON_PLAY)).toBe(true);
    },
  );

  it('Q6: "[On Play] effects are negated" (OP09-081) does not make a Character with an [On Play] count as without one', () => {
    // OP09-081 is not scripted, so its negation cannot be set up; the filter reads printed text only,
    // which is what the ruling needs: the Character stays ineligible.
    const g = mk([WITH_ON_PLAY, COST8], { turn: 3 });
    use(g);
    expect(offered(g, WITH_ON_PLAY)).toBe(false);
  });
});
