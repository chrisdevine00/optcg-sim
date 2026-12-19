/**
 * OP05-039 Stick-Stickem Meteora (Event, Green, cost 2, Donquixote Pirates).
 *
 * Card text: "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this
 * battle. Then, K.O. up to 1 of your opponent's rested Characters with a cost of 3 or less.
 * [Trigger] K.O. up to 1 of your opponent's rested Characters with a cost of 5 or less."
 *
 * Q&A: Q (OP05-039 Counter): if an attacking Character is K.O.'d with this [Counter], with no
 * attacking Character left at the end of that Counter Step the battle ends without a Damage Step.
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  canCounter,
  charsOf,
  choiceCards,
  choose,
  payDonIfAsked,
  counterEvent,
  donOf,
  drive,
  hitAndTrigger,
  kind,
  LD,
  passBlock,
  passCounter,
  rested,
  side,
  theirTurn,
  trashOf,
  V,
} from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const EV = 'OP05-039';

/** p2's turn: p2 attacks p1 with `attacker`; p1 holds the Event with 3 active DON!!. */
function game(
  oppChars: (string | { card: string; rested: boolean })[],
  p1chars: (string | { card: string; rested: boolean })[] = [],
): TestGame {
  return theirTurn(
    side(LD.kid, V.filler, { hand: [EV], characters: p1chars, costArea: { active: 3, rested: 0 } }),
    side(LD.luffy, V.red, { characters: oppChars }),
  );
}

describe('OP05-039 [Counter]: +4000, then K.O. a rested Character with cost <=3', () => {
  it('happy path: Leader +4000 stops a 8000 attack, and a rested cost-3 opposing Character is K.O.’d', () => {
    const g = game([V.c6, rested(V.c3)]);
    attack(g, g.find('p2', 'characters', V.c6), g.leader('p1'));
    passBlock(g);
    counterEvent(g, g.find('p1', 'hand', EV), {
      picks: [[g.leader('p1')], [g.find('p2', 'characters', V.c3)]],
    });
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(charsOf(g, 'p2')).toEqual([V.c6]);
    expect(trashOf(g, 'p2')).toEqual([V.c3]);
    expect(donOf(g, 'p1').rested).toBe(2);
    passCounter(g);
    expect(g.life('p1')).toBe(4);
  });

  it('the K.O. offers only rested Characters with a cost of 3 or less (not a rested cost-4, not an active cost-3)', () => {
    const g = game([V.c6, rested(V.c4), V.c3, rested(V.c2)]);
    attack(g, g.find('p2', 'characters', V.c6), g.leader('p1'));
    passBlock(g);
    const ev = g.find('p1', 'hand', EV);
    g.act(g.legal().find((x) => (x.type === 'activate' || x.type === 'counter') && x.card === ev)!);
    payDonIfAsked(g, 2);
    payDonIfAsked(g, 1);
    choose(g, [g.leader('p1')]);
    expect(choiceCards(g)).toEqual([V.c2]);
  });

  it('"Then" is separate: with no rested target at all the +4000 still applies', () => {
    const g = game([V.c6]);
    attack(g, g.find('p2', 'characters', V.c6), g.leader('p1'));
    passBlock(g);
    counterEvent(g, g.find('p1', 'hand', EV), { picks: [[g.leader('p1')]] });
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(charsOf(g, 'p2')).toEqual([V.c6]);
  });

  it('"up to 1": with two rested eligible Characters only one is K.O.’d', () => {
    const g = game([V.c6, rested(V.c3), rested(V.c2)]);
    attack(g, g.find('p2', 'characters', V.c6), g.leader('p1'));
    passBlock(g);
    counterEvent(g, g.find('p1', 'hand', EV), {
      picks: [[g.leader('p1')], [g.find('p2', 'characters', V.c2)]],
    });
    expect(trashOf(g, 'p2')).toEqual([V.c2]);
    expect(charsOf(g, 'p2')).toEqual([V.c3, V.c6].sort());
  });

  it('it can boost a Character: a rested 5000 Character attacked by 8000 survives with +4000 (9000)', () => {
    const g = game([V.c6], [rested(V.c3)]);
    attack(g, g.find('p2', 'characters', V.c6), g.find('p1', 'characters', V.c3));
    passBlock(g);
    counterEvent(g, g.find('p1', 'hand', EV), { picks: [[g.find('p1', 'characters', V.c3)]] });
    passCounter(g);
    expect(charsOf(g)).toEqual([V.c3]);
  });

  it('Q&A: K.O.ing the attacking (rested) Character with the [Counter] ends the battle: no damage to my Leader', () => {
    // The opponent's Character attacks; it is rested by attacking, so it is a legal K.O. target.
    const g2 = theirTurn(
      side(LD.kid, V.filler, { hand: [EV], costArea: { active: 3, rested: 0 } }),
      side(LD.luffy, V.red, { characters: [V.c3] }),
    );
    attack(g2, g2.find('p2', 'characters', V.c3), g2.leader('p1'));
    passBlock(g2);
    counterEvent(g2, g2.find('p1', 'hand', EV), {
      picks: [[g2.leader('p1')], [g2.find('p2', 'characters', V.c3)]],
    });
    expect(charsOf(g2, 'p2')).toEqual([]);
    passCounter(g2);
    expect(g2.life('p1')).toBe(4);
    expect(kind(g2)).toBe('main');
  });

  it('the +4000 lasts only for this battle', () => {
    const g = game([V.c6]);
    attack(g, g.find('p2', 'characters', V.c6), g.leader('p1'));
    passBlock(g);
    counterEvent(g, g.find('p1', 'hand', EV), { picks: [[g.leader('p1')]] });
    passCounter(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('with fewer than 2 active DON!! the [Counter] cannot be used', () => {
    const g = theirTurn(
      side(LD.kid, V.filler, { hand: [EV], costArea: { active: 1, rested: 1 } }),
      side(LD.luffy, V.red, { characters: [V.c6] }),
    );
    attack(g, g.find('p2', 'characters', V.c6), g.leader('p1'));
    passBlock(g);
    expect(canCounter(g, g.find('p1', 'hand', EV))).toBe(false);
  });
});

describe('OP05-039 [Trigger]: K.O. up to 1 rested Character with a cost of 5 or less', () => {
  function trig(oppChars: (string | { card: string; rested: boolean })[]): TestGame {
    return theirTurn(
      side(LD.kid, V.filler, { life: [EV, V.filler, V.filler, V.filler] }),
      side(LD.luffy, V.red, { characters: oppChars }),
    );
  }
  it('happy path: K.O.s a rested cost-5 Character', () => {
    const g = trig([rested(V.c5)]);
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    drive(g, 'p1', { picks: [[g.find('p2', 'characters', V.c5)]] });
    expect(charsOf(g, 'p2')).toEqual([]);
    expect(trashOf(g, 'p2')).toEqual([V.c5]);
  });
  it('a rested cost-6 and an active cost-5 Character are not offered', () => {
    const g = trig([rested(V.c6), V.c5, rested(V.c4)]);
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    expect(choiceCards(g)).toEqual([V.c4]);
  });
});
