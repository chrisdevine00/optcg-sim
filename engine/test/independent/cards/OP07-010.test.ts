/**
 * OP07-010 Baccarat (Character, Red, cost 3, 4000, Counter +1000, FILM / Grantesoro).
 *
 * Card text (cards/data):
 *   "[Blocker] (After your opponent declares an attack, you may rest this card to make it the new
 *    target of the attack.) [On Your Opponent's Attack][Once Per Turn] You may trash 1 card from
 *    your hand: Up to 1 of your Leader or Character cards gains +2000 power during this battle."
 *
 * Rules relied on: CR 10-1-4-1 [Blocker]; [On Your Opponent's Attack] is decided before Counter
 * (RL-18, RL-34); "during this battle" ends with the battle (RL-08); [Once Per Turn] (CR 10-2-13).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, fill, passBlock, passCounter } from '../helpers.ts';
import {
  accept,
  choiceCards,
  choose,
  decline,
  kind,
  LEAD,
  offered,
  payWith,
  skipUnusable,
  RED,
  SC,
  side,
  sortedIds,
  theirTurn,
} from './helpers-op07-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = 'OP07-010';
const FODDER = 'OP01-010';

function setup(opts: { hand?: string[]; chars?: string[]; oppChars?: string[] } = {}) {
  return theirTurn(
    side(LEAD.shanks, RED, {
      hand: opts.hand ?? [FODDER],
      characters: [ME, ...(opts.chars ?? [])],
    }),
    side(LEAD.luffy, RED, { characters: opts.oppChars ?? [] }),
  );
}

/** The opponent's Leader (5000) attacks my Leader (5000, ties go to the attacker). */
function leaderAttack(g: TestGame) {
  attack(g, g.leader('p2'), g.leader('p1'));
}

function boostLeader(g: TestGame) {
  accept(g);
  payWith(g, [g.find('p1', 'hand', FODDER)]);
  choose(g, [g.leader('p1')]);
}

describe("OP07-010 Baccarat: [On Your Opponent's Attack] trash 1: +2000 this battle", () => {
  it('happy path: the Leader becomes 7000, the 5000 attack fails, the cost card is trashed', () => {
    const g = setup();
    leaderAttack(g);
    expect(offered(g, 'p1')).toBe(true);
    boostLeader(g);
    expect(g.power(g.leader('p1'))).toBe(7000);
    passBlock(g);
    passCounter(g);
    expect(g.life('p1')).toBe(4);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([FODDER]);
  });

  it('"You may": declining leaves the Leader at 5000; the attack connects and the hand is kept', () => {
    const g = setup();
    leaderAttack(g);
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    passBlock(g);
    passCounter(g);
    expect(g.life('p1')).toBe(3);
    // The Life card taken as damage joins the hand; the cost card was kept.
    expect(sortedIds(g, 'p1', 'hand')).toContain(FODDER);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('target: my Leader or any of my Characters (including Baccarat herself)', () => {
    const g = setup({ chars: [SC.c1p3] });
    leaderAttack(g);
    accept(g);
    payWith(g, [g.find('p1', 'hand', FODDER)]);
    expect(choiceCards(g)).toEqual([LEAD.shanks, ME, SC.c1p3].sort());
  });

  it('"during this battle": the +2000 is gone when the battle ends', () => {
    const g = setup();
    leaderAttack(g);
    boostLeader(g);
    passBlock(g);
    passCounter(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('with an empty hand the cost cannot be paid: no boost, the 5000 attack connects', () => {
    const g = setup({ hand: [] });
    leaderAttack(g);
    expect(offered(g, 'p1')).toBe(false);
    passBlock(g);
    passCounter(g);
    expect(g.life('p1')).toBe(3);
  });

  it('[Once Per Turn]: used on the first attack, it is not offered on the second attack of the turn', () => {
    const g = setup({
      hand: [FODDER, FODDER],
      oppChars: [SC.c1p3],
    });
    leaderAttack(g);
    boostLeader(g);
    passBlock(g);
    passCounter(g);
    // Second attack by a Character: the once-per-turn ability is spent.
    attack(g, g.find('p2', 'characters', SC.c1p3), g.leader('p1'));
    expect(offered(g, 'p1')).toBe(false);
    expect(kind(g)).toBe('block');
  });

  it('[Once Per Turn]: declining the first time does not spend it', () => {
    const g = setup({ hand: [FODDER, FODDER], oppChars: [SC.c1p3] });
    leaderAttack(g);
    decline(g);
    passBlock(g);
    passCounter(g);
    attack(g, g.find('p2', 'characters', SC.c1p3), g.leader('p1'));
    expect(offered(g, 'p1')).toBe(true);
  });

  it('it also works when the opponent’s Character attacks, boosting the attacked Character', () => {
    const g = theirTurn(
      side(LEAD.shanks, RED, { hand: [FODDER], characters: [ME, { card: SC.c3p5, rested: true }] }),
      side(LEAD.luffy, RED, { characters: [SC.c4p6] }),
    );
    const marco = g.find('p1', 'characters', SC.c3p5);
    attack(g, g.find('p2', 'characters', SC.c4p6), marco);
    accept(g);
    payWith(g, [g.find('p1', 'hand', FODDER)]);
    choose(g, [marco]);
    expect(g.power(marco)).toBe(7000);
    passBlock(g);
    passCounter(g);
    expect(sortedIds(g, 'p1', 'characters')).toEqual([SC.c3p5, ME].sort());
  });
});

describe('OP07-010 Baccarat: [Blocker]', () => {
  it('CR 10-1-4-1: blocks an attack on the Leader', () => {
    const g = setup({ hand: [] });
    const me = g.find('p1', 'characters', ME);
    expect(g.card(me).keywords).toContain('Blocker');
    leaderAttack(g);
    skipUnusable(g, 'p1');
    expect(blockers(g)).toEqual([me]);
    act(g, { type: 'block', blocker: me });
    passCounter(g);
    expect(g.life('p1')).toBe(4);
  });
});
void fill;
