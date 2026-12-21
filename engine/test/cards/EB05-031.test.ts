/** EB05-031 Vinsmoke Reiju. */
import { describe, expect, it } from 'vitest';
import { accept, addMost, decline, don, expectDecision, payDon, play, V } from './helpers.ts';
import { activate, BLACK_LEADER, game, offeredAb, PLAIN_BLUE } from './helpers-op07g1.ts';

const ID = 'EB05-031';
const VINSMOKE = 'OP12-041'; // Sanji, {The Vinsmoke Family} (OP06-042's own draw would muddy the deck count)
const DECK = 20;

const start = (leader: string, p2Chars: string[] = []) =>
  game(
    {
      leader,
      hand: [ID],
      deck: Array.from({ length: DECK }, () => V.c1),
      costArea: { active: 6, rested: 0 },
      donDeck: 4,
    },
    { leader: PLAIN_BLUE, characters: p2Chars },
  );

describe('EB05-031 Vinsmoke Reiju', () => {
  it('[On Play] DON!! −1: with a {The Vinsmoke Family} Leader, trashes 10 cards from the top of your deck', () => {
    const g = start(VINSMOKE);
    const deck = g.zone('p1', 'deck').length;
    play(g, ID);
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(5);
    expect(g.zone('p1', 'trash')).toHaveLength(10);
    expect(g.zone('p1', 'deck')).toHaveLength(deck - 10);
  });

  it('the DON!! −1 may be declined: nothing is trashed', () => {
    const g = start(VINSMOKE);
    play(g, ID);
    decline(g);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('with another Leader type the DON!! is still returned but nothing is trashed (R1)', () => {
    const g = start(BLACK_LEADER);
    play(g, ID);
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(5);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('[Activate: Main] trash this: with an opposing Character of 8000 base power or more, adds 4 active DON!!', () => {
    const g = start(BLACK_LEADER, [V.c6]); // 8000
    play(g, ID);
    decline(g);
    expect(don(g, 'p1')).toMatchObject({ deck: 4 });
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
    addMost(g);
    expect(don(g, 'p1').deck).toBe(0);
    expect(don(g, 'p1').active).toBe(6);
  });

  it('[Activate: Main] with no such opposing Character: the Character is trashed and nothing is added', () => {
    const g = start(BLACK_LEADER, [V.c5]); // 7000
    play(g, ID);
    decline(g);
    activate(g, g.find('p1', 'characters', ID), 'activate');
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
    expect(don(g, 'p1').deck).toBe(4);
  });

  it('is offered as an [Activate: Main] on the field', () => {
    const g = start(BLACK_LEADER, [V.c6]);
    play(g, ID);
    decline(g);
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'activate')).toBe(true);
    expectDecision(g, 'main', 'p1');
  });
});
