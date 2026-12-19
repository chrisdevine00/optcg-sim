/** OP07-063 Capote. */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, expectDecision, payDon, pick, play } from './helpers.ts';
import { canPick, FOXY_L, mk, V } from './helpers-op07g3.ts';

const ID = 'OP07-063';
const start = (leader?: string) =>
  mk(
    {
      ...(leader ? { leader } : { leader: FOXY_L }),
      hand: [ID],
      costArea: { active: 5, rested: 0 },
    },
    { characters: [V.c5, V.c6, V.c7] },
  );
const canAttack = (g: ReturnType<typeof start>, c: string) =>
  g.legal().some((a) => a.type === 'attack' && a.attacker === g.find('p2', 'characters', c));

describe('OP07-063 Capote', () => {
  it("[On Play] DON!! -1: with a {Foxy Pirates} Leader, up to 1 opponent Character with a cost of 6 or less cannot attack until the end of the opponent's next turn", () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(don(g, 'p1').deck).toBe(6);
    g.act({ type: 'endTurn' });
    expect(canAttack(g, V.c6)).toBe(false);
    expect(canAttack(g, V.c5)).toBe(true);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(canAttack(g, V.c6)).toBe(true);
  });

  it('may be declined', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(don(g, 'p1').deck).toBe(5);
    expectDecision(g, 'main', 'p1');
  });

  it('with another Leader the DON!! is returned but no Character is restricted', () => {
    const g = start('ST03-001');
    play(g, ID);
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(6);
    expectDecision(g, 'main', 'p1');
    g.act({ type: 'endTurn' });
    expect(canAttack(g, V.c6)).toBe(true);
  });

  it('"up to 1": may choose nothing after the cost', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    g.act({ type: 'done' });
    g.act({ type: 'endTurn' });
    expect(canAttack(g, V.c6)).toBe(true);
  });
});
