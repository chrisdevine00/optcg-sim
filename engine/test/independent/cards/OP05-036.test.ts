/**
 * OP05-036 Monet (Character, Green, cost 3, 1000, Counter +1000, Donquixote Pirates).
 *
 * Card text: "[Blocker] ... [On Block] Rest up to 1 of your opponent's Characters with a cost of
 * 4 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  blockers,
  charsOf,
  choose,
  choiceCards,
  chooseNone,
  choices,
  isRested,
  kind,
  LD,
  passBlock,
  passCounter,
  side,
  theirTurn,
  V,
} from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP05-036';

/** p2's turn: p2's Leader attacks p1's Leader; p1 has Monet; p2 has `oppChars` besides. */
function game(oppChars: string[]): TestGame {
  const g = theirTurn(
    side(LD.kid, V.filler, { characters: [ME] }),
    side(LD.luffy, V.red, { characters: oppChars }),
  );
  attack(g, g.leader('p2'), g.leader('p1'));
  return g;
}
const block = (g: TestGame) => act(g, { type: 'block', blocker: g.find('p1', 'characters', ME) });

describe('OP05-036 Monet: [Blocker] and [On Block] rest a cost <=4 Character', () => {
  it('[Blocker]: Monet can block', () => {
    const g = game([V.c4]);
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });

  it('happy path: blocking rests the chosen opposing Character', () => {
    const g = game([V.c4, V.c1]);
    block(g);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p2', 'characters', V.c4)]);
    expect(isRested(g, 'p2', V.c4)).toBe(true);
    expect(isRested(g, 'p2', V.c1)).toBe(false);
  });

  it('the target needs a cost of 4 or less: cost 4 is offered, cost 5 is not', () => {
    const g = game([V.c4, V.c5]);
    block(g);
    expect(choiceCards(g)).toEqual([V.c4]);
  });

  it('"up to 1": only one Character is rested even with two eligible', () => {
    const g = game([V.c4, V.c3]);
    block(g);
    choose(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.zone('p2', 'characters').filter((c) => c.rested)).toHaveLength(1);
  });

  it('"up to 1": choosing nobody rests nothing', () => {
    const g = game([V.c4]);
    block(g);
    chooseNone(g);
    expect(isRested(g, 'p2', V.c4)).toBe(false);
  });

  it('only Characters: the opposing Leader is never offered', () => {
    const g = game([V.c4]);
    block(g);
    expect(choices(g)).not.toContain(g.leader('p2'));
    expect(choices(g)).not.toContain(g.find('p1', 'characters', ME));
  });

  it('it does not fire when I do not block', () => {
    const g = game([V.c4]);
    passBlock(g);
    expect(kind(g)).toBe('counter');
    passCounter(g);
    expect(isRested(g, 'p2', V.c4)).toBe(false);
  });

  it('the block still redirects the attack: my Leader loses no Life', () => {
    const g = game([V.c4]);
    block(g);
    chooseNone(g);
    passCounter(g);
    expect(g.life('p1')).toBe(4);
  });

  it('the [On Block] choice is made before the Counter Step', () => {
    const g = game([V.c4]);
    block(g);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p2', 'characters', V.c4)]);
    expect(kind(g)).toBe('counter');
  });

  it('with no eligible Character (cost 5 only) the block goes straight to the Counter Step', () => {
    const g = game([V.c5]);
    block(g);
    expect(kind(g) === 'choose' ? choiceCards(g) : []).toEqual([]);
    expect(charsOf(g, 'p2')).toEqual([V.c5]);
  });
});
