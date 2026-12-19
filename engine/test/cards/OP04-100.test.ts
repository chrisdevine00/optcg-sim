/** OP04-100 Capone"Gang"Bege: [Trigger] up to 1 of your opponent's Leader or Character cards cannot attack during this turn. */
import { describe, expect, it } from 'vitest';
import { none, pick, V } from './helpers.ts';
import { trigGame } from './helpers-a10g4.ts';

const ID = 'OP04-100';
const start = () => {
  const g = trigGame(ID, {}, [V.c6]);
  g.act({ type: 'trigger', activate: true });
  return g;
};
const canAttackWith = (g: ReturnType<typeof start>, id: string) =>
  g.legal().some((a) => a.type === 'attack' && a.attacker === id);

describe('OP04-100 Capone"Gang"Bege', () => {
  it('[Trigger]: the chosen Character cannot attack this turn', () => {
    const g = start();
    const c6 = g.find('p2', 'characters', V.c6);
    pick(g, [c6]);
    expect(canAttackWith(g, c6)).toBe(false);
  });

  it('the opponent Leader can be chosen too', () => {
    const g = start();
    pick(g, [g.leader('p2')]);
    expect(canAttackWith(g, g.leader('p2'))).toBe(false);
    expect(canAttackWith(g, g.find('p2', 'characters', V.c6))).toBe(true);
  });

  it('"up to 1": choosing nothing restricts nothing', () => {
    const g = start();
    none(g);
    expect(canAttackWith(g, g.find('p2', 'characters', V.c6))).toBe(true);
    expect(canAttackWith(g, g.leader('p2'))).toBe(true);
  });

  it('declining the [Trigger]: the card goes to the hand and nothing is restricted', () => {
    const g = trigGame(ID, {}, [V.c6]);
    g.act({ type: 'trigger', activate: false });
    expect(canAttackWith(g, g.find('p2', 'characters', V.c6))).toBe(true);
  });
});
