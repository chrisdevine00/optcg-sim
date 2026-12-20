/** ST06-016 White Out. QA-ST06 Q7. */
import { describe, expect, it } from 'vitest';
import {
  acceptTrigger,
  canPick,
  counterGame,
  finishCounter,
  trigGame,
  V,
} from './helpers-st0109g4.ts';
import { dec, endCounter, game, hand, none, passBlock, pick, PLAIN_BLUE } from './helpers.ts';
import { koBy } from './helpers-w3s.ts';
import { withKeywords } from '../../src/testing.ts';

const ID = 'ST06-016';
const BRULEE = 'ST07-007';
const chars = (g: ReturnType<typeof trigGame>) => g.zone('p1', 'characters').map((c) => c.card);

describe('ST06-016 White Out', () => {
  it('[Counter] +2000 power to your Leader or a Character during this battle', () => {
    const g = counterGame(ID, { characters: [V.c2] });
    expect(canPick(g, g.leader('p1'))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(true);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
    finishCounter(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Counter] "up to 1": may boost nobody', () => {
    const g = counterGame(ID);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it("[Trigger] draws 1 card and none of your Characters can be K.O.'d this turn", () => {
    const g = trigGame(ID, { characters: [V.c2, V.c3], deck: [V.c4, V.c5] });
    acceptTrigger(g);
    expect(hand(g, 'p1')).toEqual([V.c4]);
    koBy(g, 'p1', V.c2, 'p2');
    koBy(g, 'p1', V.c3, 'p1');
    expect(chars(g)).toEqual([V.c2, V.c3]);
  });

  it('Q7: a Character played afterwards in the same turn is not protected', () => {
    const g = game(
      { leader: 'ST04-001', life: [ID, BRULEE, V.c1], characters: [V.c2], deck: [V.c4, V.c5] },
      { leader: PLAIN_BLUE, characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.state = withKeywords(g.state, V.c7, ['Double Attack']);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    passBlock(g);
    endCounter(g);
    acceptTrigger(g); // White Out
    expect(dec(g)?.kind).toBe('trigger');
    acceptTrigger(g); // Brulee: play this card
    expect(chars(g)).toEqual([V.c2, BRULEE]);
    koBy(g, 'p1', BRULEE, 'p2');
    expect(chars(g)).toEqual([V.c2]); // Brulee was K.O.'d
    koBy(g, 'p1', V.c2, 'p2');
    expect(chars(g)).toEqual([V.c2]); // the Character on the field at the time is protected
  });
});
