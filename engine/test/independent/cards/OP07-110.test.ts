/**
 * OP07-110 York (Character, Yellow, cost 5, 6000, Counter +1000, types Scientist / Egghead).
 *
 * Card text (cards/data):
 *   "[On Play] You may add 1 card from the top or bottom of your Life cards to your hand: K.O. up to
 *    1 of your opponent's Characters with a cost of 2 or less."
 *   "[Trigger] If your Leader is [Vegapunk], play this card."
 *
 * Rules: "You may <cost>:" the cost is optional and paid in full (RL-31); adding a Life card to the
 * hand by an effect is not damage, so that card's [Trigger] does not activate (CR 4-6-?); "up to 1"
 * allows 0 (CR 8-4-4-1). A [Trigger] with an unmet condition does nothing and the card is trashed.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, fill, passBlock, play } from '../helpers.ts';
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
  settleYes,
  side,
  theirTurn,
  VAN,
} from './kit.ts';
import { C, LD, mine, pickOption } from './helpers-op07-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  return mine(
    {
      hand: [C.york],
      costArea: { active: 5, rested: 0 },
      life: [VAN.hajrudin, VAN.kingdew, VAN.thatch],
      ...p1,
    },
    { characters: [VAN.komachiyo, VAN.sai, VAN.marco], ...p2 },
  );
}

describe('OP07-110 York: [On Play] add 1 Life card (top or bottom) to hand: K.O. cost 2 or less', () => {
  it('top: the top Life card goes to my hand and a cost-2 Character is K.O.’d', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.york));
    accept(g);
    pickOption(g, 'top');
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    expect(g.zone('p1', 'life').map((c) => c.card)).toEqual([VAN.kingdew, VAN.thatch]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([VAN.hajrudin]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([VAN.sai]);
  });

  it('bottom: the bottom Life card goes to my hand', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.york));
    accept(g);
    pickOption(g, 'bottom');
    choose(g, [g.find('p2', 'characters', VAN.komachiyo)]);
    expect(g.zone('p1', 'life').map((c) => c.card)).toEqual([VAN.hajrudin, VAN.kingdew]);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([VAN.thatch]);
  });

  it('only cost 2 or less is offered (cost 3 is not)', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.york));
    accept(g);
    pickOption(g, 'top');
    expect(choiceCards(g).sort()).toEqual([VAN.komachiyo, VAN.sai].sort());
  });

  it('"You may": declining adds no Life card and K.O.s nothing', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.york));
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(g.life('p1')).toBe(3);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    expect(decision(g)).toMatchObject({ kind: 'main' });
  });

  it('with no Life cards the cost cannot be paid: no K.O.', () => {
    const g = game({ life: [] });
    play(g, g.find('p1', 'hand', C.york));
    if (offered(g, 'p1')) {
      try {
        accept(g);
      } catch {
        /* cannot accept */
      }
    }
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('"up to 1": after paying, the K.O. may be skipped and the Life card stays in hand', () => {
    const g = game();
    play(g, g.find('p1', 'hand', C.york));
    accept(g);
    pickOption(g, 'top');
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    expect(g.life('p1')).toBe(2);
  });

  it('adding a Life card to hand by this cost is not damage: its [Trigger] does not activate', () => {
    const g = game({ life: [C.shave, VAN.kingdew, VAN.thatch] });
    play(g, g.find('p1', 'hand', C.york));
    accept(g);
    pickOption(g, 'top');
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    expect(kind(g)).not.toBe('trigger');
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.shave]);
  });

  it('only the opponent’s Characters are K.O. targets', () => {
    const g = game({ characters: [VAN.sunny] });
    play(g, g.find('p1', 'hand', C.york));
    accept(g);
    pickOption(g, 'top');
    expect(choiceCards(g)).not.toContain(VAN.sunny);
  });
});

describe('OP07-110 York: [Trigger] if your Leader is [Vegapunk], play this card', () => {
  function trig(leader: string) {
    const g = theirTurn(
      side(leader, VAN.mohji, { life: [C.york, ...fill(VAN.mohji, 2)] }),
      side(LEAD.luffy, RED),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    return g;
  }

  it('with a [Vegapunk] Leader it is played (its [On Play] cost may then be declined)', () => {
    const g = trig(LD.vegapunk);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([C.york]);
  });

  it('with another Leader nothing is played and the card is trashed', () => {
    const g = trig(LD.lucci);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.york]);
  });
});
