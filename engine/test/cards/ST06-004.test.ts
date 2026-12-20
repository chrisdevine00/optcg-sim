/** ST06-004 Smoker. QA-ST06 Q2 and Q3. */
import { describe, expect, it } from 'vitest';
import { attack, finishBattle, mk, toZero, V } from './helpers-st0109g4.ts';
import { accept, endCounter, game, passBlock, payDon, play, PLAIN_PURPLE } from './helpers.ts';
import { koBy } from './helpers-w3s.ts';

const ID = 'ST06-004';
const KAIDO = 'OP01-094';
const smoker = (g: ReturnType<typeof mk>) => g.find('p1', 'characters', ID);
const has = (g: ReturnType<typeof mk>) => g.card(smoker(g)).keywords.includes('Double Attack');

describe('ST06-004 Smoker', () => {
  it("cannot be K.O.'d by effects", () => {
    const g = mk({ characters: [ID] });
    koBy(g, 'p1', ID, 'p2');
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    koBy(g, 'p1', ID, 'p1');
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('Q3: [OP01-094 Kaido]\'s "K.O. all" [On Play] does not K.O. it', () => {
    const g = game(
      { leader: 'ST01-001', characters: [ID, V.c2] },
      { leader: PLAIN_PURPLE, hand: [KAIDO], costArea: { active: 10, rested: 0 } },
      { turn: 4, activePlayer: 'p2' },
    );
    play(g, KAIDO);
    accept(g);
    payDon(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it("[DON!! x1] with a cost 0 Character (either player's): gains [Double Attack]", () => {
    const g = mk(
      { characters: [{ card: ID, don: 1 }], costArea: { active: 5, rested: 0 } },
      { characters: [V.c1] },
    );
    expect(has(g)).toBe(false);
    toZero(g, 'p2', V.c1);
    expect(has(g)).toBe(true);
    const h = mk({ characters: [{ card: ID, don: 1 }, V.c1], costArea: { active: 5, rested: 0 } });
    toZero(h, 'p1', V.c1);
    expect(has(h)).toBe(true);
  });

  it('needs a DON!! given: without one there is no [Double Attack]', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c1] });
    toZero(g, 'p2', V.c1);
    expect(has(g)).toBe(false);
  });

  it('Q2: loses [Double Attack] when the cost 0 Character leaves before the Damage Step (1 damage)', () => {
    const g = mk(
      { characters: [{ card: ID, don: 1 }], costArea: { active: 5, rested: 0 } },
      { characters: [V.c1] },
    );
    toZero(g, 'p2', V.c1);
    attack(g, smoker(g));
    passBlock(g);
    koBy(g, 'p2', V.c1, 'p1');
    endCounter(g);
    finishBattle(g);
    expect(g.life('p2')).toBe(2);
  });

  it('with the cost 0 Character still there the attack deals 2 damage', () => {
    const g = mk(
      { characters: [{ card: ID, don: 1 }], costArea: { active: 5, rested: 0 } },
      { characters: [V.c1] },
    );
    toZero(g, 'p2', V.c1);
    attack(g, smoker(g));
    passBlock(g);
    endCounter(g);
    finishBattle(g);
    expect(g.life('p2')).toBe(1);
  });
});
