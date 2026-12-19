/** OP07-026 Jewelry Bonney. */
import { describe, expect, it } from 'vitest';
import { dec, don, option, pick, play } from './helpers.ts';
import { canPick, game, GREEN_LEADER, PLAIN_BLUE, V } from './helpers-op07g1.ts';

const ID = 'OP07-026';

const start = () =>
  game(
    { leader: GREEN_LEADER, hand: [ID], costArea: { active: 5, rested: 0 } },
    {
      leader: PLAIN_BLUE,
      characters: [{ card: V.c3, rested: true }, { card: V.c4, rested: true }, V.c5],
      costArea: { active: 1, rested: 3 },
    },
  );
const rested = (g: ReturnType<typeof start>, c: string) =>
  g.card(g.find('p2', 'characters', c)).rested;

describe('OP07-026 Jewelry Bonney', () => {
  it("[On Play] chooses 1 of your opponent's rested Characters: it does not become active in their next Refresh Phase", () => {
    const g = start();
    play(g, ID);
    option(g, '0');
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false); // active
    pick(g, [g.find('p2', 'characters', V.c3)]);
    g.act({ type: 'endTurn' }); // p2's Refresh Phase
    expect(rested(g, V.c3)).toBe(true);
    expect(rested(g, V.c4)).toBe(false); // not chosen: untapped
  });

  it('or 1 of their rested DON!! cards: it stays rested in their next Refresh Phase (the others become active)', () => {
    const g = start();
    play(g, ID);
    option(g, '1');
    if (dec(g)?.kind === 'choose') option(g, '1');
    g.act({ type: 'endTurn' });
    // 1 active + 3 rested, one held: 3 untap, +2 from the DON!! Phase
    expect(don(g, 'p2')).toMatchObject({ active: 5, rested: 1 });
  });

  it('QA-OP07 Q10, Q11: with no rested DON!! the DON!! mode holds nothing', () => {
    const g = game(
      { leader: GREEN_LEADER, hand: [ID], costArea: { active: 5, rested: 0 } },
      {
        leader: PLAIN_BLUE,
        characters: [{ card: V.c3, rested: true }],
        costArea: { active: 4, rested: 0 },
      },
    );
    play(g, ID);
    option(g, '1');
    while (dec(g)?.kind === 'choose') g.act({ type: 'done' });
    g.act({ type: 'endTurn' });
    expect(don(g, 'p2')).toMatchObject({ active: 6, rested: 0 }); // 4 + the 2 of the DON!! Phase
  });

  it('"up to 1": the Character may be left out, and only the next Refresh Phase is affected', () => {
    const g = start();
    play(g, ID);
    option(g, '0');
    g.act({ type: 'done' });
    g.act({ type: 'endTurn' });
    expect(rested(g, V.c3)).toBe(false);
  });

  it('the one-card limit holds: only 1 of the rested Characters stays rested', () => {
    const g = start();
    play(g, ID);
    option(g, '0');
    pick(g, [g.find('p2', 'characters', V.c4)]);
    g.act({ type: 'endTurn' });
    expect([rested(g, V.c3), rested(g, V.c4)].filter(Boolean)).toHaveLength(1);
  });

  it('QA-OP07 Q11: DON!! given to an opponent Character is not a candidate for the DON!! mode', () => {
    const g = game(
      { leader: GREEN_LEADER, hand: [ID], costArea: { active: 5, rested: 0 } },
      {
        leader: PLAIN_BLUE,
        characters: [{ card: V.c3, rested: true, don: 2 }],
        costArea: { active: 4, rested: 0 },
      },
    );
    play(g, ID);
    option(g, '1');
    while (dec(g)?.kind === 'choose') g.act({ type: 'done' });
    g.act({ type: 'endTurn' });
    expect(don(g, 'p2')).toMatchObject({ active: 8, rested: 0 }); // 4 + 2 given, back from the Character, + 2
    expect(g.card(g.find('p2', 'characters', V.c3)).don).toBe(0);
  });
});
