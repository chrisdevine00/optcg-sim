/** OP04-063 Franky. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, don, expectDecision, passBlock, pick, V } from './helpers.ts';
import { AKP_LEADER, oppAttack, WS_LEADER } from './helpers-op04g3.ts';

const ID = 'OP04-063';
const attacked = (leader: string = WS_LEADER, p2chars?: string[]) =>
  oppAttack({ leader, characters: [ID, V.c1], costArea: { active: 3, rested: 0 } }, p2chars);

describe('OP04-063 Franky', () => {
  it("[On Your Opponent's Attack] [Once Per Turn] DON!! −1: with a {Water Seven} Leader, your Leader gains +1000 power during this battle", () => {
    const g = attacked();
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(don(g, 'p1')).toMatchObject({ active: 2, deck: 8 });
  });

  it('may give the +1000 to a Character instead', () => {
    const g = attacked();
    accept(g);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(4000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the boost ends with the battle', () => {
    const g = attacked();
    accept(g);
    pick(g, [g.leader('p1')]);
    passBlock(g);
    while (dec(g)?.kind === 'counter') g.act({ type: 'endCounter' });
    while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    expectDecision(g, 'main', 'p2');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('declining pays no DON!! and boosts nothing', () => {
    const g = attacked();
    decline(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, deck: 7 });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('with a Leader that is not {Water Seven} the DON!! is still returned and nothing is boosted', () => {
    const g = attacked(AKP_LEADER);
    accept(g);
    expect(don(g, 'p1')).toMatchObject({ active: 2, deck: 8 });
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(dec(g)?.kind).toBe('block');
  });

  it('[Once Per Turn]: a second attack in the same turn does not offer it again', () => {
    const g = attacked(WS_LEADER, [V.c7, V.c6]);
    accept(g);
    pick(g, [g.leader('p1')]);
    passBlock(g);
    while (dec(g)?.kind === 'counter') g.act({ type: 'endCounter' });
    while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c6), target: g.leader('p1') });
    expect(dec(g)?.kind).toBe('block');
  });
});
