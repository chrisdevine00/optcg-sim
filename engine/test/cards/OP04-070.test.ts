/** OP04-070 Mr.3(Galdino). */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, don, expectDecision, passBlock, pick, V } from './helpers.ts';
import { oppAttack, WS_LEADER } from './helpers-op04g3.ts';

const ID = 'OP04-070';
const attacked = (p2chars: string[] = [V.c7, V.c6]) =>
  oppAttack({ leader: WS_LEADER, characters: [ID], costArea: { active: 3, rested: 0 } }, p2chars);

describe('OP04-070 Mr.3(Galdino)', () => {
  it("[On Your Opponent's Attack] [Once Per Turn] DON!! −1: gives up to 1 of your opponent's Characters −1000 power during this turn", () => {
    const g = attacked();
    expectDecision(g, 'optional', 'p1');
    accept(g);
    pick(g, [g.find('p2', 'characters', V.c7)]);
    expect(g.power(g.find('p2', 'characters', V.c7))).toBe(8000);
    expect(g.power(g.find('p2', 'characters', V.c6))).toBe(8000);
    expect(don(g, 'p1')).toMatchObject({ active: 2, deck: 8 });
  });

  it('may choose any opponent Character, not only the attacker; the effect lasts the turn', () => {
    const g = attacked();
    accept(g);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    passBlock(g);
    while (dec(g)?.kind === 'counter') g.act({ type: 'endCounter' });
    while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    expect(g.power(g.find('p2', 'characters', V.c6))).toBe(7000);
  });

  it('declining pays no DON!! and lowers nothing', () => {
    const g = attacked();
    decline(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, deck: 7 });
    expect(g.power(g.find('p2', 'characters', V.c7))).toBe(9000);
  });

  it('only opponent Characters: your own cannot be chosen and the opposing Leader is not a candidate', () => {
    const g = attacked();
    accept(g);
    const pickable = g
      .legal()
      .flatMap((a) => (a.type === 'pick' && typeof a.choice === 'string' ? [a.choice] : []));
    expect(pickable).not.toContain(g.leader('p2'));
    expect(pickable).not.toContain(g.find('p1', 'characters', ID));
  });

  it('[Once Per Turn]: a second attack in the same turn does not offer it again', () => {
    const g = attacked();
    accept(g);
    pick(g, [g.find('p2', 'characters', V.c7)]);
    passBlock(g);
    while (dec(g)?.kind === 'counter') g.act({ type: 'endCounter' });
    while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c6), target: g.leader('p1') });
    expect(dec(g)?.kind).toBe('block');
  });
});
