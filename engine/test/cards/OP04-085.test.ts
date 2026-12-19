/** OP04-085 Suleiman. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, passBlock, pick, play, trash, V } from './helpers.ts';
import { canPick, DRESS_LEADER, mk, OTHER_LEADER } from './helpers-op04g4.ts';

const ID = 'OP04-085';
const start = (leader: string, onField = false) =>
  mk(
    {
      leader,
      hand: onField ? [] : [ID],
      characters: onField ? [ID] : [],
      deck: [V.c1, V.c2, V.c3],
    },
    { characters: [V.c5] },
  );

describe('OP04-085 Suleiman', () => {
  it('[On Play] with a {Dressrosa} Leader: -2 cost on an opposing Character, then trash 1 from the deck', () => {
    const g = start(DRESS_LEADER);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.card(g.find('p2', 'characters', V.c5)).cost).toBe(3);
    expect(trash(g, 'p1')).toEqual([V.c1]);
  });

  it('[When Attacking] works the same', () => {
    const g = start(DRESS_LEADER, true);
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.card(g.find('p2', 'characters', V.c5)).cost).toBe(3);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    passBlock(g);
  });

  it('QA-OP04 Q51: "up to 1" may take nobody, but the deck trash is mandatory', () => {
    const g = start(DRESS_LEADER);
    play(g, ID);
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c5)).cost).toBe(5);
    expect(trash(g, 'p1')).toEqual([V.c1]);
  });

  it('with a non-{Dressrosa} Leader neither the cost reduction nor the deck trash happens', () => {
    const g = start(OTHER_LEADER);
    play(g, ID);
    expectDecision(g, 'main', 'p1');
    expect(g.card(g.find('p2', 'characters', V.c5)).cost).toBe(5);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('the reduction lasts the turn and can bring a Character into reach of other effects', () => {
    const g = start(DRESS_LEADER);
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expectDecision(g, 'main', 'p1');
    expect(g.card(g.find('p2', 'characters', V.c5)).cost).toBe(3);
  });
});
