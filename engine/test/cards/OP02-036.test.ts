/** OP02-036 Nami. */
import { describe, expect, it } from 'vitest';
import { accept, BLUE, decline, don, hand, none, payDon, play, V } from './helpers.ts';
import { attackLeader, candidates, choose, finishOrder, kind, mk, RED } from './helpers-op08g2.ts';

const ID = 'OP02-036';
const FILM = 'OP02-034'; // Chopper, {FILM}
const FILM2 = 'OP02-028'; // {FILM} vanilla

describe('OP02-036 Nami', () => {
  it('[On Play] rest 1 DON!!: looks at 3, takes a {FILM} card other than [Nami], the rest go to the bottom', () => {
    const g = mk(RED, { hand: [ID], deck: [BLUE, FILM, ID, V.c1, FILM2] });
    play(g, ID);
    accept(g);
    payDon(g);
    expect(candidates(g)).toEqual([g.find('p1', 'deck', FILM)]); // [Nami] excluded, 4th and 5th not seen
    choose(g, g.find('p1', 'deck', FILM));
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([FILM]);
    expect(don(g, 'p1')).toMatchObject({ active: 6, rested: 4 });
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c1);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-2)
        .map((c) => c.card)
        .sort(),
    ).toEqual([BLUE, ID].sort());
  });

  it('the 3rd card can be taken, the 4th cannot', () => {
    const g = mk(RED, { hand: [ID], deck: [BLUE, BLUE, FILM, FILM2] });
    play(g, ID);
    accept(g);
    payDon(g);
    expect(candidates(g)).toEqual([g.find('p1', 'deck', FILM)]);
  });

  it('"up to 1": may add nothing', () => {
    const g = mk(RED, { hand: [ID], deck: [FILM, BLUE, BLUE, BLUE] });
    play(g, ID);
    accept(g);
    payDon(g);
    none(g);
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('declining the optional cost looks at nothing', () => {
    const g = mk(RED, { hand: [ID], deck: [FILM, BLUE, BLUE] });
    play(g, ID);
    decline(g);
    expect(kind(g)).toBe('main');
    expect(hand(g, 'p1')).toEqual([]);
    expect(don(g, 'p1')).toMatchObject({ active: 7, rested: 3 });
  });

  it('[When Attacking] works the same way', () => {
    const g = mk(RED, { characters: [ID], deck: [BLUE, FILM, BLUE, BLUE] });
    attackLeader(g, g.find('p1', 'characters', ID));
    accept(g);
    payDon(g);
    choose(g, g.find('p1', 'deck', FILM));
    finishOrder(g);
    expect(hand(g, 'p1')).toEqual([FILM]);
  });
});
