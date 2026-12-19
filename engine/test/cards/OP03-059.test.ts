/** OP03-059 Kaku. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, don, expectDecision, payDon } from './helpers.ts';
import { attack, ca, finishBattle, mk, RED_LEADER } from './helpers-op03g3.ts';

const ID = 'OP03-059';
const TRIGGER_CARD = 'OP02-068'; // has a [Trigger]
const start = (active = 3, life: string[] = []) =>
  mk({ leader: RED_LEADER, characters: [ID], costArea: ca(active) }, life.length ? { life } : {});
const kaku = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('OP03-059 Kaku', () => {
  it('[When Attacking] DON!! -1: gains [Banish] during this battle', () => {
    const g = start();
    attack(g, kaku(g));
    expectDecision(g, 'optional', 'p1');
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(8);
    expect(g.card(kaku(g)).keywords).toContain('Banish');
    finishBattle(g);
    expect(g.card(kaku(g)).keywords).not.toContain('Banish'); // only during this battle
  });

  it('with [Banish] a hit trashes the Life card without its [Trigger]', () => {
    const g = start(3, [TRIGGER_CARD, 'OP02-060', 'OP02-060']);
    attack(g, kaku(g));
    accept(g);
    payDon(g);
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    expect(dec(g)?.kind).not.toBe('trigger');
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([TRIGGER_CARD]);
    expect(g.life('p2')).toBe(2);
  });

  it('declining the DON!! -1 returns no DON!! and Kaku has no [Banish]', () => {
    const g = start();
    attack(g, kaku(g));
    decline(g);
    expect(don(g, 'p1').deck).toBe(7);
    expect(g.card(kaku(g)).keywords).not.toContain('Banish');
    finishBattle(g);
  });

  it('with no DON!! on your field the cost cannot be paid and nothing is asked', () => {
    const g = start(0);
    attack(g, kaku(g));
    expect(dec(g)?.kind).not.toBe('optional');
    expect(g.card(kaku(g)).keywords).not.toContain('Banish');
  });
});
