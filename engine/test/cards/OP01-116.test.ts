/** OP01-116 Artificial Devil Fruit SMILE. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  BLUE,
  dec,
  expectDecision,
  game,
  KAIDO,
  endCounter,
  none,
  passBlock,
  pick,
  PLAIN_BLUE,
  play,
  PURPLE,
  V,
} from './helpers.ts';
import { canPick, dn, mk } from './helpers-op06g3.ts';
import { settleOrder } from './helpers-robin.ts';

const ID = 'OP01-116';
const SMILE5 = V.c5; // OP01-107 Babanuki, {SMILE}, cost 5
const SMILE3 = V.c3; // OP02-077 Solitaire, {SMILE}, cost 3
const SMILE2 = V.c2; // OP02-080 Dobon, {SMILE}, cost 2
const DAIFUGO = 'OP02-078'; // {SMILE}, cost 3, [On Play] DON!! -2 (optional)
const deck = [SMILE5, SMILE3, SMILE2, V.c1, BLUE, PURPLE, PURPLE, PURPLE];
const names = (g: ReturnType<typeof mk>, z: Parameters<typeof g.zone>[1]) =>
  g.zone('p1', z).map((c) => c.card);
const start = (d: string[] = deck) => mk({ hand: [ID], deck: d, costArea: dn(10) });

describe('OP01-116 Artificial Devil Fruit SMILE', () => {
  it('[Main] looks at 5, plays a {SMILE} Character with a cost of 3 or less, the rest go to the bottom', () => {
    const g = start();
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', SMILE3))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', SMILE2))).toBe(true);
    expect(canPick(g, g.find('p1', 'deck', SMILE5))).toBe(false); // cost 5
    expect(canPick(g, g.find('p1', 'deck', V.c1))).toBe(false); // not {SMILE}
    expect(canPick(g, g.find('p1', 'deck', PURPLE))).toBe(false); // not looked at
    pick(g, [g.find('p1', 'deck', SMILE3)]);
    settleOrder(g);
    expect(names(g, 'characters')).toEqual([SMILE3]);
    expect(names(g, 'deck')).toHaveLength(7);
    // the 3 cards not looked at stay on top, the 4 cards not taken go below them
    expect(names(g, 'deck').slice(0, 3)).toEqual([PURPLE, PURPLE, PURPLE]);
    expect(names(g, 'deck').slice(3).sort()).toEqual([SMILE5, SMILE2, V.c1, BLUE].sort());
    expect(names(g, 'trash')).toEqual([ID]);
  });

  it('"up to 1": may play nothing, all 5 go to the bottom', () => {
    const g = start();
    play(g, ID);
    none(g);
    settleOrder(g);
    expect(names(g, 'characters')).toEqual([]);
    expect(names(g, 'deck')).toHaveLength(8);
    expect(names(g, 'deck').slice(0, 3)).toEqual([PURPLE, PURPLE, PURPLE]);
  });

  it('QA-OP01 Q95: with no {SMILE} Character of cost 3 or less, all 5 cards go to the bottom', () => {
    const g = start([SMILE5, V.c1, BLUE, V.c4, PURPLE, PURPLE, BLUE]);
    play(g, ID);
    none(g);
    settleOrder(g);
    expect(names(g, 'characters')).toEqual([]);
    expect(names(g, 'deck').slice(0, 2)).toEqual([PURPLE, BLUE]);
    expect(names(g, 'deck')).toHaveLength(7);
  });

  it('a SMILE Character below the top 5 cannot be taken', () => {
    const g = start([V.c1, BLUE, PURPLE, V.c4, PURPLE, SMILE2]);
    play(g, ID);
    expect(canPick(g, g.find('p1', 'deck', SMILE2))).toBe(false);
  });

  it('the Character is played active and its [On Play] activates (QA-OP01 Q96)', () => {
    const g = start([DAIFUGO, BLUE, PURPLE, PURPLE, PURPLE, PURPLE]);
    play(g, ID);
    pick(g, [g.find('p1', 'deck', DAIFUGO)]);
    settleOrder(g);
    expect(names(g, 'characters')).toEqual([DAIFUGO]);
    expect(g.card(g.find('p1', 'characters', DAIFUGO)).rested).toBe(false);
    // Daifugo's [On Play] DON!! -2 is offered
    expectDecision(g, 'optional', 'p1');
  });

  it("[Trigger] activates its [Main] effect (QA-OP01 Q96: the played Character's [On Play] activates)", () => {
    const g = game(
      {
        leader: KAIDO,
        life: [ID, PURPLE],
        deck: [DAIFUGO, BLUE, PURPLE, PURPLE, PURPLE, PURPLE],
        costArea: dn(5),
      },
      { leader: PLAIN_BLUE, characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    if (g.legal().some((a) => a.type === 'optional')) g.act({ type: 'optional', accept: false });
    passBlock(g);
    endCounter(g);
    expectDecision(g, 'trigger', 'p1');
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'deck', DAIFUGO)]);
    settleOrder(g);
    expect(names(g, 'characters')).toEqual([DAIFUGO]);
    accept(g);
    expect(dec(g)?.kind).toBeDefined();
  });
});
