/** OP05-047 Basil Hawkins ([Blocker]; [On Block]). */
import { describe, expect, it } from 'vitest';
import { at, BLUE, endCounter, game, hand, passBlock, PLAIN_BLUE, V } from './helpers-op05g2.ts';

const ID = 'OP05-047';

describe('OP05-047 Basil Hawkins', () => {
  /** p2 attacks p1's Leader with a 5000 Character; p1 has `n` cards in hand and 3 in the deck. */
  const attack = (n: number) => {
    const g = game(
      {
        leader: PLAIN_BLUE,
        characters: [ID],
        hand: Array.from({ length: n }, () => BLUE),
        deck: [V.c1, V.c2, V.c3],
      },
      { leader: PLAIN_BLUE, characters: [V.c3] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c3), target: g.leader('p1') });
    return g;
  };
  const block = (g: ReturnType<typeof attack>) =>
    g.act({ type: 'block', blocker: at(g, 'p1', 'characters', ID) });
  const power = (g: ReturnType<typeof attack>) => g.power(at(g, 'p1', 'characters', ID));

  it('has [Blocker] (printed)', () => {
    const g = attack(0);
    expect(g.card(at(g, 'p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[On Block]: with 3 or less cards in hand, draws 1 and gains +1000 power during this battle', () => {
    const g = attack(3);
    block(g);
    expect(hand(g, 'p1')).toHaveLength(4);
    expect(power(g)).toBe(6000);
    endCounter(g);
    expect(power(g)).toBe(5000); // the battle is over
  });

  it('boundary: 0 cards in hand also qualifies', () => {
    const g = attack(0);
    block(g);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(power(g)).toBe(6000);
  });

  it('Q21: with 4 or more cards in hand there is no draw and no +1000 (the power is inside the condition)', () => {
    const g = attack(4);
    block(g);
    expect(hand(g, 'p1')).toHaveLength(4);
    expect(power(g)).toBe(5000);
  });

  it('Q22: the hand is read when [On Block] resolves; losing cards to Counters in the Counter Step does not enable it', () => {
    const g = attack(4);
    block(g);
    g.act({
      type: 'counter',
      card: g.find('p1', 'hand', BLUE),
      target: at(g, 'p1', 'characters', ID),
    });
    expect(hand(g, 'p1')).toHaveLength(3); // 4 -> 3 in the Counter Step
    expect(power(g)).toBe(6000); // only the Counter's +1000: no draw and no +1000 from [On Block]
    g.act({ type: 'endCounter' });
    expect(hand(g, 'p1')).toHaveLength(3);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
  });

  it('must not fire when Hawkins does not block', () => {
    const g = attack(2);
    passBlock(g);
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(power(g)).toBe(5000);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
  });
});
