/** OP07-059 Foxy (Leader). */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, don, expectDecision, payDon, pick } from './helpers.ts';
import { game, inert, KOMEI, PLAIN_BLUE, V, finishBattle } from './helpers-op07g1.ts';

const ID = 'OP07-059';
const FOXY3 = [KOMEI, KOMEI, KOMEI];

/** p1 (Foxy Leader) attacks p2's Leader; p2 has a rested Leader and rested Character(s). */
const setup = (
  mine: string[] = FOXY3,
  p2chars: object[] = [{ card: V.c3, rested: true }],
  active = 5,
) => {
  const g = game(
    { leader: ID, characters: mine, costArea: { active, rested: 0 } },
    { leader: { card: PLAIN_BLUE, rested: true }, characters: p2chars as never },
  );
  inert(g, KOMEI);
  g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
  return g;
};

const p2Refreshes = (g: ReturnType<typeof setup>) => {
  finishBattle(g);
  g.act({ type: 'endTurn' });
};

describe('OP07-059 Foxy (Leader)', () => {
  it('[When Attacking] DON!! −3: with 3 Foxy Pirates Characters, the rested Leader and a rested Character stay rested', () => {
    const g = setup();
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(8);
    if (dec(g)?.kind === 'choose') pick(g, [g.find('p2', 'characters', V.c3)]);
    p2Refreshes(g);
    expect(g.card(g.leader('p2')).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(true);
  });

  it('the Character is "up to 1": it may be left out, and the Leader is still held', () => {
    const g = setup();
    accept(g);
    payDon(g);
    if (dec(g)?.kind === 'choose') g.act({ type: 'done' });
    p2Refreshes(g);
    expect(g.card(g.leader('p2')).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(false);
  });

  it('with an active opposing Leader only the Character is held (QA-OP07 Q18)', () => {
    const g = game(
      { leader: ID, characters: FOXY3, costArea: { active: 5, rested: 0 } },
      { leader: PLAIN_BLUE, characters: [{ card: V.c3, rested: true }] },
    );
    inert(g, KOMEI);
    g.act({ type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    accept(g);
    payDon(g);
    if (dec(g)?.kind === 'choose') pick(g, [g.find('p2', 'characters', V.c3)]);
    finishBattle(g);
    g.act({ type: 'endTurn' });
    expect(g.card(g.leader('p2')).rested).toBe(false);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(true);
  });

  it('with only 2 Foxy Pirates Characters nothing is held (the DON!! −3 is still paid)', () => {
    const g = setup([KOMEI, KOMEI, V.c3]);
    accept(g);
    payDon(g);
    expect(don(g, 'p1').deck).toBe(8);
    p2Refreshes(g);
    expect(g.card(g.leader('p2')).rested).toBe(false);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(false);
  });

  it('may be declined: no DON!! is returned and nothing is held; only the next Refresh Phase is affected', () => {
    const g = setup();
    decline(g);
    expectDecision(g, 'block', 'p2');
    expect(don(g, 'p1').deck).toBe(5);
    p2Refreshes(g);
    expect(g.card(g.leader('p2')).rested).toBe(false);
  });
});
