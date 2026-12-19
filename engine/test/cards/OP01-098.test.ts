/** OP01-098 Kurozumi Orochi (OP-01 wave G1). */
import { describe, expect, it } from 'vitest';
import { projectEvents } from '@optcg/engine';
import { dec, game, hand, none, pick, PLAIN_BLUE, PLAIN_PURPLE, play, V } from './helpers.ts';
import { pickable } from './helpers-w3s.ts';

const ID = 'OP01-098';
const SMILE = 'OP01-116'; // Artificial Devil Fruit SMILE (Event)

const mk = (deck: string[]) =>
  game(
    { leader: PLAIN_PURPLE, hand: [ID], deck, costArea: { active: 10, rested: 0 } },
    { leader: PLAIN_BLUE },
  );
const since = (g: ReturnType<typeof mk>, n: number) => g.events.slice(n);

describe('OP01-098 Kurozumi Orochi', () => {
  it('[On Play]: offers only the [Artificial Devil Fruit SMILE] cards of the whole deck; the one taken goes to hand; the deck is shuffled', () => {
    const g = mk([V.c1, V.c2, V.c3, V.c1, SMILE, V.c2, SMILE]);
    const n = g.events.length;
    play(g, ID);
    expect(dec(g)).toMatchObject({ kind: 'choose', player: 'p1', max: 1 });
    const smiles = g
      .zone('p1', 'deck')
      .filter((c) => c.card === SMILE)
      .map((c) => c.instance);
    expect(pickable(g).sort()).toEqual(smiles.sort());
    pick(g, [smiles[0]!]);
    expect(hand(g, 'p1')).toEqual([SMILE]);
    expect(g.zone('p1', 'deck')).toHaveLength(6);
    expect(since(g, n).some((e) => e.type === 'Shuffled')).toBe(true);
  });

  it('the card is revealed to the opponent, and no other deck card is named to them', () => {
    const g = mk([V.c1, SMILE, V.c3]);
    const n = g.events.length;
    play(g, ID);
    pick(g, [g.find('p1', 'deck', SMILE)]);
    const seen = projectEvents(since(g, n), 'p2');
    expect(
      seen.filter((e) => e.type === 'CardRevealed' && e.reason !== 'play').map((e) => e.card),
    ).toEqual([SMILE]);
    const named = seen.map((e) => e.card).filter((c) => typeof c === 'string');
    expect(named.every((c) => c === SMILE || c === ID)).toBe(true);
  });

  it('with no SMILE in the deck it is still asked (the deck is secret); nothing is taken; the deck is shuffled (reading R20)', () => {
    const g = mk([V.c1, V.c2, V.c3]);
    const n = g.events.length;
    play(g, ID);
    expect(dec(g)).toMatchObject({ kind: 'choose', player: 'p1', max: 0 });
    none(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(since(g, n).some((e) => e.type === 'Shuffled')).toBe(true);
  });

  it('"up to": it may take nothing, and the deck is still shuffled', () => {
    const g = mk([SMILE, V.c1, V.c2]);
    const n = g.events.length;
    play(g, ID);
    none(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(g.zone('p1', 'deck')).toHaveLength(3);
    const evs = since(g, n);
    expect(evs.some((e) => e.type === 'CardRevealed' && e.reason !== 'play')).toBe(false);
    expect(evs.some((e) => e.type === 'Shuffled')).toBe(true);
  });

  it('does not offer a card of another name, nor a card in hand or trash', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: [ID, SMILE],
        trash: [SMILE],
        deck: [V.c1, V.c2],
        costArea: { active: 10, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, ID);
    expect(pickable(g)).toEqual([]);
    none(g);
    expect(hand(g, 'p1')).toEqual([SMILE]);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });
});
