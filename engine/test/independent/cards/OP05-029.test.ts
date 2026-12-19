/**
 * OP05-029 Donquixote Doflamingo (Character, Green, cost 7, 8000, Donquixote Pirates).
 *
 * Card text: "[On Your Opponent's Attack] [Once Per Turn] (1) (You may rest the specified number of
 * DON!! cards in your cost area.): Rest up to 1 of your opponent's Characters with a cost of 6 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  attack,
  charsOf,
  choose,
  choiceCards,
  choices,
  chooseNone,
  decline,
  donOf,
  isRested,
  kind,
  LD,
  offered,
  passBlock,
  passCounter,
  payDonIfAsked,
  theirTurn,
  mine,
  side,
  V,
} from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP05-029';

/** p2's turn; p1 has Doflamingo, 4 active DON!!. p2 has two attackers (Leader + chars). */
function game(oppChars: string[] = [V.c3, V.c4], active = 4): TestGame {
  return theirTurn(
    side(LD.kid, V.filler, { characters: [ME], costArea: { active, rested: 0 } }),
    side(LD.luffy, V.red, { characters: oppChars }),
  );
}
const leaderAttack = (g: TestGame) => attack(g, g.leader('p2'), g.leader('p1'));

function use(g: TestGame, target: string | null) {
  accept(g);
  payDonIfAsked(g, 1);
  if (target) choose(g, [target]);
  else chooseNone(g);
}

describe("OP05-029 Doflamingo: [On Your Opponent's Attack] [Once Per Turn] (1): rest up to 1 Character cost <=6", () => {
  it('happy path: an attack by the opponent offers it; the chosen Character is rested and 1 DON!! is spent', () => {
    const g = game();
    leaderAttack(g);
    expect(offered(g, 'p1')).toBe(true);
    use(g, g.find('p2', 'characters', V.c4));
    expect(isRested(g, 'p2', V.c4)).toBe(true);
    expect(isRested(g, 'p2', V.c3)).toBe(false);
    expect(donOf(g, 'p1').rested).toBe(1);
    expect(donOf(g, 'p1').active).toBe(3);
  });

  it('it is also offered when a Character attacks', () => {
    const g = game();
    attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
    expect(offered(g, 'p1')).toBe(true);
  });

  it('the target needs a cost of 6 or less: cost 6 is offered, cost 7 is not', () => {
    const g = game([V.c6, V.c7]);
    leaderAttack(g);
    accept(g);
    payDonIfAsked(g, 1);
    expect(choiceCards(g)).toEqual([V.c6]);
  });

  it('the opposing Leader is not a target; only Characters', () => {
    const g = game();
    leaderAttack(g);
    accept(g);
    payDonIfAsked(g, 1);
    expect(choices(g)).not.toContain(g.leader('p2'));
  });

  it('"up to 1": only one Character is rested even when two qualify', () => {
    const g = game([V.c3, V.c4]);
    leaderAttack(g);
    use(g, g.find('p2', 'characters', V.c3));
    expect(g.zone('p2', 'characters').filter((c) => c.rested)).toHaveLength(1);
  });

  it('"You may": declining the cost rests nothing and spends no DON!!', () => {
    const g = game();
    leaderAttack(g);
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(g.zone('p2', 'characters').every((c) => !c.rested)).toBe(true);
    expect(donOf(g, 'p1').rested).toBe(0);
    expect(kind(g)).toBe('block');
  });

  it('[Once Per Turn]: used on the first attack, not offered on the second attack of that turn', () => {
    const g = game([V.c3, V.c4]);
    leaderAttack(g);
    use(g, g.find('p2', 'characters', V.c4));
    passBlock(g);
    passCounter(g);
    attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
    expect(offered(g, 'p1')).toBe(false);
    expect(kind(g)).toBe('block');
  });

  it('[Once Per Turn]: declining the first time does not spend it', () => {
    const g = game([V.c3, V.c4]);
    leaderAttack(g);
    decline(g);
    passBlock(g);
    passCounter(g);
    attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
    expect(offered(g, 'p1')).toBe(true);
  });

  it('with no active DON!! the (1) cost cannot be paid: it is not offered', () => {
    const g = game([V.c3], 0);
    leaderAttack(g);
    expect(offered(g, 'p1')).toBe(false);
    expect(kind(g)).toBe('block');
  });

  it('it does not trigger on my own attack (only "On Your Opponent\'s Attack")', () => {
    const g = mine(LD.kid, { characters: [ME] }, { characters: [V.c3] });
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(offered(g, 'p1')).toBe(false);
    expect(kind(g)).toBe('block');
    expect(charsOf(g, 'p2')).toEqual([V.c3]);
  });
});
