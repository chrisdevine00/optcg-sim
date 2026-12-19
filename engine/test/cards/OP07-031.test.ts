/** OP07-031 Bartolomeo (Character, cost 3, 4000, [Blocker]). */
import { describe, expect, it } from 'vitest';
import {
  dec,
  game,
  hand,
  payDon,
  pick,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  play,
  trash,
  V,
} from './helpers.ts';

const ID = 'OP07-031';
/** OP08-032: "[Activate: Main] You may rest this Character: If your Leader has the {Minks} type, ..." (inert with another Leader). */
const REST_SELF = 'OP08-032';
/** ST29-002: "[On Play] / [When Attacking] Rest up to 1 of your opponent's Characters with a cost of (their Life) or less". */
const RESTER = 'ST29-002';

const setup = (o: { p1Hand?: string[]; turn?: { turn: number; activePlayer: 'p1' | 'p2' } } = {}) =>
  game(
    {
      leader: PLAIN_BLUE,
      characters: [ID, REST_SELF],
      hand: o.p1Hand ?? [V.c1],
      costArea: { active: 6, rested: 0 },
    },
    {
      leader: PLAIN_PURPLE,
      characters: [V.c2],
      hand: [RESTER],
      costArea: { active: 6, rested: 0 },
    },
    o.turn ?? {},
  );
type G = ReturnType<typeof setup>;
/** Bartolomeo's draw 1, then trash 1 (the first card in hand). */
const drawAndTrash = (g: G, card: string = V.c1) => {
  expect(dec(g)).toMatchObject({ kind: 'choose', player: 'p1' });
  pick(g, [g.find('p1', 'hand', card)]);
};
const restSelf = (g: G) =>
  g.act({ type: 'activate', card: g.find('p1', 'characters', REST_SELF), ability: 'activate' });

describe('OP07-031 Bartolomeo', () => {
  it('has [Blocker]', () => {
    expect(setup().zone('p1', 'characters')[0]!.keywords).toContain('Blocker');
  });

  it('QA-OP07 Q13: resting your Character to pay "[Activate: Main] Rest this Character:" activates it', () => {
    const g = setup();
    const before = g.zone('p1', 'deck').length;
    restSelf(g);
    expect(g.card(g.find('p1', 'characters', REST_SELF)).rested).toBe(true);
    drawAndTrash(g);
    expect(g.zone('p1', 'deck')).toHaveLength(before - 1);
    expect(hand(g, 'p1')).toHaveLength(1);
    expect(trash(g, 'p1')).toEqual([V.c1]);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('your effect resting an opponent’s Character activates it', () => {
    const g = setup({ p1Hand: [RESTER] });
    play(g, RESTER);
    payDon(g);
    if (dec(g)?.kind === 'choose') pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(true);
    // The drawn card is the only one in hand to trash.
    expect(dec(g)).toMatchObject({ kind: 'choose', player: 'p1' });
    pick(g, [g.zone('p1', 'hand')[0]!.instance]);
    expect(trash(g, 'p1')).toHaveLength(1);
  });

  it('[Once Per Turn]: a second rest in the same turn does nothing', () => {
    const g = setup({ p1Hand: [V.c1, RESTER] });
    restSelf(g);
    drawAndTrash(g);
    const n = hand(g, 'p1').length;
    play(g, RESTER);
    payDon(g);
    if (dec(g)?.kind === 'choose') pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(true);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(hand(g, 'p1')).toHaveLength(n - 1); // only the played card left the hand
  });

  it('an attack is not an effect: attacking does not activate it', () => {
    const g = setup();
    const n = hand(g, 'p1').length;
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', REST_SELF),
      target: g.leader('p2'),
    });
    expect(g.card(g.find('p1', 'characters', REST_SELF)).rested).toBe(true);
    expect(dec(g)?.kind).not.toBe('choose');
    expect(hand(g, 'p1')).toHaveLength(n);
  });

  it('[Your Turn]: the opponent’s effect resting your Character on their turn does not activate it', () => {
    const g = setup({ turn: { turn: 4, activePlayer: 'p2' } });
    const n = hand(g, 'p1').length;
    play(g, RESTER);
    payDon(g);
    if (dec(g)?.kind === 'choose') pick(g, [g.find('p1', 'characters', REST_SELF)]);
    expect(g.card(g.find('p1', 'characters', REST_SELF)).rested).toBe(true);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    expect(hand(g, 'p1')).toHaveLength(n);
  });
});
