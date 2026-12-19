/**
 * OP05-037 Because the Side of Justice Will Be Whichever Side Wins!! (Event, Green, cost 0,
 * Donquixote Pirates).
 *
 * Card text: "[Counter] You may trash 1 card from your hand: Up to 1 of your Leader or Character
 * cards gains +3000 power during this battle. [Trigger] Rest up to 1 of your opponent's Characters
 * with a cost of 4 or less."
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  canCounter,
  charsOf,
  counterEvent,
  drive,
  handOf,
  hitAndTrigger,
  isRested,
  LD,
  passBlock,
  passCounter,
  rested,
  side,
  theirTurn,
  trashOf,
  V,
  choiceCards,
  choices,
  accept,
  offered,
  payWith,
} from './helpers-op05-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const EV = 'OP05-037';
const FODDER = V.filler;

/** p2 (turn 4) attacks with `attacker`; p1 holds EV + FODDER and has the Characters in `p1chars`. */
function counterGame(
  p1chars: (string | { card: string; rested: boolean })[] = [],
  hand: string[] = [EV, FODDER],
): TestGame {
  return theirTurn(
    side(LD.kid, V.filler, { hand, characters: p1chars }),
    side(LD.luffy, V.red, { characters: [V.c4] }),
  );
}

describe('OP05-037 [Counter]: trash 1 from hand: +3000 to a Leader or Character this battle', () => {
  it('happy path: my Leader (5000) gets +3000 against a 5000 Leader attack; the attack fails; the hand card is trashed', () => {
    const g = counterGame();
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    counterEvent(g, g.find('p1', 'hand', EV), {
      use: [true],
      cost: [g.find('p1', 'hand', FODDER)],
      picks: [[g.leader('p1')]],
    });
    expect(g.power(g.leader('p1'))).toBe(8000);
    passCounter(g);
    expect(g.life('p1')).toBe(4);
    expect(trashOf(g)).toEqual([EV, FODDER].sort());
    expect(handOf(g)).toEqual([]);
  });

  it('it can boost a Character instead: a rested 5000 Character attacked by a 6000 Character survives', () => {
    const g = counterGame([rested(V.c3)]);
    attack(g, g.find('p2', 'characters', V.c4), g.find('p1', 'characters', V.c3));
    passBlock(g);
    counterEvent(g, g.find('p1', 'hand', EV), {
      use: [true],
      cost: [g.find('p1', 'hand', FODDER)],
      picks: [[g.find('p1', 'characters', V.c3)]],
    });
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(8000);
    passCounter(g);
    expect(charsOf(g)).toEqual([V.c3]);
  });

  it('the targets offered are my Leader and my Characters only', () => {
    const g = counterGame([rested(V.c3)]);
    attack(g, g.find('p2', 'characters', V.c4), g.leader('p1'));
    passBlock(g);
    const ev = g.find('p1', 'hand', EV);
    g.act(g.legal().find((x) => (x.type === 'activate' || x.type === 'counter') && x.card === ev)!);
    if (offered(g, 'p1')) accept(g);
    payWith(g, [g.find('p1', 'hand', FODDER)]);
    expect([...choices(g)].sort()).toEqual(
      [g.leader('p1'), g.find('p1', 'characters', V.c3)].sort(),
    );
  });

  it('"during this battle": the +3000 is gone once the battle ends', () => {
    const g = counterGame();
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    counterEvent(g, g.find('p1', 'hand', EV), {
      use: [true],
      cost: [g.find('p1', 'hand', FODDER)],
      picks: [[g.leader('p1')]],
    });
    passCounter(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"you may": declining the trash gives no boost (the 5000 attack connects)', () => {
    const g = counterGame();
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    counterEvent(g, g.find('p1', 'hand', EV), { use: [false] });
    expect(g.power(g.leader('p1'))).toBe(5000);
    passCounter(g);
    expect(g.life('p1')).toBe(3);
  });

  it('with no other card in hand the cost cannot be paid: no boost', () => {
    const g = counterGame([], [EV]);
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    if (canCounter(g, g.find('p1', 'hand', EV)))
      counterEvent(g, g.find('p1', 'hand', EV), { use: [true] });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('it costs 0 DON!!: no DON!! is needed to use it', () => {
    const g = theirTurn(
      side(LD.kid, V.filler, { hand: [EV, FODDER], costArea: { active: 0, rested: 0 } }),
      side(LD.luffy, V.red),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    expect(canCounter(g, g.find('p1', 'hand', EV))).toBe(true);
  });
});

describe('OP05-037 [Trigger]: rest up to 1 opposing Character with a cost of 4 or less', () => {
  function triggerGame(oppChars: string[]): TestGame {
    return theirTurn(
      side(LD.kid, V.filler, { life: [EV, V.filler, V.filler, V.filler] }),
      side(LD.luffy, V.red, { characters: oppChars }),
    );
  }

  it('happy path: activating the Trigger rests the chosen opposing Character', () => {
    const g = triggerGame([V.c4, V.c1]);
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    drive(g, 'p1', { picks: [[g.find('p2', 'characters', V.c4)]] });
    expect(isRested(g, 'p2', V.c4)).toBe(true);
    expect(isRested(g, 'p2', V.c1)).toBe(false);
  });

  it('cost 4 is offered, cost 5 is not', () => {
    const g = triggerGame([V.c4, V.c5]);
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    expect(choiceCards(g)).toEqual([V.c4]);
  });

  it('the Trigger can be declined: nothing is rested and the card goes to hand', () => {
    const g = triggerGame([V.c4]);
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), false);
    expect(isRested(g, 'p2', V.c4)).toBe(false);
    expect(handOf(g)).toContain(EV);
  });

  it('the opposing Leader is not a target', () => {
    const g = triggerGame([V.c4]);
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    expect(choices(g)).not.toContain(g.leader('p2'));
  });
});
