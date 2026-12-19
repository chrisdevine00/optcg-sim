/** OP04-119 Donquixote Rosinante. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  at,
  canPick,
  dec,
  decline,
  don,
  expectDecision,
  GREEN4,
  GREEN5,
  koByEffect,
  mk,
  opp,
  payDon,
  oppAttacks,
  pick,
  play,
  raiseCost,
  trash,
  V,
} from './helpers-op04g2.ts';

const ID = 'OP04-119';
const KL = 'OP08-119'; // Kaido & Linlin: [When Attacking] DON!! -10: K.O. all Characters other than this Character.

describe('OP04-119 Donquixote Rosinante', () => {
  const played = (hand: string[] = [GREEN5, V.c5, GREEN4]) => mk({ hand: [ID, ...hand] });

  it('[On Play] you may rest this Character: plays a green Character with a cost of 5 from your hand', () => {
    const g = played();
    play(g, ID);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(g.card(at(g, 'p1', 'characters', ID)).rested).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', GREEN5))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c5))).toBe(false); // purple
    expect(canPick(g, g.find('p1', 'hand', GREEN4))).toBe(false); // cost 4
    pick(g, [g.find('p1', 'hand', GREEN5)]);
    expect(g.card(at(g, 'p1', 'characters', GREEN5)).rested).toBe(false);
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 8 });
  });

  it('may be declined: Rosinante stays active and nothing is played', () => {
    const g = played();
    play(g, ID);
    decline(g);
    expect(g.card(at(g, 'p1', 'characters', ID)).rested).toBe(false);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  it('"up to 1": nothing needs to be played', () => {
    const g = played();
    play(g, ID);
    accept(g);
    g.act({ type: 'done' });
    expect(g.zone('p1', 'characters')).toHaveLength(1);
    expect(g.card(at(g, 'p1', 'characters', ID)).rested).toBe(true);
  });

  const protectedBoard = (rosinanteRested: boolean) =>
    mk(
      {
        characters: [
          { card: ID, rested: rosinanteRested },
          GREEN5,
          GREEN4,
          { card: V.c5, rested: true },
        ],
      },
      {},
      opp,
    );

  it("[Opponent's Turn] while rested: active Characters with a base cost of 5 cannot be K.O.'d by effects", () => {
    const g = protectedBoard(true);
    koByEffect(g, 'p1', GREEN5);
    expect(g.card(at(g, 'p1', 'characters', GREEN5)).zone).toBe('characters');
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('does not protect Rosinante himself, a cost 4 Character or a rested cost 5 Character', () => {
    for (const card of [ID, GREEN4, V.c5]) {
      const g = protectedBoard(true);
      koByEffect(g, 'p1', card);
      expect(trash(g, 'p1')).toEqual([card]);
    }
  });

  it('Q60 "base cost": a cost 4 Character raised to 5 is not protected; a cost 5 Character raised to 7 is', () => {
    const g = protectedBoard(true);
    raiseCost(g, at(g, 'p1', 'characters', GREEN4), 1, 4);
    koByEffect(g, 'p1', GREEN4);
    expect(trash(g, 'p1')).toEqual([GREEN4]);
    const h = protectedBoard(true);
    raiseCost(h, at(h, 'p1', 'characters', GREEN5), 2, 4);
    koByEffect(h, 'p1', GREEN5);
    expect(trash(h, 'p1')).toEqual([]);
  });

  it('must not protect while Rosinante is active', () => {
    const g = protectedBoard(false);
    koByEffect(g, 'p1', GREEN5);
    expect(trash(g, 'p1')).toEqual([GREEN5]);
  });

  it('must not protect on your own turn', () => {
    const g = mk({ characters: [{ card: ID, rested: true }, GREEN5] });
    koByEffect(g, 'p1', GREEN5);
    expect(trash(g, 'p1')).toEqual([GREEN5]);
  });

  it('Q62: when Rosinante and the protected Characters would be K.O.d by one effect together, only Rosinante is', () => {
    const g = oppAttacks(
      {
        leader: 'ST03-001',
        characters: [{ card: ID, rested: true }, GREEN5, GREEN4],
        costArea: { active: 3, rested: 0 },
      },
      [KL],
      { costArea: { active: 10, rested: 0 } },
    );
    expectDecision(g, 'optional', 'p2'); // DON!! -10
    accept(g);
    payDon(g);
    while (dec(g)?.kind === 'optional') decline(g); // Kaido & Linlin's Life / trash options
    expect(trash(g, 'p1').sort()).toEqual([GREEN4, ID].sort());
    expect(g.card(at(g, 'p1', 'characters', GREEN5)).zone).toBe('characters');
  });
});
