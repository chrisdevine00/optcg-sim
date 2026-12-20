/**
 * Review m6b-ST-01-09 probes for the "If you do" after a K.O. change (DECISIONS 2026-12-19): the
 * K.O. frames waiting across steps (an optional "instead" its owner is asked about, so the effect
 * frame is copied into a new Draft) and an [On K.O.] that asks a choice before the effect resumes.
 */
import { describe, expect, it } from 'vitest';
import type { Step } from '@optcg/cards';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import {
  accept,
  BLUE,
  decline,
  expectDecision,
  game,
  hand,
  pick,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  V,
} from '../helpers.ts';

const ab = {
  id: 'a',
  kind: 'activate',
  when: 'activateMain',
  effect: [
    { do: { ko: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } } }, label: 'k' },
    { ifDid: 'k', then: [{ do: { draw: 1 } }] },
  ] as Step[],
} as unknown as Ability;
/** p2's Character: "If this Character would be K.O.'d, you may rest your Leader instead." */
const optionalInstead = {
  id: 'r',
  kind: 'replacement',
  optional: true,
  replaces: { ko: { from: 'characters', owner: 'you', filter: { isSelf: true } } },
  instead: [{ rest: { from: 'leader', owner: 'you', pick: { exactly: 1 } } }],
} as unknown as Ability;

const mk = (p2: string[], extra?: (g: ReturnType<typeof game>) => void) => {
  const g = game(
    { leader: PLAIN_BLUE, characters: [BLUE], deck: [V.c1, V.c1, V.c1] },
    { leader: PLAIN_PURPLE, characters: p2 },
  );
  g.state = withAbilities(g.state, BLUE, [ab]);
  extra?.(g);
  g.act({ type: 'activate', card: g.find('p1', 'characters', BLUE), ability: 'a' });
  pick(g, [g.find('p2', 'characters', p2[0]!)]);
  return g;
};
const drew = (g: ReturnType<typeof game>) => hand(g, 'p1').filter((c) => c === V.c1).length;

describe('review m6b-ST-01-09: "If you do" after a K.O., across steps', () => {
  it('an optional "instead" accepted by its owner: not K.O.\'d, no draw', () => {
    const g = mk([V.c3], (x) => (x.state = withAbilities(x.state, V.c3, [optionalInstead])));
    expectDecision(g, 'optional', 'p2');
    accept(g);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c3]);
    expect(drew(g)).toBe(0);
  });

  it('the same "instead" declined: K.O.\'d, the effect resumes and draws', () => {
    const g = mk([V.c3], (x) => (x.state = withAbilities(x.state, V.c3, [optionalInstead])));
    expectDecision(g, 'optional', 'p2');
    decline(g);
    expect(g.zone('p2', 'characters')).toEqual([]);
    expect(drew(g)).toBe(1);
  });

  it("an [On K.O.] with a choice (P-030 Jinbe): K.O.'d, the draw first, then the [On K.O.]", () => {
    const g = mk(['P-030', V.c2]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toContain('P-030');
    // P-030's [On K.O.] picks up to 1 cost-3-or-less Character: decline by picking none.
    // The [On K.O.] waits until the effect has resolved (it drew already), then asks p2.
    expect(drew(g)).toBe(1);
    expectDecision(g, 'choose', 'p2');
    pick(g, []);
    expect(drew(g)).toBe(1);
  });
});
