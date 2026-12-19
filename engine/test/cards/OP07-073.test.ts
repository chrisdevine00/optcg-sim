/** OP07-073 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { don, payDon } from './helpers.ts';
import { activate, game, offeredAb, PLAIN_BLUE, PURPLE_LEADER, V } from './helpers-op07g1.ts';

const ID = 'OP07-073';
const AB = 'activate';

const start = (oppChars: string[], active = 4) =>
  game(
    {
      leader: PURPLE_LEADER,
      characters: [{ card: ID, rested: true }],
      costArea: { active, rested: 0 },
    },
    { leader: PLAIN_BLUE, characters: oppChars },
  );
const luffy = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('OP07-073 Monkey.D.Luffy', () => {
  it('[Activate: Main] [Once Per Turn] DON!! −3: if your opponent has 3 or more Characters, sets this Character as active', () => {
    const g = start([V.c1, V.c2, V.c3]);
    activate(g, luffy(g), AB);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(9); // 6 + 3 returned
    expect(g.card(luffy(g)).rested).toBe(false);
  });

  it('with 2 Characters the DON!! −3 is paid and Luffy stays rested', () => {
    const g = start([V.c1, V.c2]);
    activate(g, luffy(g), AB);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(9);
    expect(g.card(luffy(g)).rested).toBe(true);
  });

  it('is Once Per Turn', () => {
    const g = start([V.c1, V.c2, V.c3, V.c4], 6);
    activate(g, luffy(g), AB);
    payDon(g);
    expect(offeredAb(g, luffy(g), AB)).toBe(false);
  });

  it('needs 3 DON!! on your field to pay DON!! −3', () => {
    const g = start([V.c1, V.c2, V.c3], 2);
    expect(offeredAb(g, luffy(g), AB)).toBe(false);
  });

  it('an active Luffy may still use it (the DON!! −3 is spent, he stays active)', () => {
    const g = game(
      { leader: PURPLE_LEADER, characters: [ID], costArea: { active: 3, rested: 0 } },
      { leader: PLAIN_BLUE, characters: [V.c1, V.c2, V.c3] },
    );
    activate(g, g.find('p1', 'characters', ID), AB);
    payDon(g);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(false);
    expect(don(g, 'p1').deck).toBe(10);
  });
});
