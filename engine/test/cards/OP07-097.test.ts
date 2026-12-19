/** OP07-097 Vegapunk (Leader). */
import { describe, expect, it } from 'vitest';
import { BLUE, dec, don, expectDecision, hand, option, pick } from './helpers.ts';
import { activate, canPick, game, offeredAb, PLAIN_BLUE, V } from './helpers-op07g1.ts';

const ID = 'OP07-097';
const AB = 'activate';
const EGG4 = 'OP07-108'; // {Egghead} Character, cost 4
const EGG6 = 'OP13-111'; // {Egghead} Character, cost 6
const EGG_EVENT = 'EB05-060'; // {Egghead} Event, cost 1
const EGG_STAGE = 'OP07-117'; // {Egghead} Stage, cost 2

const start = (handCards: string[] = [EGG4, EGG6, EGG_EVENT, EGG_STAGE, V.c1]) =>
  game(
    {
      leader: ID,
      hand: handCards,
      life: [BLUE, BLUE],
      costArea: { active: 2, rested: 0 },
    },
    { leader: PLAIN_BLUE },
  );

describe('OP07-097 Vegapunk (Leader)', () => {
  it('this Leader cannot attack', () => {
    const g = start();
    expect(
      g.isLegal({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2'), player: 'p1' }),
    ).toBe(false);
  });

  it('[Activate: Main] (1): play up to 1 {Egghead} Character or Stage with a cost of 5 or less from your hand', () => {
    const g = start();
    activate(g, g.leader('p1'), AB);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 1 });
    option(g, '0');
    expect(canPick(g, g.find('p1', 'hand', EGG4))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', EGG_STAGE))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', EGG6))).toBe(false); // cost 6
    expect(canPick(g, g.find('p1', 'hand', EGG_EVENT))).toBe(false); // an Event is never played (QA-OP07 Q28)
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false); // not {Egghead}
    pick(g, [g.find('p1', 'hand', EGG4)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([EGG4]);
  });

  it('or add up to 1 such card to the top of your Life cards face-up (an Event too, reading R5)', () => {
    const g = start();
    activate(g, g.leader('p1'), AB);
    option(g, '1');
    expect(canPick(g, g.find('p1', 'hand', EGG_EVENT))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', EGG6))).toBe(false);
    pick(g, [g.find('p1', 'hand', EGG_EVENT)]);
    const life = g.zone('p1', 'life');
    expect(life).toHaveLength(3);
    expect(life[0]!.card).toBe(EGG_EVENT);
    expect(life[0]!.faceUp).toBe(true);
    expect(hand(g, 'p1')).not.toContain(EGG_EVENT);
  });

  it('"up to 1": nothing may be chosen; with no {Egghead} card in hand the choice is still asked', () => {
    const g = start([V.c1, V.c2]);
    activate(g, g.leader('p1'), AB);
    option(g, '0');
    g.act({ type: 'done' });
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(hand(g, 'p1')).toEqual([V.c1, V.c2]);
    expect(dec(g)?.kind).toBe('main');
  });

  it('is Once Per Turn and needs 1 active DON!!', () => {
    const g = start();
    activate(g, g.leader('p1'), AB);
    option(g, '1');
    pick(g, [g.find('p1', 'hand', EGG4)]);
    expect(offeredAb(g, g.leader('p1'), AB)).toBe(false);

    const poor = game(
      { leader: ID, hand: [EGG4], costArea: { active: 0, rested: 2 } },
      { leader: PLAIN_BLUE },
    );
    expect(offeredAb(poor, poor.leader('p1'), AB)).toBe(false);
  });
});
