/** ST13-003 Monkey.D.Luffy (Leader). */
import { describe, expect, it } from 'vitest';
import {
  accept,
  activate,
  dec,
  endCounter,
  expectDecision,
  game,
  hand,
  idsOf,
  mk,
  none,
  offeredAb,
  option,
  passBlock,
  pick,
  PLAIN_BLUE,
  play,
  takeDamage,
  V,
} from './helpers-a09g4.ts';
import { mode } from './helpers-op06g4.ts';
import type { TestGame } from '../fixtures/index.ts';

const ID = 'ST13-003';
const up = (card: string) => ({ card, faceUp: true });
type Life = (string | { card: string; faceUp: boolean })[];
const deckBottom = (g: TestGame) => g.zone('p1', 'deck').at(-1)!;

/** p2 attacks p1's Leader (this card) with a 9000 vanilla. */
function attacked(life: Life): TestGame {
  const g = game(
    { leader: ID, life },
    { leader: PLAIN_BLUE, characters: [V.c7] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
  if (dec(g)?.kind === 'block') passBlock(g);
  if (dec(g)?.kind === 'counter') endCounter(g);
  return g;
}
const start = (p1: object = {}) =>
  mk({ leader: { card: ID, don: 2 }, costArea: { active: 5, rested: 0 }, ...p1 }, {}, ID);

describe('ST13-003 Monkey.D.Luffy', () => {
  it('QA-ST13 Q3: a face-up Life card taken by damage goes to the deck bottom face-down; no [Trigger] decision', () => {
    const g = attacked([up(V.c1), V.c2]);
    expect(dec(g)?.kind).not.toBe('trigger');
    expect(hand(g, 'p1')).toEqual([]);
    expect(deckBottom(g)).toMatchObject({ card: V.c1, faceUp: false });
    expect(g.life('p1')).toBe(1);
  });

  it('a face-down Life card taken by damage goes to the hand as usual', () => {
    const g = attacked([V.c1, up(V.c2)]);
    expectDecision(g, 'trigger', 'p1');
    takeDamage(g);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });

  it('QA-ST13 Q4: ST13-012 Makino paid with a face-up Life card puts it at the deck bottom; the cost is not paid and nothing happens', () => {
    const g = mk(
      { hand: ['ST13-012'], life: [up(V.c1), V.c2, V.c3], costArea: { active: 3, rested: 0 } },
      {},
      ID,
    );
    play(g, 'ST13-012');
    accept(g);
    option(g, 'top');
    expect(hand(g, 'p1')).toEqual([]);
    expect(deckBottom(g).card).toBe(V.c1);
    expect(g.eventsOfType('CardsLooked')).toHaveLength(0);
    expect(dec(g)?.kind).toBe('main');
  });

  it('QA-ST13 Q5: OP06-116 Reject deals 1 damage, then your face-up top Life card goes to the deck bottom', () => {
    const g = mk({ hand: ['OP06-116'], life: [up(V.c1)] }, { life: [V.c2] }, ID);
    play(g, 'OP06-116');
    mode(g, 1);
    takeDamage(g);
    expect(g.life('p2')).toBe(0);
    expect(hand(g, 'p1')).toEqual([]);
    expect(deckBottom(g).card).toBe(V.c1);
    expect(g.life('p1')).toBe(0);
  });

  it('QA-ST13 Q6: with 0 Life, trash 1 from hand, then add 1 cost-5 Character from the hand and 1 from the trash to the top of Life face-up', () => {
    const g = start({ life: [], hand: [V.c1, V.c5], trash: [V.c5, V.c4] });
    activate(g, g.leader('p1'), 'activate');
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(dec(g)?.kind).toBe('choose');
    pick(g, [g.find('p1', 'hand', V.c5), g.find('p1', 'trash', V.c5)]);
    expect(g.life('p1')).toBe(2);
    expect(g.zone('p1', 'life').every((c) => c.card === V.c5 && c.faceUp)).toBe(true);
    expect(idsOf(g, 'p1', 'trash').sort()).toEqual([V.c1, V.c4].sort());
  });

  it('with 1 or more Life cards the hand trash is paid and nothing is added (R10: read at resolution)', () => {
    const g = start({ life: [V.c2], hand: [V.c1, V.c5] });
    activate(g, g.leader('p1'), 'activate');
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(g.life('p1')).toBe(1);
    expect(hand(g, 'p1')).toEqual([V.c5]);
    expect(dec(g)?.kind).toBe('main');
  });

  it('only cost-5 Characters may be added; up to 2, none allowed', () => {
    const g = start({ life: [], hand: [V.c1, V.c4, V.c5] });
    activate(g, g.leader('p1'), 'activate');
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(
      g.legal().some((a) => a.type === 'pick' && a.choice === g.find('p1', 'hand', V.c4)),
    ).toBe(false);
    none(g);
    expect(g.life('p1')).toBe(0);
  });

  it('[DON!! x2] and [Once Per Turn]', () => {
    const one = mk(
      { leader: { card: ID, don: 1 }, costArea: { active: 5, rested: 0 }, life: [], hand: [V.c1] },
      {},
      ID,
    );
    expect(offeredAb(one, one.leader('p1'), 'activate')).toBe(false);
    const g = start({ life: [], hand: [V.c1, V.c2] });
    activate(g, g.leader('p1'), 'activate');
    pick(g, [g.find('p1', 'hand', V.c1)]);
    if (dec(g)?.kind === 'choose') none(g);
    expect(offeredAb(g, g.leader('p1'), 'activate')).toBe(false);
  });
});
