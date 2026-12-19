/** OP04-091 Leo. */
import { describe, expect, it } from 'vitest';
import { accept, decline, expectDecision, none, pick, play, trash, V } from './helpers.ts';
import { canAccept, canPick, DRESS_LEADER, mk, OTHER_LEADER } from './helpers-op04g4.ts';

const ID = 'OP04-091';
const start = (leader: string | { card: string; rested: boolean }) =>
  mk({ leader, hand: [ID], deck: [V.c1, V.c2, V.c3] }, { characters: [V.c1, V.c2] });

describe('OP04-091 Leo', () => {
  it('[On Play] rest your Leader: with a {Dressrosa} Leader K.O. a Character with cost 1 or less, then trash 2', () => {
    const g = start(DRESS_LEADER);
    play(g, ID);
    accept(g);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c2]);
    expect(trash(g, 'p1')).toEqual([V.c2, V.c1]);
  });

  it('QA-OP04 Q52: "up to 1" may take nobody, but the 2-card deck trash is mandatory', () => {
    const g = start(DRESS_LEADER);
    play(g, ID);
    accept(g);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(trash(g, 'p1')).toEqual([V.c2, V.c1]);
  });

  it('declining the Leader rest does nothing', () => {
    const g = start(DRESS_LEADER);
    play(g, ID);
    decline(g);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(trash(g, 'p1')).toEqual([]);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('the "If" follows the colon: a non-{Dressrosa} Leader is still rested but nothing else happens', () => {
    const g = start(OTHER_LEADER);
    play(g, ID);
    accept(g);
    expectDecision(g, 'main', 'p1');
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(trash(g, 'p1')).toEqual([]);
  });

  it('must not fire with an already rested Leader', () => {
    const g = start({ card: DRESS_LEADER, rested: true });
    play(g, ID);
    if (g.legal().some((a) => a.type === 'optional')) expect(canAccept(g)).toBe(false);
    expect(trash(g, 'p1')).toEqual([]);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
