/** OP05-018 Emporio Energy Hormone. */
import { describe, expect, it } from 'vitest';
import { none, pick, V } from './helpers.ts';
import { canPick } from './helpers-a09g1.ts';
import { counterGame } from './helpers-op14g4.ts';
import { damageWith } from './triggers.ts';

const ID = 'OP05-018';
const RA5 = 'OP05-012'; // 5000
const RA6 = 'OP12-083'; // 6000
const RA4 = 'EB05-041'; // 4000
const LEADER = 'ST01-001';
const names = (g: ReturnType<typeof counterGame>) => g.zone('p1', 'characters').map((c) => c.card);

describe('OP05-018 Emporio Energy Hormone', () => {
  it('[Counter]: +3000 power this battle to a Leader or Character, then plays a {Revolutionary Army} Character of 5000 or less from hand', () => {
    const g = counterGame(ID, { leader: LEADER, hand: [ID, RA5, RA6, V.c3] });
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(canPick(g, g.find('p1', 'hand', RA5))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', RA6))).toBe(false); // over 5000
    expect(canPick(g, g.find('p1', 'hand', V.c3))).toBe(false); // wrong type
    pick(g, [g.find('p1', 'hand', RA5)]);
    expect(names(g)).toEqual([RA5]);
  });

  it('"Then" is not "If you do": a Character is played even when no power target was chosen', () => {
    const g = counterGame(ID, { leader: LEADER, hand: [ID, RA4] });
    none(g);
    pick(g, [g.find('p1', 'hand', RA4)]);
    expect(names(g)).toEqual([RA4]);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the play is "up to 1": may play nothing and keep the +3000', () => {
    const g = counterGame(ID, { leader: LEADER, hand: [ID, RA4] });
    pick(g, [g.leader('p1')]);
    none(g);
    expect(names(g)).toEqual([]);
    expect(g.power(g.leader('p1'))).toBe(8000);
  });

  it('[Trigger]: plays a {Revolutionary Army} Character of 5000 or less from hand', () => {
    const g = damageWith(ID, { hand: [RA5, RA6] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p1', 'hand', RA6))).toBe(false);
    pick(g, [g.find('p1', 'hand', RA5)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([RA5]);
  });

  it('[Trigger]: with no qualifying card in hand nothing is played', () => {
    const g = damageWith(ID, { hand: [V.c3] });
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });
});
