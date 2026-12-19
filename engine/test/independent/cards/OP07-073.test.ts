/**
 * OP07-073 Monkey.D.Luffy (Character, Purple, cost 6, 7000, Straw Hat Crew).
 *
 * Card text (cards/data):
 *   "[Activate: Main] [Once Per Turn] DON!! −3 (You may return the specified number of DON!! cards
 *    from your field to your DON!! deck.): If your opponent has 3 or more Characters, set this
 *    Character as active."
 */
import { describe, expect, it } from 'vitest';
import { attack } from '../helpers.ts';
import {
  abilities,
  activate,
  canActivate,
  donOf,
  myTurn,
  payDon,
  RED,
  settleYes,
  VAN,
} from './kit.ts';
import { LEAD, PURPLE, side } from './helpers-op07-ind-g1.ts';

const LUFFY = 'OP07-073';
const THREE = [VAN.marco, VAN.sai, VAN.mohji];

function game(opp: string[], luffyRested = true, active = 3) {
  return myTurn(
    side(LEAD.shanks, PURPLE, {
      characters: [{ card: LUFFY, rested: luffyRested }],
      costArea: { active, rested: 0 },
    }),
    side(LEAD.luffy, RED, { characters: opp }),
  );
}

function use(g: ReturnType<typeof game>) {
  const luffy = g.find('p1', 'characters', LUFFY);
  activate(g, luffy);
  payDon(g, 3);
  settleYes(g, 'p1');
}

describe('OP07-073 Monkey.D.Luffy: [Activate: Main] [Once Per Turn] DON!! −3: opponent has 3+ Characters → set this Character active', () => {
  it('happy path: rested Luffy is set active, 3 DON!! go back to the DON!! deck', () => {
    const g = game(THREE);
    const luffy = g.find('p1', 'characters', LUFFY);
    expect(g.card(luffy).rested).toBe(true);
    use(g);
    expect(g.card(luffy).rested).toBe(false);
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 0, deck: 10 });
  });

  it('with 4 opposing Characters ("3 or more") it also works', () => {
    const g = game([...THREE, VAN.hajrudin]);
    use(g);
    expect(g.card(g.find('p1', 'characters', LUFFY)).rested).toBe(false);
  });

  it('with only 2 opposing Characters Luffy stays rested', () => {
    const g = game([VAN.marco, VAN.sai]);
    const luffy = g.find('p1', 'characters', LUFFY);
    if (canActivate(g, luffy)) use(g);
    expect(g.card(luffy).rested).toBe(true);
  });

  it('only Characters count: the opponent’s Leader does not make up the 3', () => {
    const g = game([VAN.marco, VAN.sai]);
    const luffy = g.find('p1', 'characters', LUFFY);
    if (canActivate(g, luffy)) use(g);
    expect(g.card(luffy).rested).toBe(true);
  });

  it('DON!! −3 cannot be paid with only 2 DON!! on the field: not activatable', () => {
    const g = game(THREE, true, 2);
    expect(canActivate(g, g.find('p1', 'characters', LUFFY))).toBe(false);
  });

  it('DON!! −3 may be paid with rested DON!! too: 3 DON!! on the field suffices', () => {
    const g = myTurn(
      side(LEAD.shanks, PURPLE, {
        characters: [{ card: LUFFY, rested: true }],
        costArea: { active: 0, rested: 3 },
      }),
      side(LEAD.luffy, RED, { characters: THREE }),
    );
    expect(canActivate(g, g.find('p1', 'characters', LUFFY))).toBe(true);
  });

  it('[Once Per Turn]: after one use it is not offered again', () => {
    const g = game(THREE, true, 6);
    use(g);
    expect(abilities(g, g.find('p1', 'characters', LUFFY))).toEqual([]);
  });

  it('an active Luffy set active stays active and can attack afterwards (it was rested → attack legal)', () => {
    const g = game(THREE);
    use(g);
    const luffy = g.find('p1', 'characters', LUFFY);
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === luffy)).toBe(true);
  });

  it('after it is set active, Luffy can attack the Leader and gets rested by attacking', () => {
    const g = game(THREE);
    use(g);
    const luffy = g.find('p1', 'characters', LUFFY);
    attack(g, luffy, g.leader('p2'));
    expect(g.card(luffy).rested).toBe(true);
  });
});
