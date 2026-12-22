/**
 * EB-01 wave, G4: "change the attack target to the selected Character" from a [Counter] Event
 * (EB01-038 Oh Come My Way). The runtime (`redirectAttack`, D3) already reads the battle; the
 * validator now accepts it in an `activate` on `counter`. QA-EB01 Q13: an active Character may be
 * chosen; Q14: the new target cannot block, the Block Step is over. Owner (EB-01.12, 2026-12-21):
 * after a block the target still changes; the blocker stays rested. Planted on an Event whose text is replaced; every test validates
 * the planted ability first, so all 4 fail with the gap (the validator) reverted.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, withKeywords, type Ability } from '../../../src/testing.ts';
import { dec, endCounter, game, PLAIN_BLUE, PLAIN_PURPLE, pick, PURPLE, V } from '../helpers.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';

const EVENT = 'OP03-056'; // Sanji's Pilaf, cost 3; its text is replaced here
const counter = {
  id: 'counter',
  kind: 'activate',
  when: 'counter',
  effect: [
    {
      do: {
        redirectAttack: { to: { from: 'characters', owner: 'you', pick: { exactly: 1 } } },
      },
    },
  ],
} as unknown as Ability;

/** p2 attacks p1's Leader with the 7000 V.c5; p1 has the active V.c3 (5000) and V.c2 (4000). */
const mk = (block: string | null = null) => {
  // A planted ability is a legal script first (the M4b method): the gap is the validator.
  expectValid([counter]);
  const g = game(
    {
      leader: PLAIN_PURPLE,
      characters: [V.c3, V.c2],
      hand: [EVENT],
      costArea: { active: 4, rested: 0 },
      life: [PURPLE, PURPLE, PURPLE],
    },
    { leader: PLAIN_BLUE, characters: [V.c5] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.state = withAbilities(g.state, EVENT, [counter]);
  g.state = withKeywords(g.state, V.c2, ['Blocker']);
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c5), target: g.leader('p1') });
  g.act({ type: 'block', blocker: block === null ? null : g.find('p1', 'characters', block) });
  return g;
};
type G = ReturnType<typeof mk>;
const useCounter = (g: G) =>
  g.act({ type: 'activate', card: g.find('p1', 'hand', EVENT), ability: 'counter' });
const chars = (g: G) => g.zone('p1', 'characters').map((c) => c.card);

describe('G4 redirect the attack from a [Counter]', () => {
  it('validates in a [Counter]; an [Activate: Main] is still refused', () => {
    expectValid([counter]);
    expect(errorsOf({ ...counter, when: 'activateMain' })).not.toEqual([]);
  });

  it('the attack moves to an active Character, which takes the battle (QA-EB01 Q13)', () => {
    const g = mk();
    useCounter(g);
    expect(dec(g)).toMatchObject({ kind: 'choose', player: 'p1' });
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.eventsOfType('AttackRedirected')).toHaveLength(1);
    endCounter(g);
    expect(chars(g)).toEqual([V.c2]);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('the new target cannot block: no Block Step follows (QA-EB01 Q14)', () => {
    const g = mk();
    useCounter(g);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(dec(g)?.kind).not.toBe('block');
    endCounter(g);
    expect(chars(g)).toEqual([V.c3]);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('owner (EB-01.12, 2026-12-21): after a block the target still changes; the blocker stays rested', () => {
    const g = mk(V.c2);
    useCounter(g);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.eventsOfType('AttackRedirected')).toHaveLength(1);
    expect(g.card(g.find('p1', 'characters', V.c2)).rested).toBe(true);
    endCounter(g);
    // The 7000 attacker K.O.s the new 5000 target; the 4000 blocker survives, rested.
    expect(chars(g)).toEqual([V.c2]);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });
});
