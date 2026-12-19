/**
 * OP05-004 Emporio.Ivankov (Character, Red, cost 4, 5000, Counter +1000, Revolutionary Army).
 *
 * Card text: "[Activate:Main][Once Per Turn] If this Character has 7000 power or more, play up to 1
 * [Revolutionary Army] type Character card with 5000 power or less other than [Emporio.Ivankov] from
 * your hand."
 */
import { describe, expect, it } from 'vitest';
import { abilities, activate, canActivate, choose, chooseNone, choices, VAN } from './kit.ts';
import { mg, SC, sorted } from './helpers-op05-ind-g1.ts';

const IVA = SC.ivankov;
function game(don: number, hand: string[], extra: Record<string, unknown> = {}) {
  return mg(SC.dragon, { characters: [{ card: IVA, don }], hand, ...extra });
}
const iva = (g: ReturnType<typeof game>) => g.find('p1', 'characters', IVA);

describe('OP05-004 Emporio.Ivankov: [Activate:Main][Once Per Turn] with 7000+ power, play an RA Character (5000 or less) from hand', () => {
  it('with 7000 power (2 DON!!), plays Hack from hand to the field', () => {
    const g = game(2, [SC.hack]);
    expect(g.power(iva(g))).toBe(7000);
    activate(g, iva(g));
    choose(g, [g.find('p1', 'hand', SC.hack)]);
    expect(sorted(g, 'p1', 'characters')).toEqual([IVA, SC.hack].sort());
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('the played Character costs no DON!!', () => {
    const g = game(2, [SC.hack], { costArea: { active: 0, rested: 0 } });
    activate(g, iva(g));
    choose(g, [g.find('p1', 'hand', SC.hack)]);
    expect(sorted(g, 'p1', 'characters')).toContain(SC.hack);
  });

  it('with 6000 power the condition is not met: nothing is played', () => {
    const g = game(1, [SC.hack]);
    if (abilities(g, iva(g)).length > 0) activate(g, iva(g));
    expect(sorted(g, 'p1', 'characters')).toEqual([IVA]);
    expect(sorted(g, 'p1', 'hand')).toEqual([SC.hack]);
  });

  it('with no DON!! at all (5000) it cannot play', () => {
    const g = game(0, [SC.hack]);
    if (abilities(g, iva(g)).length > 0) activate(g, iva(g));
    expect(sorted(g, 'p1', 'characters')).toEqual([IVA]);
  });

  it('another [Emporio.Ivankov] is not offered', () => {
    const g = game(2, [IVA, SC.hack]);
    activate(g, iva(g));
    expect(choices(g)).toEqual([g.find('p1', 'hand', SC.hack)]);
  });

  it('a 6000-power RA Character and a non-RA Character are not offered', () => {
    const g = game(2, [SC.morley6, VAN.marco, SC.koala4]);
    activate(g, iva(g));
    expect(choices(g)).toEqual([g.find('p1', 'hand', SC.koala4)]);
  });

  it('"up to 1": choosing nothing plays nothing', () => {
    const g = game(2, [SC.hack]);
    activate(g, iva(g));
    chooseNone(g);
    expect(sorted(g, 'p1', 'hand')).toEqual([SC.hack]);
  });

  it('plays only 1 Character even with two eligible cards', () => {
    const g = game(2, [SC.hack, SC.koala4]);
    activate(g, iva(g));
    choose(g, [g.find('p1', 'hand', SC.hack)]);
    expect(sorted(g, 'p1', 'hand')).toEqual([SC.koala4]);
  });

  it('[Once Per Turn]: not offered a second time', () => {
    const g = game(2, [SC.hack, SC.koala4]);
    activate(g, iva(g));
    choose(g, [g.find('p1', 'hand', SC.hack)]);
    expect(canActivate(g, iva(g))).toBe(false);
  });
});
