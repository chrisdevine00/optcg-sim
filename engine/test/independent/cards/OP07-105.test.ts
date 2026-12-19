/**
 * OP07-105 Pythagoras (Character, Yellow, cost 5, 6000, Counter +1000, types Scientist / Egghead).
 *
 * Card text (cards/data):
 *   "[On K.O.] If you have 2 or less Life cards, play up to 1 {Egghead} type Character card with a
 *    cost of 4 or less from your trash rested."
 *   "[Trigger] If your Leader is [Vegapunk], play this card."
 *
 * Rules: [On K.O.] activates when this card is K.O.'d (battle or effect); "up to 1" allows 0
 * (CR 8-4-4-1); "rested" means the played card enters rested. A [Trigger] with an unmet condition
 * does nothing and the card is trashed (RL-25).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, fill, noDefence, passBlock } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  reachablePickSets,
  LEAD,
  RED,
  settleYes,
  side,
  theirTurn,
  VAN,
} from './kit.ts';
import { C, LD } from './helpers-op07-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

/** p2's Thatch (8000) attacks my rested Pythagoras (6000) and K.O.s it. */
function ko(
  life: number,
  trash: string[],
  attackerCard: string = VAN.thatch,
  p1: Partial<PlayerSpec> = {},
) {
  const g = theirTurn(
    side(LD.vegapunk, VAN.mohji, {
      life: fill(VAN.mohji, life),
      characters: [{ card: C.pythagoras, rested: true }],
      trash,
      ...p1,
    }),
    side(LEAD.luffy, RED, { characters: [attackerCard] }),
  );
  attack(g, g.find('p2', 'characters', attackerCard), g.find('p1', 'characters', C.pythagoras));
  passBlock(g);
  act(g, { type: 'endCounter' });
  return g;
}

describe('OP07-105 Pythagoras: [On K.O.] with 2 or less Life, play an {Egghead} cost 4 or less from trash rested', () => {
  it('happy path (2 Life): the Egghead Character from the trash is played rested', () => {
    const g = ko(2, [C.franky, VAN.hajrudin]);
    choose(g, [g.find('p1', 'trash', C.franky)]);
    const franky = g.find('p1', 'characters', C.franky);
    expect(g.card(franky).rested).toBe(true);
    expect(
      g
        .zone('p1', 'trash')
        .map((c) => c.card)
        .sort(),
    ).toEqual([C.pythagoras, VAN.hajrudin].sort());
  });

  it('only {Egghead} Characters with cost 4 or less are offered (cost 5 Egghead and non-Egghead are not)', () => {
    const g = ko(2, [C.franky, C.chopper, C.zoro, VAN.sai]);
    const all = [...reachablePickSets(g)].filter((x) => x !== '').sort();
    expect(all).toEqual([C.chopper, C.franky].sort());
  });

  it('1 Life and 0 Life also meet the condition', () => {
    for (const life of [1, 0]) {
      const g = ko(life, [C.chopper]);
      choose(g, [g.find('p1', 'trash', C.chopper)]);
      expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([C.chopper]);
    }
  });

  it('3 Life: the condition fails and nothing is played', () => {
    const g = ko(3, [C.franky]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'trash')).toHaveLength(2);
  });

  it('"up to 1": choosing none plays nothing', () => {
    const g = ko(2, [C.franky, C.chopper]);
    chooseNone(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('Pythagoras (cost 5, Egghead) cannot return itself from the trash', () => {
    const g = ko(2, [C.franky]);
    expect(choiceCards(g)).not.toContain(C.pythagoras);
  });

  it('with no eligible card in the trash nothing happens', () => {
    const g = ko(2, [VAN.sai, C.zoro]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(decision(g)?.kind).not.toBe('choose');
  });

  it('no [On K.O.] when Pythagoras survives the battle (weaker attacker)', () => {
    const g = theirTurn(
      side(LD.vegapunk, VAN.mohji, {
        life: fill(VAN.mohji, 2),
        characters: [{ card: C.pythagoras, rested: true }],
        trash: [C.franky],
      }),
      side(LEAD.luffy, RED, { characters: [VAN.sai] }),
    );
    attack(g, g.find('p2', 'characters', VAN.sai), g.find('p1', 'characters', C.pythagoras));
    noDefence(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([C.pythagoras]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.franky]);
  });
});

describe('OP07-105 Pythagoras: [Trigger] if your Leader is [Vegapunk], play this card', () => {
  function trig(leader: string) {
    const g = theirTurn(
      side(leader, VAN.mohji, { life: [C.pythagoras, ...fill(VAN.mohji, 2)] }),
      side(LEAD.luffy, RED),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    return g;
  }

  it('with a [Vegapunk] Leader it is played', () => {
    const g = trig(LD.vegapunk);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([C.pythagoras]);
  });

  it('with another Leader nothing is played and the card is trashed', () => {
    const g = trig(LD.lucci);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.pythagoras]);
  });
});
