/**
 * OP07-035 Karmic Punishment (Event, Green, cost 1, Fallen Monk Pirates / Supernovas).
 *
 * Card text (cards/data):
 *   effectText: "[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this
 *     battle. Then, if you have 3 or more Characters, that card gains an additional +1000 power
 *     during this battle."
 *   triggerText: "K.O. up to 1 of your opponent's rested Characters with a cost of 4 or less."
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, fill, passBlock } from '../helpers.ts';
import {
  canCounterWith,
  choiceCards,
  choose,
  chooseIfAsked,
  eventCounterTargets,
  RED,
  sortedIds,
  theirTurn,
  useCounter,
  VAN,
} from './kit.ts';
import { CARD, LEAD, side } from './helpers-op07-ind-g1.ts';
import { L } from '../helpers.ts';

const KARMIC = 'OP07-035';
const GREEN = CARD.alvida;

function counterGame(chars: string[], active = 1) {
  const g = theirTurn(
    side(L.greenKid, GREEN, { hand: [KARMIC], characters: chars, costArea: { active, rested: 0 } }),
    side(LEAD.luffy, RED, { characters: [VAN.marco] }),
  );
  attack(g, g.find('p2', 'characters', VAN.marco), g.leader('p1'));
  passBlock(g);
  return g;
}

function use(g: ReturnType<typeof counterGame>, target: string) {
  useCounter(g, g.find('p1', 'hand', KARMIC), target);
  chooseIfAsked(g, [target]);
}

describe('OP07-035 Karmic Punishment: [Counter] +2000, +1000 more with 3+ Characters; [Trigger] K.O. a rested Character (cost ≤ 4)', () => {
  it('happy path: with 3 Characters the Leader gains +3000 (5000 → 8000)', () => {
    const g = counterGame([VAN.sai, VAN.mohji, VAN.komachiyo]);
    use(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(8000);
  });

  it('with only 2 Characters the Leader gains just +2000 (7000)', () => {
    const g = counterGame([VAN.sai, VAN.mohji]);
    use(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('boundary: exactly 3 Characters triggers the extra +1000; 5 Characters also only +1000 extra', () => {
    const g = counterGame([VAN.sai, VAN.mohji, VAN.komachiyo, VAN.marco, VAN.hajrudin]);
    use(g, g.leader('p1'));
    expect(g.power(g.leader('p1'))).toBe(8000);
  });

  it('"that card": the extra +1000 goes to the same Character that got +2000', () => {
    const g = counterGame([VAN.sai, VAN.mohji, VAN.komachiyo]);
    const sai = g.find('p1', 'characters', VAN.sai);
    use(g, sai);
    expect(g.power(sai)).toBe(7000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the boost makes the Leader survive: 8000 vs Marco 5000 → no damage', () => {
    const g = counterGame([VAN.sai, VAN.mohji, VAN.komachiyo]);
    use(g, g.leader('p1'));
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
  });

  it('the boost lasts for this battle only', () => {
    const g = counterGame([VAN.sai, VAN.mohji, VAN.komachiyo]);
    use(g, g.leader('p1'));
    act(g, { type: 'endCounter' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('targets are my Leader or my Characters only', () => {
    const g = counterGame([VAN.sai]);
    const t = eventCounterTargets(g, g.find('p1', 'hand', KARMIC));
    expect(t.sort()).toEqual([g.leader('p1'), g.find('p1', 'characters', VAN.sai)].sort());
  });

  it('the Event costs 1: with no active DON!! it cannot be used', () => {
    const g = counterGame([VAN.sai], 0);
    expect(canCounterWith(g, g.find('p1', 'hand', KARMIC))).toBe(false);
  });

  it('[Trigger]: K.O. a rested Character with cost 4 or less; an active one and a cost 5 one are not offered', () => {
    const g = theirTurn(
      side(L.greenKid, GREEN, { life: [KARMIC, ...fill(GREEN, 3)] }),
      side(LEAD.luffy, RED, {
        characters: [
          VAN.marco,
          { card: VAN.hajrudin, rested: true },
          { card: VAN.kingdew, rested: true },
          { card: VAN.sai, rested: true },
        ],
      }),
    );
    attack(g, g.find('p2', 'characters', VAN.marco), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(decision(g)).toMatchObject({ kind: 'trigger', player: 'p1' });
    act(g, { type: 'trigger', activate: true });
    // Marco is rested by attacking (cost 3), so it is offered too; Kingdew (cost 5) is not.
    expect(choiceCards(g).sort()).toEqual([VAN.hajrudin, VAN.marco, VAN.sai].sort());
    choose(g, [g.find('p2', 'characters', VAN.hajrudin)]);
    expect(sortedIds(g, 'p2', 'trash')).toEqual([VAN.hajrudin]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([KARMIC]);
  });
});
