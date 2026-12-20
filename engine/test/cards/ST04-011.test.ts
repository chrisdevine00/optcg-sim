/** ST04-011 Black Maria ([Blocker] only). QA-ST01-04 Q66 (ledger number; see the scripting doc). */
import { describe, expect, it } from 'vitest';
import { negate } from './helpers-sabo.ts';
import { p2Attacks } from './helpers-st0109g3.ts';

const ID = 'ST04-011';

describe('ST04-011 Black Maria', () => {
  it('has [Blocker]: it can block an attack on the Leader', () => {
    const g = p2Attacks({ characters: [ID] });
    expect(
      g.isLegal({ type: 'block', blocker: g.find('p1', 'characters', ID), player: 'p1' }),
    ).toBe(true);
  });

  it('Q66: a printed [Blocker] whose effect is negated is not treated as having [Blocker]', () => {
    const g = p2Attacks({ characters: [ID] });
    negate(g, g.find('p1', 'characters', ID), 'p2', 4);
    expect(
      g.isLegal({ type: 'block', blocker: g.find('p1', 'characters', ID), player: 'p1' }),
    ).toBe(false);
  });
});
