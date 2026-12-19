/** OP07-096 Tempest Kick. */
import { describe, expect, it } from 'vitest';
import { BLUE, dec, hand, pick, play, times } from './helpers.ts';
import { BLACK_LEADER, canPick, damageWithP2, game, PLAIN_BLUE, V } from './helpers-op07g1.ts';

const ID = 'OP07-096';

const start = (trashSize: number) =>
  game(
    {
      leader: BLACK_LEADER,
      hand: [ID],
      deck: [V.c4, ...times(5, BLUE)],
      trash: times(trashSize, V.c1),
      costArea: { active: 3, rested: 0 },
    },
    { leader: PLAIN_BLUE, characters: [V.c3, V.c6] },
  );

describe('OP07-096 Tempest Kick', () => {
  it("[Main] draws 1 card; with 10 or more cards in your trash (the Event counts, QA-OP07 Q27) gives up to 1 of your opponent's Characters −3 cost this turn", () => {
    const g = start(9);
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([V.c4]);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(g.card(g.find('p2', 'characters', V.c6)).cost).toBe(3);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(3);
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', V.c6)).cost).toBe(6); // this turn only
  });

  it('with 9 cards in the trash after the Event (8 before) it only draws', () => {
    const g = start(8);
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([V.c4]);
    expect(dec(g)?.kind).toBe('main');
    expect(g.card(g.find('p2', 'characters', V.c6)).cost).toBe(6);
  });

  it('"up to 1": no Character may be chosen', () => {
    const g = start(12);
    play(g, ID);
    g.act({ type: 'done' });
    expect(g.card(g.find('p2', 'characters', V.c6)).cost).toBe(6);
    expect(hand(g, 'p1')).toEqual([V.c4]);
  });

  it("[Trigger]: K.O. up to 1 of your opponent's Characters with a cost of 3 or less", () => {
    const g = damageWithP2(ID, { leader: BLACK_LEADER }, [V.c7, V.c3, V.c6]);
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false); // cost 6
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c7, V.c6]);
  });
});
