/**
 * OP-02 wave, G3: "When a DON!! card on the field is returned to your DON!! deck" (OP02-071
 * Magellan, errata). QA-OP02 Q57: the opponent's DON!! returned to the opponent's DON!! deck counts,
 * so `donReturned` takes `owner: 'any'`, which matches either player's return. Planted on vanilla
 * cards (the watcher draws 1 card per firing); the `any` tests fail with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { dec, don, game, hand, payDon, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';

const watcher = (owner: string) =>
  ({
    id: 'w',
    kind: 'auto',
    when: [{ event: 'donReturned', owner }],
    effect: [{ do: { draw: 1 } }],
  }) as unknown as Ability;

type G = ReturnType<typeof game>;
const mk = (owner = 'any') => {
  const g = game(
    { leader: PLAIN_PURPLE, characters: [V.c3], costArea: { active: 5, rested: 0 } },
    { leader: PLAIN_BLUE, costArea: { active: 5, rested: 0 } },
  );
  g.state = withAbilities(g.state, V.c3, [watcher(owner)]);
  return g;
};
/** p1's Leader activates a planted effect that does `action`. */
const plant = (g: G, action: object) => {
  g.state = withAbilities(g.state, PLAIN_PURPLE, [
    { id: 'planted', kind: 'activate', when: 'activateMain', effect: [{ do: action }] } as never,
  ]);
  g.act({ type: 'activate', card: g.leader('p1'), ability: 'planted' });
  payDon(g);
};
const drawn = (g: G, n0: number) => hand(g, 'p1').length - n0;

describe("G3 a donReturned watcher over either player's DON!!", () => {
  it('validates owner any; refuses another value', () => {
    expectValid([watcher('any')]);
    expect(errorsOf(watcher('both'))).not.toEqual([]);
  });

  it('your own DON!! returned fires it', () => {
    const g = mk();
    const n0 = hand(g, 'p1').length;
    plant(g, { returnDon: { n: 1 } });
    expect(drawn(g, n0)).toBe(1);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it("the opponent's DON!! returned to their DON!! deck fires it (QA-OP02 Q57)", () => {
    const g = mk();
    const n0 = hand(g, 'p1').length;
    plant(g, { returnDon: { n: 1, player: 'opponent' } });
    expect(don(g, 'p2').deck).toBe(6);
    expect(drawn(g, n0)).toBe(1);
  });

  it('2 DON!! returned by one instruction are one event (QA-OP02 Q58)', () => {
    const g = mk();
    const n0 = hand(g, 'p1').length;
    plant(g, { returnDon: { n: 2 } });
    expect(drawn(g, n0)).toBe(1);
  });

  it("owner you still ignores the opponent's return (control)", () => {
    const g = mk('you');
    const n0 = hand(g, 'p1').length;
    plant(g, { returnDon: { n: 1, player: 'opponent' } });
    expect(drawn(g, n0)).toBe(0);
  });
});
