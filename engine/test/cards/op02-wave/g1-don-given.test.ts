/**
 * OP-02 wave, G1: "When this Leader or any of your Characters is given a DON!! card" (OP02-002
 * Monkey.D.Garp). `donGiven` fires once per DON!! card given to a card its `to` selector names,
 * whatever gives it: the Main Phase attach, a `giveDon` action, a `giveDon` cost or a `moveDon`.
 * Planted on vanilla cards (the watcher draws 1 card per firing); each test but the controls fails
 * with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { dec, game, hand, option, pick, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';

const MINE = { from: ['leader', 'characters'], owner: 'you' };
const watcher = (to: object = MINE) =>
  ({
    id: 'w',
    kind: 'auto',
    when: [{ event: 'donGiven', to }],
    effect: [{ do: { draw: 1 } }],
  }) as unknown as Ability;

type G = ReturnType<typeof game>;
const mk = (p1: object = {}, p2: object = {}, extra: object = {}) => {
  const g = game(
    {
      leader: PLAIN_PURPLE,
      characters: [V.c3],
      costArea: { active: 3, rested: 2 },
      ...p1,
    },
    { leader: PLAIN_BLUE, characters: [V.c1], costArea: { active: 3, rested: 2 }, ...p2 },
    extra,
  );
  g.state = withAbilities(g.state, PLAIN_PURPLE, [watcher()]);
  return g;
};
/** Activate a planted [Activate: Main] on `player`'s Leader that does `action`; the watcher stays. */
const plant = (g: G, player: 'p1' | 'p2', action: object) => {
  const leader = g.leader(player);
  g.state = withAbilities(g.state, g.card(leader).card, [
    ...(player === 'p1' ? [watcher()] : []),
    { id: 'planted', kind: 'activate', when: 'activateMain', effect: [{ do: action }] } as never,
  ]);
  g.act({ type: 'activate', card: leader, ability: 'planted' });
};
const drawn = (g: G, n0: number) => hand(g, 'p1').length - n0;

describe('G1 "when this Leader or any of your Characters is given a DON!! card"', () => {
  it('validates; refuses one without "to", a zone DON!! cannot be given to, and a pick', () => {
    expectValid([watcher()]);
    expect(errorsOf({ ...watcher(), when: [{ event: 'donGiven' }] })).not.toEqual([]);
    expect(errorsOf(watcher({ from: 'stage', owner: 'you' }))).not.toEqual([]);
    expect(errorsOf(watcher({ ...MINE, pick: { upTo: 1 } }))).not.toEqual([]);
    expect(errorsOf({ ...watcher(), when: [{ event: 'donGiven', to: MINE, min: 2 }] })).not.toEqual(
      [],
    );
  });

  it('the Main Phase attach to the Leader fires it once', () => {
    const g = mk();
    const n0 = hand(g, 'p1').length;
    g.act({ type: 'giveDon', target: g.leader('p1') });
    expect(drawn(g, n0)).toBe(1);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('the Main Phase attach to a Character fires it', () => {
    const g = mk();
    const n0 = hand(g, 'p1').length;
    g.act({ type: 'giveDon', target: g.find('p1', 'characters', V.c3) });
    expect(drawn(g, n0)).toBe(1);
  });

  it('an effect giving 2 rested DON!! at once fires it twice (QA-OP02 Q3)', () => {
    const g = mk();
    const n0 = hand(g, 'p1').length;
    plant(g, 'p1', {
      giveDon: { n: 2, state: 'rested', to: { from: 'leader', owner: 'you' } },
    });
    // "Give up to 2": the count first, the most offered first.
    if (dec(g)?.kind === 'choose' && /how many/.test(dec(g)!.prompt ?? '')) option(g, '2');
    if (dec(g)?.kind === 'choose') pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(2);
    expect(drawn(g, n0)).toBe(2);
  });

  it('a giveDon cost fires it: the cost is paid before the effect resolves', () => {
    const g = mk();
    const n0 = hand(g, 'p1').length;
    g.state = withAbilities(g.state, PLAIN_PURPLE, [
      watcher(),
      {
        id: 'planted',
        kind: 'activate',
        when: 'activateMain',
        cost: [
          {
            giveDon: {
              n: 1,
              state: 'active',
              to: { from: 'characters', owner: 'you', pick: { exactly: 1 } },
            },
          },
        ],
        effect: [{ do: { draw: 1 } }],
      } as never,
    ]);
    g.act({ type: 'activate', card: g.leader('p1'), ability: 'planted' });
    while (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(g.card(g.find('p1', 'characters', V.c3)).don).toBe(1);
    expect(drawn(g, n0)).toBe(2);
  });

  it('a moveDon to another of your cards fires it once per DON!! moved (reading R2)', () => {
    const g = mk({ leader: { card: PLAIN_PURPLE, don: 2 } });
    const n0 = hand(g, 'p1').length;
    plant(g, 'p1', {
      moveDon: {
        n: 2,
        from: { from: 'leader', owner: 'you', pick: { exactly: 1 } },
        to: { from: 'characters', owner: 'you', pick: { exactly: 1 } },
      },
    });
    while (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(g.card(g.find('p1', 'characters', V.c3)).don).toBe(2);
    expect(drawn(g, n0)).toBe(2);
  });

  it("a DON!! given to an opponent's card does not fire a watcher of your own cards (control)", () => {
    const g = mk({}, {}, { turn: 4, activePlayer: 'p2' });
    const n0 = hand(g, 'p1').length;
    g.act({ type: 'giveDon', target: g.leader('p2') });
    expect(drawn(g, n0)).toBe(0);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
  });

  it("the opponent's effect giving your rested DON!! to your Character fires it (G20)", () => {
    const g = mk({}, {}, { turn: 4, activePlayer: 'p2' });
    const n0 = hand(g, 'p1').length;
    plant(g, 'p2', {
      giveDon: {
        n: 1,
        state: 'rested',
        from: 'opponent',
        to: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } },
      },
    });
    while (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(g.card(g.find('p1', 'characters', V.c3)).don).toBe(1);
    expect(drawn(g, n0)).toBe(1);
  });
});
