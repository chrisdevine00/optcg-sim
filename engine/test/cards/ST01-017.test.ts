/** ST01-017 Thousand Sunny. */
import { describe, expect, it } from 'vitest';
import { game, none, pick, play, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';
import { activate, canPick, offeredAb } from './helpers-w3s.ts';

const ID = 'ST01-017';
const SHC = 'ST01-004'; // {Straw Hat Crew}
const A = 'boost';

const start = (leader = PLAIN_PURPLE) =>
  game(
    { leader, hand: [ID], characters: [SHC, V.c3], costArea: { active: 5, rested: 0 } },
    { leader: PLAIN_BLUE },
  );
const stage = (g: ReturnType<typeof start>) => g.find('p1', 'stage', ID);

describe('ST01-017 Thousand Sunny', () => {
  it('[Activate: Main] rest this Stage: +1000 to a {Straw Hat Crew} Character this turn', () => {
    const g = start();
    play(g, ID);
    activate(g, stage(g), A);
    expect(canPick(g, g.find('p1', 'characters', SHC))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.leader('p1'))).toBe(false);
    pick(g, [g.find('p1', 'characters', SHC)]);
    expect(g.power(g.find('p1', 'characters', SHC))).toBe(5000);
    expect(g.card(stage(g)).rested).toBe(true);
  });

  it('Q14: usable the turn it is played, and a {Straw Hat Crew} Leader is a target', () => {
    const g = start('ST01-001');
    play(g, ID);
    expect(offeredAb(g, stage(g), A)).toBe(true);
    activate(g, stage(g), A);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('"up to 1": the rest cost is paid and nothing may be chosen', () => {
    const g = start();
    play(g, ID);
    activate(g, stage(g), A);
    none(g);
    expect(g.card(stage(g)).rested).toBe(true);
    expect(g.power(g.find('p1', 'characters', SHC))).toBe(4000);
  });

  it('cannot be activated again while rested', () => {
    const g = start();
    play(g, ID);
    activate(g, stage(g), A);
    pick(g, [g.find('p1', 'characters', SHC)]);
    expect(offeredAb(g, stage(g), A)).toBe(false);
  });
});
