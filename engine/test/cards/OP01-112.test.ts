/** OP01-112 Page One. */
import { describe, expect, it } from 'vitest';
import { don, payDon, play, V } from './helpers.ts';
import { activate, dn, mk, offeredAb } from './helpers-op06g3.ts';

const ID = 'OP01-112';
const AB = 'activate-main';
const start = () =>
  mk({ characters: [ID], costArea: dn(5) }, { characters: [V.c1, { card: V.c2, rested: true }] });
const canHit = (g: ReturnType<typeof start>, id: string, target: string) =>
  g.isLegal({ type: 'attack', attacker: id, target, player: 'p1' });

describe('OP01-112 Page One', () => {
  it('without the effect it cannot attack an active Character', () => {
    const g = start();
    const me = g.find('p1', 'characters', ID);
    expect(canHit(g, me, g.find('p2', 'characters', V.c1))).toBe(false);
    expect(canHit(g, me, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canHit(g, me, g.leader('p2'))).toBe(true);
  });

  it('[Activate: Main] DON!! -1: it can attack the active Characters this turn', () => {
    const g = start();
    const me = g.find('p1', 'characters', ID);
    activate(g, me, AB);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(6);
    expect(canHit(g, me, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canHit(g, me, g.leader('p2'))).toBe(true);
  });

  it('[Once Per Turn]: it is not offered a second time', () => {
    const g = start();
    const me = g.find('p1', 'characters', ID);
    activate(g, me, AB);
    payDon(g);
    expect(offeredAb(g, me, AB)).toBe(false);
  });

  it('with no DON!! on the field the cost cannot be paid: the ability is not offered', () => {
    const g = mk({ characters: [ID], costArea: dn(0) }, { characters: [V.c1] });
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });

  it('QA-OP01 Q90: played this turn it still cannot attack (it is not [Rush])', () => {
    const g = mk({ hand: [ID], costArea: dn(10) }, { characters: [V.c1] });
    const me = play(g, ID);
    activate(g, me, AB);
    payDon(g);
    expect(canHit(g, me, g.find('p2', 'characters', V.c1))).toBe(false);
    expect(canHit(g, me, g.leader('p2'))).toBe(false);
  });
});
