/**
 * ST-01 to ST-09 audit reading R6 (ST08-013 Mr.2.Bon.Kurei(Bentham)): "If you do" after a K.O.
 * holds only when a chosen card was actually K.O.'d. The `ko` action set `acted` as soon as targets
 * were chosen, so a K.O. stopped by "cannot be K.O.'d by effects", replaced by an "instead" effect,
 * or of a card already gone still counted, and so did an accepted "you may" around it. Now the
 * action waits for its K.O. frames and sets `acted` (or withdraws the `may` label, as `notDone`
 * does for Life to hand) by what happened; several cards K.O.'d at once: did = at least one was.
 * Planted on vanilla cards; each "not K.O.'d" test fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { validateScript, type CardScript, type Step } from '@optcg/cards';
import { applyOp, withAbilities, type Ability } from '../../../src/testing.ts';
import { accept, BLUE, game, hand, pick, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';

/** An [Activate: Main] on the probe card, validated as a script first. */
function main(effect: Step[]): Ability {
  const ab = { id: 'a', kind: 'activate', when: 'activateMain', effect } as Ability;
  const script = {
    cardId: 'OP02-060',
    textHash: 'x',
    verified: { source: 't', date: '2026-12-19' },
    abilities: [ab],
  } as unknown as CardScript;
  expect(validateScript(script)).toEqual([]);
  return ab;
}

const KO_UP_TO_2 = {
  ko: { from: 'characters', owner: 'opponent', pick: { upTo: 2 } },
} as const;
/** "You may K.O. up to 2 of your opponent's Characters. If you do, draw 1 card." */
const viaMay = main([
  { may: [{ do: KO_UP_TO_2 }], label: 'ko' } as Step,
  { ifDid: 'ko', then: [{ do: { draw: 1 } }] } as Step,
]);
/** "K.O. up to 2 of your opponent's Characters. If you do, draw 1 card." (a labelled action) */
const viaDo = main([
  { do: KO_UP_TO_2, label: 'koed' } as Step,
  { ifDid: 'koed', then: [{ do: { draw: 1 } }] } as Step,
]);
/** On p2's Character: "If this Character would be K.O.'d, rest your Leader instead." */
const instead = {
  id: 'r',
  kind: 'replacement',
  replaces: { ko: { from: 'characters', owner: 'you', filter: { isSelf: true } } },
  instead: [{ rest: { from: 'leader', owner: 'you', pick: { exactly: 1 } } }],
} as unknown as Ability;

const mk = (ab: Ability, p2Chars: string[] = [V.c3]) => {
  const g = game(
    { leader: PLAIN_BLUE, characters: [BLUE], deck: [V.c1, V.c1, V.c1] },
    { leader: PLAIN_PURPLE, characters: p2Chars },
  );
  g.state = withAbilities(g.state, BLUE, [ab]);
  return g;
};
type G = ReturnType<typeof mk>;
const run = (g: G, targets: string[], may: boolean) => {
  g.act({ type: 'activate', card: g.find('p1', 'characters', BLUE), ability: 'a' });
  if (may) accept(g);
  pick(
    g,
    targets.map((c) => g.find('p2', 'characters', c)),
  );
};
const guard = (g: G, card: string) => {
  g.state = applyOp(g.state, {
    op: 'modifier',
    mod: {
      kind: 'cannotBeKOd',
      target: g.find('p2', 'characters', card),
      duration: { kind: 'thisTurn', turn: 3 },
      controller: 'p2',
    },
  }).state;
};
const p2Chars = (g: G) => g.zone('p2', 'characters').map((c) => c.card);
const drew = (g: G) => hand(g, 'p1').filter((c) => c === V.c1).length;

describe('"If you do" after a K.O. (audit R6)', () => {
  for (const [name, ab, may] of [
    ['a "you may" K.O.', viaMay, true],
    ['a labelled K.O.', viaDo, false],
  ] as const) {
    describe(name, () => {
      it('control: the K.O. happens, so "If you do" draws', () => {
        const g = mk(ab);
        run(g, [V.c3], may);
        expect(p2Chars(g)).toEqual([]);
        expect(drew(g)).toBe(1);
      });

      it('a Character that cannot be K.O.\'d by effects stays, and "If you do" does not run', () => {
        const g = mk(ab);
        guard(g, V.c3);
        run(g, [V.c3], may);
        expect(p2Chars(g)).toEqual([V.c3]);
        expect(drew(g)).toBe(0);
      });

      it('a K.O. replaced by an "instead" effect did not happen, so "If you do" does not run', () => {
        const g = mk(ab);
        g.state = withAbilities(g.state, V.c3, [instead]);
        run(g, [V.c3], may);
        expect(p2Chars(g)).toEqual([V.c3]);
        expect(g.card(g.leader('p2')).rested).toBe(true);
        expect(drew(g)).toBe(0);
      });

      it('two chosen at once, one protected: one was K.O.\'d, so "If you do" runs', () => {
        const g = mk(ab, [V.c3, V.c2]);
        guard(g, V.c3);
        run(g, [V.c3, V.c2], may);
        expect(p2Chars(g)).toEqual([V.c3]);
        expect(drew(g)).toBe(1);
      });

      it('two chosen at once, both protected: neither was K.O.\'d, so "If you do" does not run', () => {
        const g = mk(ab, [V.c3, V.c2]);
        guard(g, V.c3);
        guard(g, V.c2);
        run(g, [V.c3, V.c2], may);
        expect(p2Chars(g)).toEqual([V.c3, V.c2]);
        expect(drew(g)).toBe(0);
      });
    });
  }
});
