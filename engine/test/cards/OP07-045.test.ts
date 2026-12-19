/** OP07-045 Jinbe. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, play } from './helpers.ts';
import { BLUE_LEADER, canPick, game, PLAIN_BLUE, V } from './helpers-op07g1.ts';

const ID = 'OP07-045';
const WEEVIL = 'ST03-002'; // {The Seven Warlords of the Sea} Character, cost 3
const MORIA = 'OP02-054'; // {The Seven Warlords of the Sea} Character, cost 4
const MIHAWK = 'OP02-055'; // cost 6
const JINBE = 'ST03-006'; // [Jinbe], cost 2
const SEVEN_EVENT = 'OP01-088'; // a {The Seven Warlords of the Sea} Event (cost 1)

const start = (handCards: string[]) =>
  game(
    { leader: BLUE_LEADER, hand: [ID, ...handCards], costArea: { active: 4, rested: 0 } },
    { leader: PLAIN_BLUE },
  );

describe('OP07-045 Jinbe', () => {
  it('[On Play] plays up to 1 {The Seven Warlords of the Sea} Character with a cost of 4 or less other than [Jinbe] from your hand', () => {
    const g = start([WEEVIL, MORIA, MIHAWK, JINBE, V.c1, SEVEN_EVENT]);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'hand', WEEVIL))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', MORIA))).toBe(true); // cost 4 qualifies
    expect(canPick(g, g.find('p1', 'hand', MIHAWK))).toBe(false); // cost 6
    expect(canPick(g, g.find('p1', 'hand', JINBE))).toBe(false); // [Jinbe]
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false); // not a Warlord
    expect(canPick(g, g.find('p1', 'hand', SEVEN_EVENT))).toBe(false); // a Character only
    pick(g, [g.find('p1', 'hand', MORIA)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID, MORIA]);
  });

  it('"up to 1": may play nothing', () => {
    const g = start([WEEVIL]);
    play(g, ID);
    none(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('asks even with no match in hand (the pick is on public facts, at max 0)', () => {
    const g = start([V.c1]);
    play(g, ID);
    if (dec(g)?.kind === 'choose') none(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(dec(g)?.kind).toBe('main');
  });

  it('a second [Jinbe] in hand (the card itself, cost 4) is not playable either', () => {
    const g = start([ID, WEEVIL]);
    play(g, ID, 0);
    expect(canPick(g, g.find('p1', 'hand', ID))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', WEEVIL))).toBe(true);
  });
});
