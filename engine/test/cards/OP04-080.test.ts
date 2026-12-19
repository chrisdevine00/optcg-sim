/** OP04-080 Gyats. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, V } from './helpers.ts';
import {
  canAttack,
  canPick,
  DRESS2,
  DRESS3,
  mk,
  NON_DRESS,
  OTHER_LEADER,
} from './helpers-op04g4.ts';

const ID = 'OP04-080';
const start = () =>
  mk(
    { leader: OTHER_LEADER, hand: [ID], characters: [DRESS3, NON_DRESS] },
    { characters: [{ card: V.c3, rested: false }] },
  );
const target = (g: ReturnType<typeof start>) => g.find('p2', 'characters', V.c3);

describe('OP04-080 Gyats', () => {
  it('[On Play] a {Dressrosa} Character can also attack active Characters this turn', () => {
    const g = start();
    expect(canAttack(g, g.find('p1', 'characters', DRESS3), target(g))).toBe(false);
    play(g, ID);
    pick(g, [g.find('p1', 'characters', DRESS3)]);
    expect(canAttack(g, g.find('p1', 'characters', DRESS3), target(g))).toBe(true);
  });

  it('only {Dressrosa} Characters can be chosen', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', DRESS3))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', NON_DRESS))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(true); // Gyats is {Dressrosa} too
    pick(g, [g.find('p1', 'characters', DRESS3)]);
  });

  it('a Character that was not chosen still cannot attack an active Character', () => {
    const g = mk(
      { leader: OTHER_LEADER, hand: [ID], characters: [DRESS3, DRESS2] },
      { characters: [V.c3] },
    );
    play(g, ID);
    pick(g, [g.find('p1', 'characters', DRESS3)]);
    expect(canAttack(g, g.find('p1', 'characters', DRESS2), g.find('p2', 'characters', V.c3))).toBe(
      false,
    );
  });

  it('"up to 1": choosing nobody grants nothing', () => {
    const g = start();
    play(g, ID);
    none(g);
    expectDecision(g, 'main', 'p1');
    expect(canAttack(g, g.find('p1', 'characters', DRESS3), target(g))).toBe(false);
  });

  it('with no {Dressrosa} Character to choose but Gyats himself, the effect is harmless', () => {
    const g = mk(
      { leader: OTHER_LEADER, hand: [ID], characters: [NON_DRESS] },
      { characters: [V.c3] },
    );
    play(g, ID);
    none(g);
    expect(
      canAttack(g, g.find('p1', 'characters', NON_DRESS), g.find('p2', 'characters', V.c3)),
    ).toBe(false);
  });
});
