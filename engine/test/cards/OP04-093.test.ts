/** OP04-093 Gum-Gum King Kong Gun. QA-OP04 Q53: the Event itself is in the trash and counts. */
import { describe, expect, it } from 'vitest';
import { expectDecision, game, none, pick, PLAIN_PURPLE, play, times, V } from './helpers.ts';
import { damageWith } from './helpers-op04g3.ts';
import { canPick, DRESS3, NON_DRESS, OTHER_LEADER } from './helpers-op04g4.ts';

const ID = 'OP04-093';
const start = (trashN: number) =>
  game(
    {
      leader: OTHER_LEADER,
      hand: [ID],
      characters: [DRESS3, NON_DRESS],
      trash: times(trashN, V.c1),
      costArea: { active: 3, rested: 0 },
    },
    { leader: PLAIN_PURPLE },
  );
const da = (g: ReturnType<typeof start>) =>
  g.card(g.find('p1', 'characters', DRESS3)).keywords.includes('Double Attack');

describe('OP04-093 Gum-Gum King Kong Gun', () => {
  it('[Main] +6000 this turn on a {Dressrosa} Character', () => {
    const g = start(0);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', DRESS3))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', NON_DRESS))).toBe(false);
    pick(g, [g.find('p1', 'characters', DRESS3)]);
    expect(g.power(g.find('p1', 'characters', DRESS3))).toBe(5000 + 6000);
    expect(da(g)).toBe(false);
  });

  it('QA-OP04 Q53: with 14 cards in the trash plus this Event (15), the Character gains [Double Attack]', () => {
    const g = start(14);
    play(g, ID);
    pick(g, [g.find('p1', 'characters', DRESS3)]);
    expect(da(g)).toBe(true);
  });

  it('boundary: 13 plus this Event is 14, no [Double Attack]', () => {
    const g = start(13);
    play(g, ID);
    pick(g, [g.find('p1', 'characters', DRESS3)]);
    expect(da(g)).toBe(false);
    expect(g.power(g.find('p1', 'characters', DRESS3))).toBe(11000);
  });

  it('"up to 1": choosing nobody gives nothing, [Double Attack] included', () => {
    const g = start(20);
    play(g, ID);
    none(g);
    expect(da(g)).toBe(false);
    expect(g.power(g.find('p1', 'characters', DRESS3))).toBe(5000);
    expectDecision(g, 'main', 'p1');
  });

  it('[Trigger] draw 3 cards and trash 2 cards from your hand', () => {
    const g = damageWith(ID);
    g.act({ type: 'trigger', activate: true });
    // the 3 drawn cards are the only ones in hand; trash 2 of them
    const drawn = g.zone('p1', 'hand').map((c) => c.instance);
    expect(drawn).toHaveLength(3);
    pick(g, drawn.slice(0, 2));
    expect(g.zone('p1', 'hand')).toHaveLength(1);
    expect(g.zone('p1', 'trash').filter((c) => c.card !== ID)).toHaveLength(2);
  });
});
