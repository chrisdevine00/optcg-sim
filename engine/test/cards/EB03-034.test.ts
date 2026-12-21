/** EB03-034 Charlotte Linlin. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  addMost,
  dec,
  decline,
  don,
  hand,
  payDon,
  pick,
  play,
  times,
  V,
} from './helpers.ts';
import { game, PLAIN_BLUE, PLAIN_PURPLE } from './helpers-op07g1.ts';
import { koBy } from './helpers-w3s.ts';

const ID = 'EB03-034';

const start = (handExtra: string[] = [V.c2, V.c3]) =>
  game(
    {
      leader: PLAIN_PURPLE,
      hand: [ID, ...handExtra],
      deck: [V.c4, V.c5, V.c6],
      costArea: { active: 7, rested: 0 },
      donDeck: 3,
    },
    { leader: PLAIN_BLUE },
  );

describe('EB03-034 Charlotte Linlin', () => {
  it('[On Play] draws 1, places 1 card from your hand on top of your deck, then adds 1 active DON!!', () => {
    const g = start();
    play(g, ID);
    expect(hand(g, 'p1')).toHaveLength(3); // V.c2, V.c3 and the drawn V.c4
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c2);
    expect(hand(g, 'p1')).toEqual([V.c3, V.c4]);
    addMost(g);
    expect(don(g, 'p1').deck).toBe(2);
    expect(don(g, 'p1').active).toBe(1); // 7 paid, 1 added active
  });

  it('the card just drawn may be the one placed back (mandatory, exactly 1)', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p1', 'hand', V.c4)]);
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c4);
    expect(hand(g, 'p1')).toEqual([V.c2, V.c3]);
  });

  it('"up to 1" DON!!: the count may be 0', () => {
    const g = start();
    play(g, ID);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    const d = dec(g)!;
    g.act({ type: 'pick', choice: { option: d.options!.at(-1)!.id } });
    expect(don(g, 'p1').deck).toBe(3);
  });

  it('[On K.O.] DON!! −1: adds up to 1 card from the top of your deck to the top of your Life', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        characters: [ID],
        deck: [V.c4, V.c5],
        costArea: { active: 3, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    const life = g.zone('p1', 'life').length;
    koBy(g, 'p1', ID, 'p2');
    accept(g);
    payDon(g);
    accept(g); // "add the top card of your deck to your Life?": the single candidate is a yes/no
    expect(g.zone('p1', 'life')).toHaveLength(life + 1);
    expect(g.zone('p1', 'life')[0]!.card).toBe(V.c4);
    expect(don(g, 'p1').deck).toBe(8);
  });

  it('[On K.O.] declined: no DON!! returned and no Life added', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        characters: [ID],
        deck: times(3, V.c4),
        costArea: { active: 3, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    const life = g.zone('p1', 'life').length;
    koBy(g, 'p1', ID, 'p2');
    decline(g);
    expect(g.zone('p1', 'life')).toHaveLength(life);
  });
});
