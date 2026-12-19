/** OP06-118 Roronoa Zoro. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, don, expectDecision } from './helpers.ts';
import { activate, attackLeader, finishBattle, mk, offeredAb } from './helpers-op06g4.ts';

const ID = 'OP06-118';
const start = (extra: Partial<Parameters<typeof mk>[0]> = {}) => mk({ characters: [ID], ...extra });
const zoro = (g: ReturnType<typeof mk>) => g.find('p1', 'characters', ID);

describe('OP06-118 Roronoa Zoro', () => {
  it('[When Attacking] pay 1 DON!!: sets this Character as active', () => {
    const g = start();
    attackLeader(g, zoro(g));
    accept(g);
    expect(g.card(zoro(g)).rested).toBe(false);
    expect(don(g, 'p1').rested).toBe(1);
  });
  it('the cost is optional: declined, Zoro stays rested and no DON!! is rested', () => {
    const g = start();
    attackLeader(g, zoro(g));
    decline(g);
    expect(g.card(zoro(g)).rested).toBe(true);
    expect(don(g, 'p1').rested).toBe(0);
  });
  it('[Activate: Main] pay 2 DON!!: sets this Character as active', () => {
    const g = start({ characters: [{ card: ID, rested: true }] });
    activate(g, zoro(g), 'activate');
    expect(g.card(zoro(g)).rested).toBe(false);
    expect(don(g, 'p1').rested).toBe(2);
  });
  it('each ability is once per turn: the [Activate: Main] is not offered a second time', () => {
    const g = start({ characters: [{ card: ID, rested: true }] });
    activate(g, zoro(g), 'activate');
    attackLeader(g, zoro(g));
    decline(g);
    finishBattle(g);
    expect(g.card(zoro(g)).rested).toBe(true);
    expect(offeredAb(g, zoro(g), 'activate')).toBe(false);
  });
  it('declined [When Attacking] may still be used on a second attack (Q&A OP06 Q55)', () => {
    const g = start();
    attackLeader(g, zoro(g));
    decline(g);
    finishBattle(g);
    activate(g, zoro(g), 'activate'); // set active again with the Activate: Main
    attackLeader(g, zoro(g));
    expect(dec(g)?.kind).toBe('optional'); // the [When Attacking] is offered again
    accept(g);
    expect(g.card(zoro(g)).rested).toBe(false);
  });
  it('a used [When Attacking] is not offered again in the same turn', () => {
    const g = start();
    attackLeader(g, zoro(g));
    accept(g);
    finishBattle(g);
    attackLeader(g, zoro(g));
    expectDecision(g, 'block');
  });
  it('on the turn it is played it cannot attack even after being set active', () => {
    const g = start({ characters: [{ card: ID, rested: true, playedThisTurn: true }] });
    activate(g, zoro(g), 'activate');
    expect(g.card(zoro(g)).rested).toBe(false);
    expect(g.legal().some((a) => a.type === 'attack' && a.attacker === zoro(g))).toBe(false);
  });
  it('the DON!! costs cannot be paid without active DON!!', () => {
    const g = start({
      costArea: { active: 0, rested: 10 },
      characters: [{ card: ID, rested: true }],
    });
    expect(offeredAb(g, zoro(g), 'activate')).toBe(false);
  });
});
