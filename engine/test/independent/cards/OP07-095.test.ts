/**
 * OP07-095 Iron Body (Event, Black, cost 2, type CP9).
 *
 * Card text (cards/data):
 *   "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle.
 *    Then, if you have 10 or more cards in your trash, that card gains an additional +2000 power
 *    during this battle."
 *   "[Trigger] Up to 1 of your Leader or Character cards gains +1000 power during this turn."
 *
 * Rules: the Event is trashed as it is used, so it counts toward the 10 (Q26: with 9 cards in the
 * trash when activated, the total is +6000). "That card" is the same card chosen for the +4000.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, fill, passBlock } from '../helpers.ts';
import {
  chooseIfAsked,
  choose,
  chooseNone,
  settleYes,
  side,
  theirTurn,
  useCounter,
  VAN,
  LEAD,
  RED,
  choiceCards,
} from './kit.ts';
import { C, LD, theirs } from './helpers-op07-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

function counterGame(p1: Partial<PlayerSpec> = {}) {
  const g = theirs(
    { hand: [C.ironBody], costArea: { active: 2, rested: 0 }, ...p1 },
    { characters: [VAN.sai] },
  );
  attack(g, g.find('p2', 'characters', VAN.sai), g.leader('p1'));
  passBlock(g);
  return g;
}

function use(g: ReturnType<typeof counterGame>, target: string) {
  useCounter(g, g.find('p1', 'hand', C.ironBody), target);
  chooseIfAsked(g, [target]);
}

describe('OP07-095 Iron Body: [Counter] +4000, +2000 more with 10+ in trash', () => {
  it('happy path: with a small trash the Leader gains +4000 (5000 to 9000)', () => {
    const g = counterGame();
    use(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(9000);
  });

  it('a Character can be the target (+4000)', () => {
    const g = counterGame({ characters: [VAN.sai] });
    const sai = g.find('p1', 'characters', VAN.sai);
    use(g, sai);
    expect(g.power(sai)).toBe(8000);
  });

  it('10 or more cards in trash: the same card gets +6000 in total', () => {
    const g = counterGame({ trash: fill(VAN.sunny, 10) });
    use(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(11000);
  });

  it('Q26: with 9 cards in the trash when activated, the total is +6000 (the Event is the 10th)', () => {
    const g = counterGame({ trash: fill(VAN.sunny, 9) });
    use(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(11000);
  });

  it('with 8 cards in the trash (9 with the Event) only +4000', () => {
    const g = counterGame({ trash: fill(VAN.sunny, 8) });
    use(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(9000);
  });

  it('"that card": the extra +2000 goes to the card that got the +4000, not to another', () => {
    const g = counterGame({ characters: [VAN.sai], trash: fill(VAN.sunny, 10) });
    const sai = g.find('p1', 'characters', VAN.sai);
    use(g, sai);
    expect(g.power(sai)).toBe(10000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the boosts end with the battle', () => {
    const g = counterGame({ trash: fill(VAN.sunny, 10) });
    use(g, g.leader('p1'));
    act(g, { type: 'endCounter' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});

describe('OP07-095 Iron Body: [Trigger] +1000 this turn', () => {
  function triggerGame() {
    const g = theirTurn(
      side(LD.lucci, VAN.sunny, {
        life: [C.ironBody, ...fill(VAN.sunny, 3)],
        characters: [VAN.marco],
      }),
      side(LEAD.luffy, RED),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    return g;
  }

  it('activating gives the chosen Leader or Character +1000 power (5000 to 6000)', () => {
    const g = triggerGame();
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(choiceCards(g).sort()).toEqual([LD.lucci, VAN.marco].sort());
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.ironBody]);
  });

  it('"up to 1": the Trigger can resolve with no target', () => {
    const g = triggerGame();
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(decision(g)).not.toBeNull();
  });
});
