/** EB01-020 Chambres. */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../fixtures/index.ts';
import { dec, expectDecision, none, pick, play, PLAIN_BLUE, V } from './helpers.ts';
import { mk } from './helpers-op15g1.ts';
import { SUPERNOVAS } from './helpers-eb01g1.ts';
import { damageWith } from './triggers.ts';

const ID = 'EB01-020';
const RED = 'OP04-007'; // Sanji, Red, cost 1, vanilla
const RED_HAND = 'ST01-003'; // Karoo, Red, cost 1, vanilla
const GREEN = 'OP03-023'; // Alvida, Green, cost 1, vanilla
const GREEN_2 = 'OP02-033'; // Jinbe, Green, cost 2, vanilla
const PURPLE_3 = V.c3; // Purple, cost 3

/** The Character cards of the hand that may be played now. */
const playable = (g: TestGame): string[] =>
  g
    .legal()
    .flatMap((a) =>
      a.type === 'pick' && typeof a.choice === 'string' ? [g.card(a.choice).card] : [],
    )
    .sort();
const chars = (g: TestGame) => g.zone('p1', 'characters').map((c) => c.card);
const handOf = (g: TestGame) => g.zone('p1', 'hand').map((c) => c.card);
const start = (characters: string[], leader = SUPERNOVAS) =>
  mk({ leader, characters, hand: [ID, RED_HAND, GREEN, GREEN_2, PURPLE_3] });

describe('EB01-020 Chambres', () => {
  it('[Main] returns your Character and plays a cost 2 or less Character of a different color', () => {
    const g = start([RED]);
    play(g, ID);
    // One Character: it returns without a question; the play is asked among the other colors.
    expectDecision(g, 'choose', 'p1');
    expect(handOf(g)).toContain(RED);
    expect(playable(g)).toEqual([GREEN, GREEN_2].sort());
    pick(g, [g.find('p1', 'hand', GREEN_2)]);
    expect(chars(g)).toEqual([GREEN_2]);
    expect(handOf(g).sort()).toEqual([RED, RED_HAND, GREEN, PURPLE_3].sort());
  });

  it('the returned Character chosen sets the color barred', () => {
    const g = start([RED, GREEN_2]);
    play(g, ID);
    pick(g, [g.find('p1', 'characters', GREEN_2)]);
    // The returned Jinbe is green: the green cards in hand (it included) are barred.
    expect(playable(g)).toEqual([RED_HAND]);
    pick(g, [g.find('p1', 'hand', RED_HAND)]);
    expect(chars(g).sort()).toEqual([RED, RED_HAND].sort());
  });

  it('"up to 1": may play nothing, the Character still returns', () => {
    const g = start([RED]);
    play(g, ID);
    none(g);
    expect(chars(g)).toEqual([]);
    expect(handOf(g)).toContain(RED);
  });

  it('QA-EB01 EB01-020 Q6: with no Character to return, no Character is played', () => {
    const g = start([]);
    play(g, ID);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(chars(g)).toEqual([]);
  });

  it('with a Leader that is not {Supernovas}, nothing happens', () => {
    const g = start([RED], PLAIN_BLUE);
    play(g, ID);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(chars(g)).toEqual([RED]);
  });

  it("[Trigger] activates this card's [Main] effect", () => {
    const g = damageWith(ID, { leader: SUPERNOVAS, characters: [RED], hand: [GREEN, RED_HAND] });
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p1');
    expect(playable(g)).toEqual([GREEN]);
    pick(g, [g.find('p1', 'hand', GREEN)]);
    expect(chars(g)).toEqual([GREEN]);
  });
});
