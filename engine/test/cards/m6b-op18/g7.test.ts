/**
 * OP-18 wave G7 (docs/research/m6b-audit/OP-18.md): the validator's side. The whole deck is a
 * selector zone only as the source of a `play`, yours, with a pick; `shuffleDeck` takes "you".
 * The runtime is exercised on the one card that needs it: `../OP18-117.test.ts`.
 */
import { describe, expect, it } from 'vitest';
import { errorsOf } from '../m6b-w1/probe.ts';

describe('G7: the validator', () => {
  const play = (what: unknown) => ({
    id: 'p',
    kind: 'activate',
    when: 'activateMain',
    effect: [{ do: { play: { what } } }, { do: { shuffleDeck: 'you' } }],
  });
  it('accepts a search of your deck as the source of a play', () => {
    expect(
      errorsOf(
        play({ from: ['deck', 'trash'], owner: 'you', pick: { upTo: 5, distinctNames: true } }),
      ),
    ).toEqual([]);
  });
  it('rejects the deck anywhere else, an opponent’s deck, and a search with no pick', () => {
    const ko = {
      id: 'p',
      kind: 'activate',
      when: 'activateMain',
      effect: [{ do: { ko: { from: 'deck', owner: 'you', pick: { upTo: 1 } } } }],
    };
    expect(errorsOf(ko).join(' ')).toMatch(/whole deck can only be searched/);
    expect(
      errorsOf(play({ from: 'deck', owner: 'opponent', pick: { upTo: 1 } })).join(' '),
    ).toMatch(/searched deck is yours/);
    expect(errorsOf(play({ from: 'deck', owner: 'you' })).join(' ')).toMatch(/needs \{ upTo: n \}/);
  });
  it('shuffleDeck takes "you" only', () => {
    const bad = {
      id: 'p',
      kind: 'activate',
      when: 'activateMain',
      effect: [{ do: { shuffleDeck: 'opponent' } }],
    };
    expect(errorsOf(bad).join(' ')).toMatch(/expected 'you'/);
  });
});
