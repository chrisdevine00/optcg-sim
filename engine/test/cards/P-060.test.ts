/** P-060 Tot Musica. QA-PROMO Q29. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  don,
  dec,
  expectDecision,
  game,
  payDon,
  pick,
  play,
  PLAIN_BLUE,
} from './helpers.ts';

const ID = 'P-060';
const UTA = 'OP06-001';
const UTA_CHAR = 'OP09-002'; // [Uta], cost 1
const start = (
  p1: Partial<Parameters<typeof game>[0]> = {},
  oppDon: { active: number; rested: number } = { active: 5, rested: 0 },
) =>
  game(
    { leader: UTA, hand: [ID], costArea: { active: 10, rested: 0 }, ...p1 },
    { leader: PLAIN_BLUE, costArea: oppDon },
  );

describe('P-060 Tot Musica', () => {
  it("[Main] rest your [Uta] Leader: rest up to 2 of your opponent's DON!! cards", () => {
    const g = start();
    play(g, ID);
    accept(g);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    payDon(g);
    expect(don(g, 'p2')).toMatchObject({ active: 3, rested: 2 });
  });

  it('QA-PROMO Q29: the [Uta] may be a Character instead of the Leader', () => {
    const g = start({ characters: [UTA_CHAR] });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'characters', UTA_CHAR)]);
    expect(g.card(g.find('p1', 'characters', UTA_CHAR)).rested).toBe(true);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    payDon(g);
    expect(don(g, 'p2')).toMatchObject({ active: 3, rested: 2 });
  });

  it('"You may": declining pays nothing and rests nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(don(g, 'p2')).toMatchObject({ active: 5, rested: 0 });
  });

  it('"up to 2": only the active DON!! can be rested (1 active: 1 rested)', () => {
    const g = start({}, { active: 1, rested: 3 });
    play(g, ID);
    accept(g);
    payDon(g);
    expect(don(g, 'p2')).toMatchObject({ active: 0, rested: 4 });
  });

  it('DON!! given to their cards are not chosen (R13)', () => {
    const g = game(
      { leader: UTA, hand: [ID], costArea: { active: 10, rested: 0 } },
      { leader: { card: PLAIN_BLUE, don: 2 }, costArea: { active: 3, rested: 0 } },
    );
    play(g, ID);
    accept(g);
    payDon(g);
    expect(don(g, 'p2')).toMatchObject({ active: 1, rested: 2 });
    expect(g.card(g.leader('p2')).don).toBe(2);
  });

  it('must not be payable without an active [Uta] card', () => {
    for (const leader of [PLAIN_BLUE, { card: UTA, rested: true }]) {
      const g = start({ leader });
      play(g, ID);
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      g.act({ type: 'optional', accept: false });
      expect(don(g, 'p2')).toMatchObject({ active: 5, rested: 0 });
    }
  });
});
