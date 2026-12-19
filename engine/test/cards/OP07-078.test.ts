/** OP07-078 Megaton Nine-Tails Rush. */
import { describe, expect, it } from 'vitest';
import { dec, don, hand, option, pick, play } from './helpers.ts';
import { canPick, damageWithP2, game, PLAIN_BLUE, PURPLE_LEADER } from './helpers-op07g1.ts';

const ID = 'OP07-078';
const FOXY_LEADER = 'OP07-059';
const FOXY_C = 'OP07-071'; // a Character named [Foxy]
const KOMEI = 'EB02-034'; // {Foxy Pirates}, not named [Foxy]

/** p1: DON!! `mine` active, Leader rested; p2 has `theirs` DON!!. */
const start = (mine: number, theirs: number) =>
  game(
    {
      leader: { card: FOXY_LEADER, rested: true },
      hand: [ID],
      characters: [
        { card: FOXY_C, rested: true },
        { card: KOMEI, rested: true },
      ],
      costArea: { active: mine, rested: 0 },
    },
    { leader: PLAIN_BLUE, costArea: { active: theirs, rested: 0 } },
  );

describe('OP07-078 Megaton Nine-Tails Rush', () => {
  it("[Main] with DON!! on your field equal to or less than your opponent's, sets up to 1 of your [Foxy] cards as active", () => {
    const g = start(3, 6);
    play(g, ID);
    expect(canPick(g, g.leader('p1'))).toBe(true); // the Leader is named [Foxy]
    expect(canPick(g, g.find('p1', 'characters', FOXY_C))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', KOMEI))).toBe(false); // {Foxy Pirates}, not [Foxy]
    pick(g, [g.find('p1', 'characters', FOXY_C)]);
    expect(g.card(g.find('p1', 'characters', FOXY_C)).rested).toBe(false);
    expect(g.card(g.leader('p1')).rested).toBe(true); // only 1
  });

  it('may set the Leader instead, or none ("up to 1")', () => {
    const g = start(3, 6);
    play(g, ID);
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).rested).toBe(false);

    const h = start(3, 6);
    play(h, ID);
    h.act({ type: 'done' });
    expect(h.card(h.leader('p1')).rested).toBe(true);
  });

  it('equal DON!! counts qualify; more DON!! than the opponent: nothing happens', () => {
    const eq = start(3, 3); // cost 3 rested, 3 still on the field
    play(eq, ID);
    expect(canPick(eq, eq.leader('p1'))).toBe(true);

    const more = start(5, 3);
    play(more, ID);
    expect(dec(more)?.kind).toBe('main');
    expect(more.card(more.leader('p1')).rested).toBe(true);
  });

  it('[Trigger]: adds up to 1 DON!! card from your DON!! deck and sets it as active', () => {
    const g = damageWithP2(ID, { leader: PURPLE_LEADER, costArea: { active: 2, rested: 0 } });
    g.act({ type: 'trigger', activate: true });
    option(g, '1');
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 0 });
    expect(hand(g, 'p1')).toEqual([]);
  });
});
