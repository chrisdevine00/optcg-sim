/** ST02-009 Trafalgar Law. */
import { describe, expect, it } from 'vitest';
import { dec, game, none, pick, play, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';
import { canPick } from './helpers-w3s.ts';

const ID = 'ST02-009';
const SN = 'OP02-043'; // {Supernovas}, cost 4
const SN6 = 'OP14-007'; // {Supernovas}, cost 6
const HP = 'OP01-045'; // {Heart Pirates}, cost 4
type C = { card: string; rested?: boolean };
const start = (chars: C[]) =>
  game(
    { leader: PLAIN_PURPLE, hand: [ID], characters: chars, costArea: { active: 9, rested: 0 } },
    { leader: PLAIN_BLUE },
  );

describe('ST02-009 Trafalgar Law', () => {
  it('[On Play]: sets a rested {Supernovas} Character with cost 5 or less as active', () => {
    const g = start([
      { card: SN, rested: true },
      { card: V.c3, rested: true },
    ]);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', SN))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false); // wrong type
    pick(g, [g.find('p1', 'characters', SN)]);
    expect(g.card(g.find('p1', 'characters', SN)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', V.c3)).rested).toBe(true);
  });

  it('{Heart Pirates} counts too, and a cost over 5 does not', () => {
    const g = start([
      { card: HP, rested: true },
      { card: SN6, rested: true },
    ]);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', HP))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', SN6))).toBe(false);
  });

  it('only rested Characters: an active one is not a candidate', () => {
    const g = start([{ card: SN }]);
    play(g, ID);
    expect(dec(g)?.kind).not.toBe('choose');
  });

  it('Q24: a Character that already attacked, once set active, can attack again', () => {
    const g = start([{ card: SN, rested: true }]);
    play(g, ID);
    pick(g, [g.find('p1', 'characters', SN)]);
    expect(
      g.isLegal({
        type: 'attack',
        attacker: g.find('p1', 'characters', SN),
        target: g.leader('p2'),
        player: 'p1',
      }),
    ).toBe(true);
  });

  it('Q25: the Leader cannot be chosen', () => {
    const g = start([{ card: SN, rested: true }]);
    play(g, ID);
    expect(canPick(g, g.leader('p1'))).toBe(false);
  });

  it('"up to 1": may set nothing; with no candidate nothing is asked', () => {
    const g = start([{ card: SN, rested: true }]);
    play(g, ID);
    none(g);
    expect(g.card(g.find('p1', 'characters', SN)).rested).toBe(true);
    const h = start([{ card: V.c3, rested: true }]);
    play(h, ID);
    expect(dec(h)?.kind).not.toBe('choose');
  });
});
