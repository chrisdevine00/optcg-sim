/** OP02-064 Mr.2.Bon.Kurei(Bentham). */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../src/testing.ts';
import { BLUE, dec, game, PLAIN_BLUE, PLAIN_PURPLE, trash, V } from './helpers.ts';
import { COUNTER_EVENT } from './helpers-op06g2.ts';
import { canPick } from './helpers-w3s.ts';

const ID = 'OP02-064';

const start = (don = 1, p2: object = {}) =>
  game(
    { leader: PLAIN_PURPLE, characters: [{ card: ID, don }, V.c1], hand: [BLUE] },
    {
      leader: PLAIN_BLUE,
      characters: [
        { card: V.c2, rested: true },
        { card: V.c5, rested: true },
      ],
      ...p2,
    },
  );
type G = ReturnType<typeof start>;
const me = (g: G) => g.find('p1', 'characters', ID);
const attack = (g: G, target?: string) =>
  g.act({
    type: 'attack',
    attacker: me(g),
    target: target ? g.find('p2', 'characters', target) : g.leader('p2'),
  });
/** Pay the optional cost: trash the one card in hand. */
const payCost = (g: G) => {
  expect(dec(g)).toMatchObject({ kind: 'optional', player: 'p1' });
  g.act({ type: 'optional', accept: true });
  if (dec(g)?.kind === 'choose' && canPick(g, g.find('p1', 'hand', BLUE)))
    g.act({ type: 'pick', choice: g.find('p1', 'hand', BLUE) });
};
const choose = (g: G, p: 'p1' | 'p2', card: string) =>
  g.act({ type: 'pick', choice: g.find(p, 'characters', card) });
const finish = (g: G) => {
  while (dec(g)?.kind === 'block') g.act({ type: 'block', blocker: null });
  while (dec(g)?.kind === 'counter') g.act({ type: 'endCounter' });
  while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
};
/** The engine's delayed-effect queue (internal state, read for the test). */
const delayed = (g: G) => (g.state as unknown as { delayed: unknown[] }).delayed;
const bottom = (g: G, p: 'p1' | 'p2') => g.zone(p, 'deck').at(-1)?.card;
const chars = (g: G, p: 'p1' | 'p2') => g.zone(p, 'characters').map((c) => c.card);

describe('OP02-064 Mr.2.Bon.Kurei(Bentham)', () => {
  it('[DON!! x1] [When Attacking] trash 1: a cost-2 Character goes to the deck bottom, then this Character at the end of the battle', () => {
    const g = start();
    attack(g);
    payCost(g);
    expect(trash(g, 'p1')).toEqual([BLUE]);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    choose(g, 'p2', V.c2);
    expect(bottom(g, 'p2')).toBe(V.c2);
    // Still on the field while the battle goes on.
    expect(chars(g, 'p1')).toContain(ID);
    finish(g);
    expect(g.life('p2')).toBe(2);
    expect(chars(g, 'p1')).toEqual([V.c1]);
    expect(bottom(g, 'p1')).toBe(ID);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('QA-OP02 Q44: your own Character can be placed', () => {
    const g = start();
    attack(g);
    payCost(g);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(true);
    choose(g, 'p1', V.c1);
    finish(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-2)
        .map((c) => c.card),
    ).toEqual([V.c1, ID]);
  });

  it('QA-OP02 Q45: the attack target placed at the bottom: the battle ends and this Character still goes', () => {
    const g = start();
    attack(g, V.c2);
    payCost(g);
    choose(g, 'p2', V.c2);
    finish(g);
    expect(bottom(g, 'p2')).toBe(V.c2);
    expect(bottom(g, 'p1')).toBe(ID);
    expect(g.life('p2')).toBe(3);
  });

  it('QA-OP02 Q43: returned to the hand by a [Counter] during the battle, it is a new card and stays there', () => {
    const g = start(1, { hand: [COUNTER_EVENT], costArea: { active: 2, rested: 0 } });
    g.state = withAbilities(g.state, COUNTER_EVENT, [
      {
        id: 'counter',
        kind: 'activate',
        when: 'counter',
        effect: [
          {
            do: {
              move: {
                what: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: { name: 'Mr.2.Bon.Kurei(Bentham)' },
                },
                to: { zone: 'hand' },
              },
            },
          },
        ],
      } as unknown as Ability,
    ]);
    attack(g);
    payCost(g);
    choose(g, 'p2', V.c2);
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'activate', card: g.find('p2', 'hand', COUNTER_EVENT), ability: 'counter' });
    while (g.legal().some((a) => a.type === 'pick'))
      g.act(g.legal().find((a) => a.type === 'pick')!);
    finish(g);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([ID]);
    expect(bottom(g, 'p1')).not.toBe(ID);
    expect(delayed(g)).toEqual([]);
  });

  it('reading R12: the cost declined, nothing happens and this Character stays', () => {
    const g = start();
    attack(g);
    expect(dec(g)).toMatchObject({ kind: 'optional', player: 'p1' });
    g.act({ type: 'optional', accept: false });
    finish(g);
    expect(chars(g, 'p1')).toEqual([ID, V.c1]);
    expect(chars(g, 'p2')).toEqual([V.c2, V.c5]);
  });

  it('reading R12: the cost paid with no Character placed, this Character still goes at the end of the battle', () => {
    const g = start();
    attack(g);
    payCost(g);
    g.act({ type: 'done' });
    finish(g);
    expect(chars(g, 'p2')).toEqual([V.c2, V.c5]);
    expect(bottom(g, 'p1')).toBe(ID);
  });

  it('[DON!! x1]: without a DON!! given, nothing is asked', () => {
    const g = start(0);
    attack(g);
    expect(dec(g)?.kind).toBe('block');
    finish(g);
    expect(chars(g, 'p1')).toEqual([ID, V.c1]);
  });
});
