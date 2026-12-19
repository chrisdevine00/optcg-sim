/** OP06-116 Reject. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, play, PLAIN_BLUE, takeDamage, V } from './helpers.ts';
import { damageGame } from './helpers-hancock-rosi.ts';
import { canPick, fill, mk, mode, names } from './helpers-op06g4.ts';

const ID = 'OP06-116';
const MY_LIFE = [V.c1, V.c2, V.c3];
const start = (oppLife: number, chars: string[] = [V.c4, V.c6]) => {
  const g = mk({ hand: [ID], life: MY_LIFE }, { life: fill(oppLife, V.c1), characters: chars });
  play(g, ID);
  expectDecision(g, 'choose', 'p1');
  return g;
};

describe('OP06-116 Reject', () => {
  it('[Main] mode 1: K.O.s up to 1 opponent Character with cost 5 or less and adds no Life card (the "Then" is in mode 2, Q&A OP06 Q61)', () => {
    const g = start(3);
    mode(g, 0);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(names(g, 'p2', 'characters')).toEqual([V.c6]);
    expect(names(g, 'p1', 'life')).toEqual(MY_LIFE);
    expect(names(g, 'p1', 'hand')).toEqual([]);
  });
  it('mode 1: choosing no Character adds no Life card either', () => {
    const g = start(3);
    mode(g, 0);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(names(g, 'p1', 'hand')).toEqual([]);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });
  it('mode 2: with exactly 1 opponent Life, deals 1 damage, then adds your top Life card to your hand', () => {
    const g = start(1);
    mode(g, 1);
    takeDamage(g);
    expect(g.zone('p2', 'life')).toHaveLength(0);
    expect(names(g, 'p1', 'hand')).toEqual([V.c1]);
    expect(names(g, 'p1', 'life')).toEqual([V.c2, V.c3]);
  });
  it('mode 2 with 2 opponent Life does nothing, and no Life card is added (Q&A OP06 Q61)', () => {
    const g = start(2);
    mode(g, 1);
    expect(g.zone('p2', 'life')).toHaveLength(2);
    expect(names(g, 'p1', 'hand')).toEqual([]);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(dec(g)?.kind).toBe('main');
  });
  it('mode 2 with 0 opponent Life does nothing either', () => {
    const g = start(0);
    mode(g, 1);
    expect(names(g, 'p1', 'hand')).toEqual([]);
  });
  it('[Trigger]: draws 1 card', () => {
    const g = damageGame(ID, { leader: PLAIN_BLUE, deck: [V.c2, V.c3] });
    g.act({ type: 'trigger', activate: true });
    expect(names(g, 'p1', 'hand')).toEqual([V.c2]);
  });
});
