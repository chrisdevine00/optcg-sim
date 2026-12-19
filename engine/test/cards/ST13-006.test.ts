/** ST13-006 Curly.Dadan (Character, cost 5, [Blocker]). */
import { describe, expect, it } from 'vitest';
import { canPick, dec, idsOf, mk, none, pick, play, V } from './helpers-a09g4.ts';

const ID = 'ST13-006';
const SABO2 = 'ST13-007';
const ACE2 = 'ST13-010';
const LUFFY2 = 'ST13-014';
const SABO5 = 'OP09-027'; // [Sabo], cost 5
const LUFFY3 = 'ST08-011'; // [Monkey.D.Luffy], cost 3
const start = (hand: string[]) => mk({ hand: [ID, ...hand] });
/** Answer the three "up to 1" questions with the first card named for each, in order. */
const answer = (g: ReturnType<typeof start>, picks: (string | null)[]) => {
  for (const p of picks) {
    if (p === null) none(g);
    else pick(g, [g.find('p1', 'hand', p)]);
  }
};

describe('ST13-006 Curly.Dadan [On Play]', () => {
  it('plays up to 1 each of [Sabo], [Portgas.D.Ace] and [Monkey.D.Luffy] with a cost of 2 from your hand', () => {
    const g = start([SABO2, ACE2, LUFFY2, V.c1]);
    play(g, ID);
    answer(g, [SABO2, ACE2, LUFFY2]);
    expect(idsOf(g, 'p1', 'characters').sort()).toEqual([ID, SABO2, ACE2, LUFFY2].sort());
    expect(idsOf(g, 'p1', 'hand')).toEqual([V.c1]);
    expect(dec(g)?.kind).toBe('main');
    expect(g.eventsOfType('Anomaly')).toHaveLength(0);
  });

  it('"up to 1 each": only one copy of a name is played, though two are in hand', () => {
    const g = start([SABO2, SABO2]);
    play(g, ID);
    answer(g, [SABO2, null, null]);
    expect(idsOf(g, 'p1', 'characters').filter((c) => c === SABO2)).toHaveLength(1);
    expect(idsOf(g, 'p1', 'hand')).toEqual([SABO2]);
  });

  it('each play may be skipped: with none chosen only Curly.Dadan is on the field', () => {
    const g = start([SABO2, ACE2, LUFFY2]);
    play(g, ID);
    answer(g, [null, null, null]);
    expect(idsOf(g, 'p1', 'characters')).toEqual([ID]);
    expect(idsOf(g, 'p1', 'hand').sort()).toEqual([SABO2, ACE2, LUFFY2].sort());
  });

  it('the cost must be exactly 2: a cost-5 [Sabo] and a cost-3 [Monkey.D.Luffy] are not offered', () => {
    const g = start([SABO5, LUFFY3, SABO2]);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'hand', SABO2))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', SABO5))).toBe(false);
    pick(g, [g.find('p1', 'hand', SABO2)]);
    // Next question (Ace): nothing qualifies in hand for it, Luffy cost 3 is not offered.
    if (dec(g)?.kind === 'choose') {
      expect(canPick(g, g.find('p1', 'hand', LUFFY3))).toBe(false);
      none(g);
    }
    while (dec(g)?.kind === 'choose') {
      expect(canPick(g, g.find('p1', 'hand', LUFFY3))).toBe(false);
      none(g);
    }
    expect(idsOf(g, 'p1', 'characters').sort()).toEqual([ID, SABO2].sort());
  });

  it('with none of the three names in hand nothing is played', () => {
    const g = start([V.c1, V.c2]);
    play(g, ID);
    while (dec(g)?.kind === 'choose') none(g);
    expect(idsOf(g, 'p1', 'characters')).toEqual([ID]);
    expect(g.eventsOfType('Anomaly')).toHaveLength(0);
  });

  it('is a [Blocker]', () => {
    const g = start([]);
    play(g, ID);
    while (dec(g)?.kind === 'choose') none(g);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });
});
