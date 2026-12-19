/**
 * OP07-024 Koala (Character, Green, cost 3, 0 power, Counter +1000, type Foolshout Island).
 *
 * Card text (cards/data):
 *   "[On Your Opponent's Attack] You may rest this Character: Up to 1 of your [Fish-Man] type
 *    Characters with a cost of 5 or less gains [Blocker] during this turn. (After your opponent
 *    declares an attack, you may rest this card to make it the new target of the attack.)"
 *
 * Official Q&A: Q9 (QA-OP07): the Character that gains [Blocker] this way may block the very attack
 * that triggered the effect.
 * Rules relied on: RL-18 / RL-34 ([On Your Opponent's Attack] resolves before the Block Step);
 * "You may rest this Character" is a cost (it must be active); RL-09 "during this turn".
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, passCounter } from '../helpers.ts';
import {
  accept,
  choiceCards,
  choose,
  chooseNone,
  decline,
  kind,
  LEAD,
  offered,
  RED,
  SC,
  side,
  theirTurn,
  game,
} from './helpers-op07-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP07-024';

function setup(opts: { koalaRested?: boolean; chars?: string[]; oppChars?: string[] } = {}) {
  return theirTurn(
    side(LEAD.shanks, RED, {
      characters: [
        { card: ME, rested: opts.koalaRested ?? false },
        ...(opts.chars ?? [SC.fishC3, SC.fishC5, SC.fishC6, SC.c3p5]),
      ],
    }),
    side(LEAD.luffy, RED, { characters: opts.oppChars ?? [] }),
  );
}

function leaderAttack(g: TestGame) {
  attack(g, g.leader('p2'), g.leader('p1'));
}

describe("OP07-024 Koala: [On Your Opponent's Attack] rest this: a [Fish-Man] Character (cost ≤5) gains [Blocker]", () => {
  it('Q9 happy path: Namule gains [Blocker] and may block the attack that triggered the effect', () => {
    const g = setup();
    leaderAttack(g);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    const namule = g.find('p1', 'characters', SC.fishC3);
    choose(g, [namule]);
    expect(g.card(namule).keywords).toContain('Blocker');
    expect(blockers(g)).toEqual([namule]);
    act(g, { type: 'block', blocker: namule });
    passCounter(g);
    expect(g.life('p1')).toBe(4);
  });

  it('Koala is rested as the cost', () => {
    const g = setup();
    leaderAttack(g);
    accept(g);
    choose(g, [g.find('p1', 'characters', SC.fishC3)]);
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(true);
  });

  it('candidates: [Fish-Man] Characters with cost ≤5 (3 and 5), not cost 6, not other types, not Koala', () => {
    const g = setup();
    leaderAttack(g);
    accept(g);
    expect(choiceCards(g)).toEqual([SC.fishC3, SC.fishC5].sort());
  });

  it('"You may": declining leaves Koala active and nobody gains [Blocker]', () => {
    const g = setup();
    leaderAttack(g);
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', SC.fishC3)).keywords).not.toContain('Blocker');
    expect(blockers(g)).toEqual([]);
  });

  it('a rested Koala cannot pay the cost: the effect is not offered', () => {
    const g = setup({ koalaRested: true });
    leaderAttack(g);
    expect(offered(g, 'p1')).toBe(false);
    expect(blockers(g)).toEqual([]);
  });

  it('"up to 1": choosing none still rests Koala but grants nothing', () => {
    const g = setup();
    leaderAttack(g);
    accept(g);
    chooseNone(g);
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(true);
    expect(blockers(g)).toEqual([]);
  });

  it('only 1 Character gains it: the other eligible [Fish-Man] is not a Blocker', () => {
    const g = setup();
    leaderAttack(g);
    accept(g);
    choose(g, [g.find('p1', 'characters', SC.fishC3)]);
    expect(g.card(g.find('p1', 'characters', SC.fishC5)).keywords).not.toContain('Blocker');
  });

  it('"during this turn": the granted [Blocker] is still there for a second attack the same turn', () => {
    const g = setup({ oppChars: [SC.c1p3] });
    leaderAttack(g);
    accept(g);
    const namule = g.find('p1', 'characters', SC.fishC3);
    choose(g, [namule]);
    // Do not block with Namule: take the hit, then the opponent attacks again.
    act(g, { type: 'block', blocker: null });
    passCounter(g);
    attack(g, g.find('p2', 'characters', SC.c1p3), g.leader('p1'));
    expect(blockers(g)).toEqual([namule]);
  });

  it('only my own Characters are offered (an opposing [Fish-Man] is not)', () => {
    const g = setup({ chars: [SC.fishC3], oppChars: [SC.fishC2] });
    leaderAttack(g);
    accept(g);
    expect(choiceCards(g)).toEqual([SC.fishC3]);
  });

  it('it does not trigger on my own attack: the opponent’s attack is the only trigger', () => {
    const g = game({ characters: [ME, SC.fishC3] }, {});
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(kind(g)).toBe('block');
    expect(g.card(g.find('p1', 'characters', ME)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', SC.fishC3)).keywords).not.toContain('Blocker');
  });
});
