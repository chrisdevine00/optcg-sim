/**
 * OP-05 wave, G4: a watcher "when a card is added to your hand from your Life" (OP05-107 Lieutenant
 * Spacey): `lifeRemoved` with `to: 'hand'`. A damage that adds the card, an effect or a cost all
 * count; a trash does not, nor a [Trigger] card that adds itself after its reveal (QA-OP05 Q45).
 * Planted on vanilla cards; the trash and [Trigger] tests fail with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { game, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';

const TRIGGER_TO_HAND = 'OP12-113'; // [Trigger] K.O. up to 1 cost 1 or less and add this card to your hand
const watcher = {
  id: 'w',
  kind: 'auto',
  when: [{ event: 'lifeRemoved', owner: 'you', to: 'hand' }],
  effect: [
    {
      do: {
        power: { target: { from: 'self', owner: 'you' }, amount: 1000, duration: 'thisTurn' },
      },
    },
  ],
} as unknown as Ability;
const act = (effect: unknown[], cost?: unknown[]) =>
  ({
    id: 'a',
    kind: 'activate',
    when: 'activateMain',
    ...(cost ? { cost } : {}),
    effect,
  }) as unknown as Ability;

const mk = (ab: Ability, life: string[] = [V.c2, V.c2]) => {
  const g = game({ leader: PLAIN_PURPLE, characters: [V.c1], life }, { leader: PLAIN_BLUE });
  g.state = withAbilities(g.state, V.c1, [watcher]);
  g.state = withAbilities(g.state, PLAIN_PURPLE, [ab]);
  g.act({ type: 'activate', card: g.leader('p1'), ability: 'a' });
  return g;
};
type G = ReturnType<typeof mk>;
const pw = (g: G) => g.power(g.find('p1', 'characters', V.c1));

describe('G4 a watcher "when a card is added to your hand from your Life"', () => {
  it("validates; refuses to: 'trash'", () => {
    expectValid([watcher]);
    expect(
      errorsOf({ ...watcher, when: [{ event: 'lifeRemoved', owner: 'you', to: 'trash' }] }),
    ).not.toEqual([]);
  });

  it('a Life card taken to the hand by damage fires it', () => {
    const g = mk(act([{ do: { damage: { player: 'you', n: 1 } } }]));
    g.act({ type: 'trigger', activate: false });
    expect(pw(g)).toBe(4000);
  });

  it('a lifeToHand cost fires it', () => {
    const g = mk(act([], [{ lifeToHand: { from: 'top', n: 1 } }]));
    expect(g.zone('p1', 'hand')).toHaveLength(1);
    expect(pw(g)).toBe(4000);
  });

  it('a Life card trashed does not', () => {
    const g = mk(act([], [{ trashLife: 1 }]));
    expect(g.zone('p1', 'life')).toHaveLength(1);
    expect(pw(g)).toBe(3000);
  });

  it('QA-OP05 Q45: an activated [Trigger] that adds itself to the hand does not', () => {
    const g = mk(act([{ do: { damage: { player: 'you', n: 1 } } }]), [TRIGGER_TO_HAND, V.c2]);
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([TRIGGER_TO_HAND]);
    expect(pw(g)).toBe(3000);
  });
});
