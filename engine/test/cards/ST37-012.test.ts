/** ST37-012 Chaka & Pell. */
import { describe, expect, it } from 'vitest';
import { accept, BLUE, dec, decline, PLAIN_BLUE, play, trash } from './helpers.ts';
import {
  ALA_LEADER,
  attacked,
  canAccept,
  canAttack,
  char,
  finishAttack,
  mine,
} from './helpers-st37.ts';

const ID = 'ST37-012';

describe('ST37-012 Chaka & Pell', () => {
  it('has [Rush]', () => {
    const g = mine({ leader: ALA_LEADER, hand: [ID] });
    play(g, ID);
    expect(canAttack(g, char(g, 'p1', ID), g.leader('p2'))).toBe(true);
  });
  it("[On Your Opponent's Attack] trash 1 card: this Character becomes the target", () => {
    const g = attacked({ leader: ALA_LEADER, characters: [ID], hand: [BLUE] });
    accept(g);
    while (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(trash(g, 'p1')).toEqual([BLUE]);
    expect(g.eventsOfType('AttackRedirected')).toHaveLength(1);
    finishAttack(g);
    expect(trash(g, 'p1').sort()).toEqual([BLUE, ID].sort());
    expect(g.life('p1')).toBe(3);
  });
  it('declined, or with an empty hand, the attack goes on at the Leader', () => {
    const g = attacked({ leader: ALA_LEADER, characters: [ID], hand: [BLUE] });
    decline(g);
    finishAttack(g);
    expect(g.life('p1')).toBe(2);
    const h = attacked({ leader: ALA_LEADER, characters: [ID] });
    expect(canAccept(h)).toBe(false);
  });
  it('with another Leader the card is trashed for nothing', () => {
    const g = attacked({ leader: PLAIN_BLUE, characters: [ID], hand: [BLUE] });
    accept(g);
    while (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(g.eventsOfType('AttackRedirected')).toHaveLength(0);
  });
});
