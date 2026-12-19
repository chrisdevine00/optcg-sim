/**
 * OP07-098 Atlas (Character, Yellow, cost 5, 6000, Counter +1000, types Scientist / Egghead).
 *
 * Card text (cards/data):
 *   "If you have less Life cards than your opponent, this Character cannot be K.O.'d in battle."
 *   "[Trigger] If your Leader is [Vegapunk], play this card."
 *
 * Rules: a continuous effect on the field (CR 2-8-2) read live; "K.O.'d in battle" covers only the
 * battle rule K.O., so K.O. by effects still works. A [Trigger] with an unmet condition does
 * nothing and the card is trashed (RL-25).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, fill, noDefence, passBlock } from '../helpers.ts';
import { side, theirTurn, myTurn, VAN, LEAD, RED, settleYes, accept } from './kit.ts';
import { C, LD } from './helpers-op07-ind-g4.ts';

/** p2 attacks p1's rested Atlas (6000) with Thatch (8000). */
function defend(p1Life: number, p2Life: number) {
  const g = theirTurn(
    side(LD.vegapunk, VAN.mohji, {
      life: fill(VAN.mohji, p1Life),
      characters: [{ card: C.atlas, rested: true }],
    }),
    side(LEAD.luffy, RED, { life: fill(RED, p2Life), characters: [VAN.thatch] }),
  );
  attack(g, g.find('p2', 'characters', VAN.thatch), g.find('p1', 'characters', C.atlas));
  noDefence(g);
  return g;
}

describe('OP07-098 Atlas: cannot be K.O.’d in battle while I have fewer Life than the opponent', () => {
  it('fewer Life (2 vs 4): Atlas survives a battle it loses', () => {
    const g = defend(2, 4);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([C.atlas]);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('equal Life (4 vs 4): not "less", so Atlas is K.O.’d', () => {
    const g = defend(4, 4);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.atlas]);
  });

  it('more Life (4 vs 2): Atlas is K.O.’d', () => {
    const g = defend(4, 2);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('fewer Life by exactly one (3 vs 4) is enough', () => {
    const g = defend(3, 4);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  it('it also protects Atlas when Atlas is the attacker and loses', () => {
    const g = myTurn(
      side(LD.vegapunk, VAN.mohji, { life: fill(VAN.mohji, 2), characters: [C.atlas] }),
      side(LEAD.luffy, RED, {
        life: fill(RED, 4),
        characters: [{ card: VAN.thatch, rested: true }],
      }),
    );
    attack(g, g.find('p1', 'characters', C.atlas), g.find('p2', 'characters', VAN.thatch));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([C.atlas]);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('only battle K.O. is prevented: an opponent’s K.O. effect still removes Atlas', () => {
    // OP07-118 Sabo [On Play] (cost 8): trash 1 from hand: K.O. a Character with cost 5 or less.
    const g = theirTurn(
      side(LD.vegapunk, VAN.mohji, { life: fill(VAN.mohji, 2), characters: [C.atlas] }),
      side(LEAD.luffy, RED, {
        life: fill(RED, 4),
        hand: [C.sabo, VAN.sai],
        costArea: { active: 8, rested: 0 },
      }),
    );
    act(g, { type: 'playCard', card: g.find('p2', 'hand', C.sabo) });
    settleYes(g, 'p2', 0);
    while (decision(g)?.kind === 'choose' || decision(g)?.kind === 'optional') {
      const d = decision(g)!;
      if (d.kind === 'optional') accept(g);
      else {
        const p = g.legal().find((a) => a.type === 'pick');
        if (p) g.act(p);
        else break;
      }
    }
    expect(g.zone('p1', 'characters').map((c) => c.card)).not.toContain(C.atlas);
  });

  it('0 Life is fewer than the opponent’s 3: Atlas survives', () => {
    const g = defend(0, 3);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });
});

describe('OP07-098 Atlas: [Trigger] if your Leader is [Vegapunk], play this card', () => {
  function trig(leader: string) {
    const g = theirTurn(
      side(leader, VAN.mohji, { life: [C.atlas, ...fill(VAN.mohji, 2)] }),
      side(LEAD.luffy, RED),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    return g;
  }

  it('with a [Vegapunk] Leader, activating the Trigger plays Atlas', () => {
    const g = trig(LD.vegapunk);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([C.atlas]);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('without a [Vegapunk] Leader, the Trigger does not play it; the card is trashed', () => {
    const g = trig(LD.lucci);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.atlas]);
  });

  it('declining the Trigger adds Atlas to hand', () => {
    const g = trig(LD.vegapunk);
    act(g, { type: 'trigger', activate: false });
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([C.atlas]);
  });
});
