/** OP06-096 ...Nothing...at All!!! */
import { describe, expect, it } from 'vitest';
import {
  accept,
  decline,
  dec,
  endCounter,
  expectDecision,
  game,
  passBlock,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  PURPLE,
  V,
} from './helpers.ts';
import { damageGame } from './helpers-hancock-rosi.ts';
import { useCounter } from './helpers-luffyace.ts';
import { names } from './helpers-op06g4.ts';

const ID = 'OP06-096';
const COST8 = 'OP16-086'; // {Straw Hat Crew}, cost 8 / 9000, vanilla
const LIFE = [V.c1, V.c2, V.c3];

/** p2's 9000 attacker attacks p1's rested `target` Character; p1 is at the Counter Step with the Event. */
const battle = (target: string) => {
  const g = game(
    {
      leader: PLAIN_BLUE,
      hand: [ID],
      life: LIFE,
      characters: [{ card: target, rested: true }],
      costArea: { active: 3, rested: 0 },
    },
    { leader: PLAIN_PURPLE, characters: [V.c7] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({
    type: 'attack',
    attacker: g.find('p2', 'characters', V.c7),
    target: g.find('p1', 'characters', target),
  });
  passBlock(g);
  return g;
};

describe('OP06-096 ...Nothing...at All!!!', () => {
  it('[Counter]: adding 1 Life card to your hand keeps a Character with cost 7 or less from being K.O.d in battle', () => {
    const g = battle(V.c7);
    useCounter(g, ID);
    accept(g);
    expect(names(g, 'p1', 'life')).toEqual([V.c2, V.c3]);
    expect(names(g, 'p1', 'hand')).toEqual([V.c1]);
    endCounter(g);
    expect(names(g, 'p1', 'characters')).toEqual([V.c7]);
  });
  it('the cost is optional: declined, the Life card stays and the Character is K.O.d', () => {
    const g = battle(V.c7);
    useCounter(g, ID);
    decline(g);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    endCounter(g);
    expect(names(g, 'p1', 'characters')).toEqual([]);
  });
  it('a Character with cost 8 or more is not protected', () => {
    const g = battle(COST8);
    useCounter(g, ID);
    accept(g);
    endCounter(g);
    expect(names(g, 'p1', 'characters')).toEqual([]);
  });
  it('the Life card goes to the hand without a [Trigger] (not damage)', () => {
    const g = battle(V.c7);
    useCounter(g, ID);
    accept(g);
    expect(dec(g)?.kind).toBe('counter');
  });
  it('[Trigger]: activates the [Counter] effect, asking its optional cost', () => {
    const g = damageGame(ID, { leader: PLAIN_BLUE, characters: [V.c3] });
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(names(g, 'p1', 'hand')).toEqual([PURPLE]);
  });
});
