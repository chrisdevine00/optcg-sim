/** OP06-014 Ratchet. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, hand, none, pick, trash, V } from './helpers.ts';
import { canPick } from './helpers-a09g1.ts';
import { finishBattle, p2Attacks } from './helpers-w4sb.ts';

const ID = 'OP06-014';
const FILM = 'P-015';
const FILM2 = 'ST05-012';

const start = (h: string[] = [FILM, FILM2, V.c1]) =>
  p2Attacks({ leader: 'ST01-001', characters: [ID, V.c2], hand: h });

describe('OP06-014 Ratchet', () => {
  it("[On Your Opponent's Attack]: trash any number of {FILM} cards; your Leader gains +1000 power this battle for each", () => {
    const g = start();
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', FILM), g.find('p1', 'hand', FILM2)]);
    expect(trash(g, 'p1').sort()).toEqual([FILM, FILM2].sort());
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('the whole bonus goes to ONE card, never split between Characters (QA-OP06 Q7)', () => {
    const g = start();
    pick(g, [g.find('p1', 'hand', FILM), g.find('p1', 'hand', FILM2)]);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(g.power(g.find('p1', 'characters', V.c2))).toBe(4000 + 2000);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(0);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('only {FILM} cards are offered; the bonus ends with the battle', () => {
    const g = start();
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', FILM))).toBe(true);
    pick(g, [g.find('p1', 'hand', FILM)]);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    finishBattle(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"any number" includes none: nothing is trashed and no boost is asked', () => {
    const g = start();
    none(g);
    expect(hand(g, 'p1')).toHaveLength(3);
    expect(dec(g)?.kind).toBe('block');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('with no {FILM} card in hand nothing is gained', () => {
    const g = start([V.c1]);
    if (dec(g)?.kind === 'choose') none(g);
    expect(dec(g)?.kind).toBe('block');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
