/** OP11-031 Jinbe. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, V } from './helpers.ts';
import { activate, canPick, game, offeredAb, PLAIN_BLUE, PLAIN_PURPLE } from './helpers-op07g1.ts';

const ID = 'OP11-031';
const FISH_LEADER = 'OP06-020'; // {Fish-Man}
const MERFOLK_LEADER = 'OP11-022'; // {Merfolk}{Fish-Man Island}
const FISH = 'OP03-007'; // a {Fish-Man} vanilla, cost 3
const isRested = (g: ReturnType<typeof game>, id: string) => g.card(id).rested;

const start = (leader: string, p2: string[] = [V.c4, V.c6]) => {
  const g = game(
    { leader, hand: [ID], costArea: { active: 10, rested: 0 } },
    { leader: PLAIN_BLUE, characters: p2 },
  );
  play(g, ID);
  return g;
};

describe('OP11-031 Jinbe', () => {
  it('[On Play] with a {Fish-Man} Leader: rests up to 1 opposing Character with a cost of 5 or less', () => {
    const g = start(FISH_LEADER);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false); // cost 6
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(isRested(g, g.find('p2', 'characters', V.c4))).toBe(true);
  });

  it('a {Merfolk} Leader works too', () => {
    const g = start(MERFOLK_LEADER);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(isRested(g, g.find('p2', 'characters', V.c4))).toBe(true);
  });

  it('"up to 1": may rest nothing', () => {
    const g = start(FISH_LEADER);
    none(g);
    expect(isRested(g, g.find('p2', 'characters', V.c4))).toBe(false);
  });

  it('with another Leader type: nothing happens', () => {
    const g = start(PLAIN_PURPLE);
    expectDecision(g, 'main', 'p1');
    expect(isRested(g, g.find('p2', 'characters', V.c4))).toBe(false);
  });

  it('[Activate: Main] [Once Per Turn]: up to 1 {Fish-Man} or {Merfolk} Character gains [Rush: Character] this turn', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        characters: [
          ID,
          { card: FISH, playedThisTurn: true },
          { card: V.c3, playedThisTurn: true },
        ],
      },
      { leader: PLAIN_BLUE, characters: [V.c4] },
    );
    activate(g, g.find('p1', 'characters', ID), 'rush-character');
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false); // not a Fish-Man / Merfolk
    expect(canPick(g, g.find('p1', 'characters', FISH))).toBe(true);
    pick(g, [g.find('p1', 'characters', FISH)]);
    expect(g.card(g.find('p1', 'characters', FISH)).keywords).toContain('Rush: Character');
    expect(g.card(g.find('p1', 'characters', V.c3)).keywords).not.toContain('Rush: Character');
  });

  it('Once Per Turn: not offered a second time; and "up to 1" may pick nothing', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [ID, { card: FISH, playedThisTurn: true }] },
      { leader: PLAIN_BLUE },
    );
    const jinbe = g.find('p1', 'characters', ID);
    activate(g, jinbe, 'rush-character');
    none(g);
    expect(g.card(g.find('p1', 'characters', FISH)).keywords).not.toContain('Rush: Character');
    expect(offeredAb(g, jinbe, 'rush-character')).toBe(false);
  });

  it('a Character played after the Activate is not covered (R6)', () => {
    const g = game(
      { leader: PLAIN_PURPLE, hand: [FISH], characters: [ID], costArea: { active: 10, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    activate(g, g.find('p1', 'characters', ID), 'rush-character');
    none(g);
    play(g, FISH);
    expect(g.card(g.find('p1', 'characters', FISH)).keywords).not.toContain('Rush: Character');
  });
});
