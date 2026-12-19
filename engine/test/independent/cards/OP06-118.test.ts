/**
 * OP06-118 Roronoa Zoro (Green Character, cost 9, 9000, no Counter, {Straw Hat Crew}).
 * Text: "[When Attacking] [Once Per Turn] (1) (You may rest the specified number of DON!! cards in your cost area.): Set this
 * Character as active.
 * [Activate: Main] [Once Per Turn] (2) (You may rest the specified number of DON!! cards in your cost area.): Set this
 * Character as active."
 * Q&A: used on the turn Zoro is played, it still cannot attack (no [Rush]).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, noDefence } from '../helpers.ts';
import { C, mine, drive, abilities, donOf, kind, attackers } from './helpers-op06-ind-g4.ts';

const ZORO = 'OP06-118';

function activate(g: ReturnType<typeof mine>) {
  const z = g.find('p1', 'characters', ZORO);
  const [ability] = abilities(g, z);
  act(g, { type: 'activate', card: z, ability: ability! });
  drive(g, 'p1');
}
function swing(g: ReturnType<typeof mine>, s: Parameters<typeof drive>[2] = {}) {
  attack(g, g.find('p1', 'characters', ZORO), g.leader('p2'));
  drive(g, 'p1', s);
}

describe('OP06-118 Roronoa Zoro: sets itself active when attacking (1 DON!!) and as an [Activate: Main] (2 DON!!)', () => {
  it('[When Attacking]: pay 1 DON!!, Zoro is set active during the attack', () => {
    const g = mine({ characters: [ZORO] });
    swing(g);
    expect(g.card(g.find('p1', 'characters', ZORO)).rested).toBe(false);
    expect(donOf(g, 'p1')).toMatchObject({ active: 9, rested: 1 });
  });

  it('without the effect an attacker is rested (control: declining leaves Zoro rested)', () => {
    const g = mine({ characters: [ZORO] });
    swing(g, { use: [false] });
    expect(g.card(g.find('p1', 'characters', ZORO)).rested).toBe(true);
    expect(donOf(g, 'p1')).toMatchObject({ active: 10, rested: 0 });
  });

  it('after the first attack Zoro is active and can attack again in the same turn', () => {
    const g = mine({ characters: [ZORO] });
    swing(g);
    noDefence(g);
    expect(attackers(g)).toContain(g.find('p1', 'characters', ZORO));
  });

  it('[Once Per Turn]: the second attack does not offer [When Attacking] again, so Zoro stays rested', () => {
    const g = mine({ characters: [ZORO] });
    swing(g);
    noDefence(g);
    attack(g, g.find('p1', 'characters', ZORO), g.leader('p2'));
    expect(kind(g)).toBe('block');
    noDefence(g);
    expect(g.card(g.find('p1', 'characters', ZORO)).rested).toBe(true);
    expect(donOf(g, 'p1')).toMatchObject({ active: 9, rested: 1 });
  });

  it('[Activate: Main]: a rested Zoro pays 2 DON!! and is set active', () => {
    const g = mine({ characters: [{ card: ZORO, rested: true }] });
    activate(g);
    expect(g.card(g.find('p1', 'characters', ZORO)).rested).toBe(false);
    expect(donOf(g, 'p1')).toMatchObject({ active: 8, rested: 2 });
  });

  it('[Activate: Main] [Once Per Turn]: it cannot be activated a second time that turn', () => {
    const g = mine({ characters: [{ card: ZORO, rested: true }] });
    activate(g);
    attack(g, g.find('p1', 'characters', ZORO), g.leader('p2'));
    drive(g, 'p1', { use: [false] }); // keep it rested after the attack
    noDefence(g);
    expect(g.card(g.find('p1', 'characters', ZORO)).rested).toBe(true);
    expect(abilities(g, g.find('p1', 'characters', ZORO))).toEqual([]);
  });

  it('the two effects count separately: [When Attacking] and [Activate: Main] can both be used in one turn', () => {
    const g = mine({ characters: [ZORO] });
    swing(g); // uses [When Attacking]: 1 DON!!
    noDefence(g);
    attack(g, g.find('p1', 'characters', ZORO), g.leader('p2')); // rested now, no more [When Attacking]
    noDefence(g);
    activate(g); // [Activate: Main]: 2 DON!!
    expect(g.card(g.find('p1', 'characters', ZORO)).rested).toBe(false);
    expect(donOf(g, 'p1')).toMatchObject({ active: 7, rested: 3 });
  });

  it('[Activate: Main] needs 2 active DON!!: with only 1 it cannot be paid', () => {
    const g = mine({
      characters: [{ card: ZORO, rested: true }],
      costArea: { active: 1, rested: 9 },
    });
    const z = g.find('p1', 'characters', ZORO);
    if (abilities(g, z).length) activate(g);
    expect(g.card(z).rested).toBe(true);
  });

  it('Q&A: used on the turn it was played, Zoro still cannot attack', () => {
    const g = mine({ characters: [{ card: ZORO, rested: true, playedThisTurn: true }] });
    activate(g);
    expect(g.card(g.find('p1', 'characters', ZORO)).rested).toBe(false);
    expect(attackers(g)).not.toContain(g.find('p1', 'characters', ZORO));
  });

  it('[When Attacking] also works when Zoro attacks a rested opposing Character', () => {
    const g = mine({ characters: [ZORO] }, { characters: [{ card: C.c3, rested: true }] });
    attack(g, g.find('p1', 'characters', ZORO), g.find('p2', 'characters', C.c3));
    drive(g, 'p1');
    noDefence(g);
    expect(g.card(g.find('p1', 'characters', ZORO)).rested).toBe(false);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });
});
